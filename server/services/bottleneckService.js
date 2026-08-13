const WorkflowExecution = require('../models/WorkflowExecution');

/**
 * Bottleneck Analytics Engine
 * Calculates average durations, delay metrics, and bottleneck scores per node type & workflow.
 */
const detectBottlenecks = async () => {
  const executions = await WorkflowExecution.find({}).populate('workflow');

  const nodeStats = {};

  executions.forEach((exec) => {
    const workflowName = exec.workflow?.name || exec.workflowName || 'Workflow';
    (exec.stepsHistory || []).forEach((step) => {
      const key = `${workflowName}___${step.nodeId}`;
      if (!nodeStats[key]) {
        nodeStats[key] = {
          workflowName,
          nodeId: step.nodeId,
          nodeLabel: step.nodeLabel || step.nodeType || 'Step',
          nodeType: step.nodeType || 'Task',
          totalDurationMs: 0,
          count: 0,
          pendingCount: 0,
          slowCount: 0,
        };
      }

      const duration = step.durationMs || 250;
      nodeStats[key].totalDurationMs += duration;
      nodeStats[key].count += 1;

      // Mark step as slow if duration > 3000ms (or pending step)
      if (duration > 3000 || step.status === 'pending') {
        nodeStats[key].slowCount += 1;
      }
    });
  });

  const bottlenecks = Object.values(nodeStats).map((stat) => {
    const avgDurationSeconds = stat.count > 0 ? (stat.totalDurationMs / stat.count / 1000).toFixed(1) : 0;
    // Calculate bottleneck impact rating: High, Medium, Low
    let severity = 'Low';
    if (avgDurationSeconds > 20 || stat.slowCount > 3) severity = 'High';
    else if (avgDurationSeconds > 5 || stat.slowCount > 1) severity = 'Medium';

    return {
      workflowName: stat.workflowName,
      nodeId: stat.nodeId,
      nodeLabel: stat.nodeLabel,
      nodeType: stat.nodeType,
      averageDelay: `${avgDurationSeconds}s`,
      avgDurationSeconds: parseFloat(avgDurationSeconds),
      affectedExecutionsCount: stat.count,
      slowCount: stat.slowCount,
      severity,
      recommendation:
        severity === 'High'
          ? 'Add Smart Escalation timeout rule or assign additional team members.'
          : severity === 'Medium'
          ? 'Consider adding notification reminders or parallel processing.'
          : 'Operating within standard parameters.',
    };
  });

  // Sort by highest average duration / severity
  bottlenecks.sort((a, b) => b.avgDurationSeconds - a.avgDurationSeconds);

  return bottlenecks;
};

module.exports = { detectBottlenecks };
