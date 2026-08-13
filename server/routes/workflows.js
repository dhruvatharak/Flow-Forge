const express = require('express');
const router = express.Router();
const Workflow = require('../models/Workflow');
const { protect } = require('../middleware/auth');
const { validateWorkflow } = require('../services/validationService');
const { createAuditEntry } = require('../middleware/auditLogger');

// @route   GET /api/workflows
// @desc    Get all workflows
router.get('/', protect, async (req, res) => {
  try {
    const { status, category, search } = req.query;
    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const workflows = await Workflow.find(query).populate('author', 'name email role').sort({ updatedAt: -1 });
    res.json(workflows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/workflows/:id
// @desc    Get workflow by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id).populate('author', 'name email role');
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });
    res.json(workflow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/workflows
// @desc    Create new workflow
router.post('/', protect, async (req, res) => {
  try {
    const { name, description, category, nodes, edges } = req.body;

    const validationResult = validateWorkflow({ nodes, edges });

    const workflow = await Workflow.create({
      name: name || 'Untitled Workflow',
      description: description || '',
      category: category || 'General',
      status: 'Draft',
      nodes: nodes || [],
      edges: edges || [],
      author: req.user._id,
      validationResult,
    });

    await createAuditEntry({
      user: req.user,
      req,
      action: 'Workflow Created',
      target: workflow.name,
      details: { workflowId: workflow._id },
    });

    res.status(201).json(workflow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/workflows/:id
// @desc    Update existing workflow
router.put('/:id', protect, async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });

    const { name, description, category, nodes, edges, status } = req.body;

    if (name) workflow.name = name;
    if (description !== undefined) workflow.description = description;
    if (category) workflow.category = category;
    if (nodes) workflow.nodes = nodes;
    if (edges) workflow.edges = edges;
    if (status) workflow.status = status;

    workflow.version += 1;
    workflow.validationResult = validateWorkflow({ nodes: workflow.nodes, edges: workflow.edges });

    await workflow.save();

    await createAuditEntry({
      user: req.user,
      req,
      action: 'Workflow Updated',
      target: workflow.name,
      details: { version: workflow.version },
    });

    res.json(workflow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/workflows/:id/validate
// @desc    Validate workflow structure & properties
router.post('/:id/validate', protect, async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });

    const nodes = req.body.nodes || workflow.nodes;
    const edges = req.body.edges || workflow.edges;

    const validationResult = validateWorkflow({ nodes, edges });
    workflow.validationResult = validationResult;
    await workflow.save();

    await createAuditEntry({
      user: req.user,
      req,
      action: 'Workflow Validated',
      target: workflow.name,
      details: { workflowId: workflow._id, isValid: validationResult.isValid },
    });

    res.json(validationResult);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/workflows/:id/activate
// @desc    Activate workflow after validation
router.post('/:id/activate', protect, async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });

    const validationResult = validateWorkflow({ nodes: workflow.nodes, edges: workflow.edges });
    if (!validationResult.isValid) {
      return res.status(400).json({
        message: 'Cannot activate workflow with validation errors.',
        validationResult,
      });
    }

    workflow.status = 'Active';
    workflow.activatedBy = req.user._id;
    workflow.activatedAt = new Date();
    workflow.validationResult = validationResult;
    await workflow.save();

    await createAuditEntry({
      user: req.user,
      req,
      action: 'Workflow Activated',
      target: workflow.name,
      details: { workflowId: workflow._id, activatedBy: req.user._id, activatedAt: workflow.activatedAt },
    });

    res.json({ message: 'Workflow successfully activated!', workflow });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/workflows/:id/duplicate
// @desc    Duplicate workflow
router.post('/:id/duplicate', protect, async (req, res) => {
  try {
    const original = await Workflow.findById(req.params.id);
    if (!original) return res.status(404).json({ message: 'Workflow not found' });

    const copy = await Workflow.create({
      name: `${original.name} (Copy)`,
      description: original.description,
      category: original.category,
      status: 'Draft',
      nodes: original.nodes,
      edges: original.edges,
      author: req.user._id,
      version: 1,
      validationResult: original.validationResult,
    });

    await createAuditEntry({
      user: req.user,
      req,
      action: 'Workflow Duplicated',
      target: copy.name,
    });

    res.status(201).json(copy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/workflows/:id
// @desc    Delete workflow
router.delete('/:id', protect, async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });

    await workflow.deleteOne();

    await createAuditEntry({
      user: req.user,
      req,
      action: 'Workflow Deleted',
      target: workflow.name,
    });

    res.json({ message: 'Workflow removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
