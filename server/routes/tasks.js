const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');
const { startOrContinueExecution } = require('../services/executionEngine');
const { runSmartEscalationCheck } = require('../services/escalationService');
const { createAuditEntry } = require('../middleware/auditLogger');

// @route   GET /api/tasks
// @desc    Get user's assigned tasks or all role tasks
router.get('/', protect, async (req, res) => {
  try {
    const { status, priority } = req.query;
    const query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;

    // Filter by role or assignee or if Admin see all
    if (req.user.role !== 'Admin') {
      query.$or = [{ assignee: req.user._id }, { role: req.user.role }, { role: 'Any' }];
    }

    const tasks = await Task.find(query)
      .populate('workflow', 'name category')
      .populate('execution')
      .populate('assignee', 'name email role')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/tasks/:id/action
// @desc    Approve or Reject a pending task
router.post('/:id/action', protect, async (req, res) => {
  try {
    const { action, comment } = req.body; // action: 'Approve' | 'Reject'

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (task.status !== 'Pending' && task.status !== 'Escalated') {
      return res.status(400).json({ message: 'Task is already completed or processed.' });
    }

    task.status = action === 'Approve' ? 'Completed' : 'Rejected';
    task.completedBy = req.user._id;
    task.completedAt = new Date();

    if (comment) {
      task.comments.push({
        user: req.user._id,
        userName: req.user.name,
        text: comment,
        createdAt: new Date(),
      });
    }

    await task.save();

    await createAuditEntry({
      user: req.user,
      req,
      action: `Task ${action}d`,
      target: task.title,
      details: { taskId: task._id, comment },
    });

    // Resume workflow execution engine
    await startOrContinueExecution(task.execution);

    res.json({ message: `Task ${action}d successfully!`, task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/tasks/run-sla-check
// @desc    Trigger Smart Escalation SLA check manually
router.post('/run-sla-check', protect, async (req, res) => {
  try {
    const result = await runSmartEscalationCheck();
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
