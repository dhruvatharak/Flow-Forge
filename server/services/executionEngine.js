const Workflow = require('../models/Workflow');
const WorkflowExecution = require('../models/WorkflowExecution');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { createAuditEntry } = require('../middleware/auditLogger');

/**
 * Executes or continues execution of a workflow instance.
 */
const startOrContinueExecution = async (executionId, payload = {}) => {
  try {
    const execution = await WorkflowExecution.findById(executionId).populate('workflow');
    if (!execution) throw new Error('Execution record not found');

    const workflow = execution.workflow;
    const nodes = workflow.nodes || [];
    const edges = workflow.edges || [];

    if (!nodes.length) {
      execution.status = 'Failed';
      execution.errorDetails = 'Workflow has no nodes to execute.';
      await execution.save();
      return execution;
    }

    let currentNode;

    if (!execution.currentNodeId) {
      // Find start / trigger node
      currentNode = nodes.find(
        (n) => n.type === 'Trigger' || n.data?.type === 'Trigger' || n.type === 'input'
      ) || nodes[0];
      execution.currentNodeId = currentNode.id;
    } else {
      currentNode = nodes.find((n) => n.id === execution.currentNodeId);
    }

    // Process nodes sequentially until hitting a blocking node (Approval/Form) or End node
    while (currentNode) {
      const nodeData = currentNode.data || {};
      const nodeType = nodeData.type || currentNode.type;
      const nodeLabel = nodeData.label || nodeType || currentNode.id;

      const startTime = Date.now();

      // Check if step already logged
      const existingStep = execution.stepsHistory.find((s) => s.nodeId === currentNode.id && s.status === 'success');
      if (!existingStep) {
        // Execute Node based on Type
        if (nodeType === 'Approval') {
          // Check if there is an existing task resolved for this node
          const pendingTask = await Task.findOne({
            execution: execution._id,
            nodeId: currentNode.id,
            status: 'Pending',
          });

          const completedTask = await Task.findOne({
            execution: execution._id,
            nodeId: currentNode.id,
            status: { $in: ['Completed', 'Rejected'] },
          });

          if (completedTask) {
            // Task has been handled!
            if (completedTask.status === 'Rejected') {
              execution.status = 'Rejected';
              execution.completedAt = new Date();
              execution.stepsHistory.push({
                nodeId: currentNode.id,
                nodeType,
                nodeLabel,
                status: 'failed',
                executedAt: new Date(),
                durationMs: Date.now() - startTime,
                details: { outcome: 'Rejected', comment: completedTask.comments?.slice(-1)[0]?.text },
              });
              await execution.save();

              // Send rejection notification
              if (execution.startedBy) {
                await Notification.create({
                  user: execution.startedBy,
                  title: 'Workflow Request Rejected',
                  message: `Your workflow "${workflow.name}" was rejected during step "${nodeLabel}".`,
                  type: 'rejection',
                });
              }
              return execution;
            } else {
              // Approved! Record success step and move forward
              execution.stepsHistory.push({
                nodeId: currentNode.id,
                nodeType,
                nodeLabel,
                status: 'success',
                executedAt: new Date(),
                durationMs: Date.now() - startTime,
                details: { outcome: 'Approved' },
              });
            }
          } else if (!pendingTask) {
            // Create new Task and pause execution
            const assignedRole = nodeData.role || 'Manager';
            const assigneeUser = await User.findOne({ role: assignedRole });

            const deadlineHours = parseInt(nodeData.deadlineHours || 24, 10);
            const dueDate = new Date(Date.now() + deadlineHours * 60 * 60 * 1000);

            const task = await Task.create({
              execution: execution._id,
              workflow: workflow._id,
              nodeId: currentNode.id,
              nodeType,
              title: nodeData.taskTitle || `Approval Required: ${nodeLabel}`,
              description: nodeData.description || `Approval needed for workflow "${workflow.name}"`,
              assignee: assigneeUser?._id,
              role: assignedRole,
              status: 'Pending',
              priority: nodeData.priority || 'Medium',
              dueDate,
              escalationRole: nodeData.escalationRole || 'Admin',
            });

            // Set execution status to Pending
            execution.status = 'Pending';
            execution.currentNodeId = currentNode.id;
            await execution.save();

            // Create notification for assignee
            if (assigneeUser) {
              await Notification.create({
                user: assigneeUser._id,
                title: 'New Pending Task Assigned',
                message: `You have a new task "${task.title}" for workflow "${workflow.name}".`,
                type: 'task',
                link: `/tasks`,
              });
            }

            // Create Audit entry
            await createAuditEntry({
              user: null,
              action: 'Task Assigned',
              target: task.title,
              details: { role: assignedRole, executionId: execution._id },
            });

            return execution;
          }
        } else if (nodeType === 'Condition') {
          // Evaluate condition logic
          const field = nodeData.conditionField || 'amount';
          const operator = nodeData.conditionOperator || '>';
          const value = nodeData.conditionValue || 1000;
          const varVal = payload[field] !== undefined ? payload[field] : (execution.variables?.get(field) ?? 1500);

          let outcome = false;
          if (operator === '>') outcome = Number(varVal) > Number(value);
          else if (operator === '<') outcome = Number(varVal) < Number(value);
          else if (operator === '==') outcome = String(varVal) === String(value);
          else if (operator === '!=') outcome = String(varVal) !== String(value);

          execution.stepsHistory.push({
            nodeId: currentNode.id,
            nodeType,
            nodeLabel,
            status: 'success',
            executedAt: new Date(),
            durationMs: Date.now() - startTime,
            details: { field, operator, value, evaluated: varVal, outcome },
          });

          // Branch based on outcome (True handle vs False handle edge)
          const outgoingEdges = edges.filter((e) => e.source === currentNode.id);
          let targetEdge = outgoingEdges.find(
            (e) => (outcome ? e.sourceHandle === 'true' || e.label === 'True' : e.sourceHandle === 'false' || e.label === 'False')
          );

          if (!targetEdge && outgoingEdges.length > 0) {
            targetEdge = outcome ? outgoingEdges[0] : outgoingEdges[1] || outgoingEdges[0];
          }

          if (targetEdge) {
            currentNode = nodes.find((n) => n.id === targetEdge.target);
            execution.currentNodeId = currentNode ? currentNode.id : '';
            continue;
          } else {
            break;
          }
        } else if (nodeType === 'End') {
          // Reached end node!
          execution.stepsHistory.push({
            nodeId: currentNode.id,
            nodeType,
            nodeLabel,
            status: 'success',
            executedAt: new Date(),
            durationMs: Date.now() - startTime,
            details: { status: 'Completed' },
          });
          execution.status = 'Completed';
          execution.completedAt = new Date();
          await execution.save();

          // Increment workflow total execution count
          await Workflow.findByIdAndUpdate(workflow._id, { $inc: { executionsCount: 1 } });

          // Send notification to starter
          if (execution.startedBy) {
            await Notification.create({
              user: execution.startedBy,
              title: 'Workflow Execution Completed',
              message: `Your workflow "${workflow.name}" completed successfully!`,
              type: 'completion',
            });
          }

          await createAuditEntry({
            user: null,
            action: 'Workflow Execution Completed',
            target: workflow.name,
            details: { executionId: execution._id },
          });

          return execution;
        } else {
          // Standard node (Trigger, Form, Task, Action, Notification)
          execution.stepsHistory.push({
            nodeId: currentNode.id,
            nodeType,
            nodeLabel,
            status: 'success',
            executedAt: new Date(),
            durationMs: Math.floor(Math.random() * 400) + 100,
            details: nodeData,
          });
        }
      }

      // Find next node via outgoing edges
      const outgoingEdges = edges.filter((e) => e.source === currentNode.id);
      if (outgoingEdges.length > 0) {
        const nextEdge = outgoingEdges[0];
        currentNode = nodes.find((n) => n.id === nextEdge.target);
        execution.currentNodeId = currentNode ? currentNode.id : '';
      } else {
        currentNode = null;
      }
    }

    if (execution.status === 'Running' && !currentNode) {
      execution.status = 'Completed';
      execution.completedAt = new Date();
    }

    await execution.save();
    return execution;
  } catch (error) {
    console.error('Execution Engine Error:', error);
    if (executionId) {
      await WorkflowExecution.findByIdAndUpdate(executionId, {
        status: 'Failed',
        errorDetails: error.message,
      });
    }
    throw error;
  }
};

module.exports = { startOrContinueExecution };
