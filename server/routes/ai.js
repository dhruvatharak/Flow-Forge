const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { generateWorkflowFromPrompt } = require('../services/aiGeneratorService');
const { createAuditEntry } = require('../middleware/auditLogger');

// @route   POST /api/ai/generate
// @desc    Generate workflow layout & nodes from natural language text
router.post('/generate', protect, async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || prompt.trim() === '') {
      return res.status(400).json({ message: 'Please provide a valid natural language workflow description.' });
    }

    const generatedWorkflow = await generateWorkflowFromPrompt(prompt);

    await createAuditEntry({
      user: req.user,
      req,
      action: 'AI Workflow Generated',
      target: generatedWorkflow.name,
      details: { prompt },
    });

    res.json(generatedWorkflow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
