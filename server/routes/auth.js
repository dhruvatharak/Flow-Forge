const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, JWT_SECRET } = require('../middleware/auth');
const { createAuditEntry } = require('../middleware/auditLogger');

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// @route   POST /api/auth/register
// @desc    Register new user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Public registration role sanitization: only allow Employee or Manager on public registration
    const assignedRole = role === 'Manager' ? 'Manager' : 'Employee';

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      department: department || 'General',
    });

    const token = generateToken(user._id);

    await createAuditEntry({
      user,
      req,
      action: 'User Registered',
      target: user.email,
      details: { role: user.role },
    });

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      const token = generateToken(user._id);

      await createAuditEntry({
        user,
        req,
        action: 'User Login',
        target: user.email,
        details: { role: user.role },
      });

      return res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
        },
      });
    } else {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/demo-login/:role
// @desc    Instant demo single-click login as Admin, Manager, or Employee
router.post('/demo-login/:role', async (req, res) => {
  try {
    const roleParam = req.params.role; // Admin, Manager, Employee
    let user = await User.findOne({ role: roleParam });

    if (!user) {
      user = await User.findOne({});
    }

    if (!user) {
      return res.status(404).json({ message: 'No demo user found' });
    }

    const token = generateToken(user._id);

    await createAuditEntry({
      user,
      req,
      action: 'Demo Login',
      target: user.email,
      details: { role: user.role },
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
router.get('/me', protect, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      department: req.user.department,
    },
  });
});

module.exports = router;
