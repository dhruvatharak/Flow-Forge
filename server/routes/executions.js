const express = require('express');
const router = express.Router();
const Workflow = require('../models/Workflow');
const WorkflowExecution = require('../models/WorkflowExecution');
const { protect } = require('../middleware/auth');
const { startOrContinueExecution } = require('../services/executionEngine');
const { createAuditEntry } = require('../middleware/auditLogger');

// @route   POST /api/executions/start
// @desc    Start a new workflow execution run
router.post('/start', protect, async (req, res) => {
  try {
    const { workflowId, payload } = req.body;

    const workflow = await Workflow.findById(workflowId);
    if (!workflow) return res.status(404).json({ message: 'Workflow not found' });

    if (workflow.status !== 'Active') {
      return res.status(400).json({ message: 'Only active workflows can be executed.' });
    }

    const execution = await WorkflowExecution.create({
      workflow: workflow._id,
      workflowName: workflow.name,
      status: 'Running',
      startedBy: req.user._id,
      startedByName: req.user.name,
      variables: payload || {},
    });

    await createAuditEntry({
      user: req.user,
      req,
      action: 'Workflow Execution Started',
      target: workflow.name,
      details: { executionId: execution._id },
    });

    // Run execution engine
    const updatedExecution = await startOrContinueExecution(execution._id, payload);

    res.status(201).json(updatedExecution);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/executions
// @desc    Get all executions
router.get('/', protect, async (req, res) => {
  try {
    const { status, workflowId } = req.query;
    const query = {};

    if (status) query.status = status;
    if (workflowId) query.workflow = workflowId;

    const executions = await WorkflowExecution.find(query)
      .populate('workflow', 'name category')
      .populate('startedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(executions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/executions/:id
// @desc    Get single execution detail
router.get('/:id', protect, async (req, res) => {
  try {
    const execution = await WorkflowExecution.findById(req.params.id)
      .populate('workflow')
      .populate('startedBy', 'name email role');

    if (!execution) return res.status(404).json({ message: 'Execution not found' });
    res.json(execution);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
