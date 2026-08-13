const express = require('express');
const router = express.Router();
const Workflow = require('../models/Workflow');
const WorkflowExecution = require('../models/WorkflowExecution');
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');
const { detectBottlenecks } = require('../services/bottleneckService');

// @route   GET /api/analytics/dashboard-stats
// @desc    Get top dashboard cards and metrics
router.get('/dashboard-stats', protect, async (req, res) => {
  try {
    const totalWorkflows = await Workflow.countDocuments();
    const activeWorkflows = await Workflow.countDocuments({ status: 'Active' });
    const draftWorkflows = await Workflow.countDocuments({ status: 'Draft' });

    const totalExecutions = await WorkflowExecution.countDocuments();
    const runningExecutions = await WorkflowExecution.countDocuments({ status: 'Running' });
    const pendingExecutions = await WorkflowExecution.countDocuments({ status: 'Pending' });
    const completedExecutions = await WorkflowExecution.countDocuments({ status: 'Completed' });
    const rejectedExecutions = await WorkflowExecution.countDocuments({ status: 'Rejected' });
    const failedExecutions = await WorkflowExecution.countDocuments({ status: 'Failed' });

    const pendingTasks = await Task.countDocuments({ status: 'Pending' });
    const urgentTasks = await Task.countDocuments({ status: 'Pending', priority: 'Urgent' });

    const completionRate = totalExecutions > 0 ? Math.round((completedExecutions / totalExecutions) * 100) : 100;

    res.json({
      totalWorkflows,
      activeWorkflows,
      draftWorkflows,
      totalExecutions,
      runningExecutions,
      pendingExecutions,
      completedExecutions,
      rejectedExecutions,
      failedExecutions,
      pendingTasks,
      urgentTasks,
      completionRate,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/analytics/performance-chart
// @desc    Get execution breakdown over time for Recharts
router.get('/performance-chart', protect, async (req, res) => {
  try {
    const executions = await WorkflowExecution.find({});
    
    // Group execution counts by day of week from actual MongoDB data
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const countsByDay = {};
    days.forEach(d => {
      countsByDay[d] = { Completed: 0, Pending: 0, Rejected: 0, Failed: 0 };
    });

    executions.forEach(exec => {
      const dayName = days[new Date(exec.createdAt).getDay()];
      const statusKey = exec.status === 'Running' ? 'Pending' : (countsByDay[dayName][exec.status] !== undefined ? exec.status : 'Completed');
      countsByDay[dayName][statusKey] = (countsByDay[dayName][statusKey] || 0) + 1;
    });

    const performanceData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({
      day,
      Completed: countsByDay[day].Completed,
      Pending: countsByDay[day].Pending,
      Rejected: countsByDay[day].Rejected,
      Failed: countsByDay[day].Failed,
    }));

    res.json(performanceData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/analytics/bottlenecks
// @desc    Get bottleneck analysis list
router.get('/bottlenecks', protect, async (req, res) => {
  try {
    const bottlenecks = await detectBottlenecks();
    res.json(bottlenecks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
