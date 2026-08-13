const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Workflow = require('../models/Workflow');
const WorkflowExecution = require('../models/WorkflowExecution');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const { protect, authorize } = require('../middleware/auth');
const seedDatabase = require('../seed/seedData');
const { createAuditEntry } = require('../middleware/auditLogger');

// @route   GET /api/admin/users
// @desc    Get all users (Admin only)
router.get('/users', protect, authorize('Admin'), async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/users/:id/role
// @desc    Update user role (Admin only)
router.put('/users/:id/role', protect, authorize('Admin'), async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.role = role;
    await user.save();

    await createAuditEntry({
      user: req.user,
      req,
      action: 'User Role Changed',
      target: user.email,
      details: { newRole: role },
    });

    res.json({ message: `Role updated to ${role}`, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/admin/reset-db
// @desc    Reset and re-seed database (Admin only)
router.post('/reset-db', protect, authorize('Admin'), async (req, res) => {
  try {
    await User.deleteMany({});
    await Workflow.deleteMany({});
    await WorkflowExecution.deleteMany({});
    await Task.deleteMany({});
    await Notification.deleteMany({});
    await AuditLog.deleteMany({});

    await seedDatabase();

    await createAuditEntry({
      user: req.user,
      req,
      action: 'Database Reset & Reseeded',
      target: 'MongoDB Data Store',
    });

    res.json({ message: 'Database reset and re-seeded successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/health
// @desc    System health metrics
router.get('/health', protect, async (req, res) => {
  try {
    res.json({
      status: 'Healthy',
      timestamp: new Date(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      database: 'Connected (In-Memory / MongoDB)',
      memoryUsage: process.memoryUsage(),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
