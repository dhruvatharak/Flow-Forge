const Task = require('../models/Task');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { createAuditEntry } = require('../middleware/auditLogger');

/**
 * Smart Escalation Engine
 * Scans for overdue tasks and automatically escalates to designated role.
 */
const runSmartEscalationCheck = async () => {
  const now = new Date();
  const overdueTasks = await Task.find({
    status: 'Pending',
    dueDate: { $lt: now },
  }).populate('execution workflow');

  const escalatedResults = [];

  for (const task of overdueTasks) {
    const escalationRole = task.escalationRole || 'Admin';
    const escalationUser = await User.findOne({ role: escalationRole });

    task.status = 'Escalated';
    task.escalatedAt = now;
    if (escalationUser) {
      task.assignee = escalationUser._id;
    }
    task.role = escalationRole;
    await task.save();

    // Create notification for escalation recipient
    if (escalationUser) {
      await Notification.create({
        user: escalationUser._id,
        title: '⚠️ Task Escalated to You (SLA Overdue)',
        message: `Task "${task.title}" for workflow "${task.workflow?.name || 'Workflow'}" has exceeded SLA deadline and was escalated to ${escalationRole}.`,
        type: 'escalation',
        link: '/tasks',
      });
    }

    // Log Audit entry
    await createAuditEntry({
      user: null,
      action: 'Task Escalated',
      target: task.title,
      details: {
        taskId: task._id,
        newRole: escalationRole,
        overdueByHours: ((now - new Date(task.dueDate)) / (1000 * 60 * 60)).toFixed(1),
      },
    });

    escalatedResults.push({
      taskId: task._id,
      title: task.title,
      escalatedToRole: escalationRole,
      escalatedAt: now,
    });
  }

  return {
    checkedAt: now,
    escalatedCount: escalatedResults.length,
    escalations: escalatedResults,
  };
};

module.exports = { runSmartEscalationCheck };
