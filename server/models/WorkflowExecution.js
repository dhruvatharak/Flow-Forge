const mongoose = require('mongoose');

const WorkflowExecutionSchema = new mongoose.Schema(
  {
    workflow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workflow',
      required: true,
    },
    workflowName: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Running', 'Pending', 'Completed', 'Rejected', 'Failed'],
      default: 'Running',
    },
    startedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    startedByName: {
      type: String,
      default: 'System',
    },
    currentNodeId: {
      type: String,
      default: '',
    },
    stepsHistory: [
      {
        nodeId: String,
        nodeType: String,
        nodeLabel: String,
        status: { type: String, enum: ['success', 'pending', 'failed', 'skipped'], default: 'success' },
        executedAt: { type: Date, default: Date.now },
        durationMs: { type: Number, default: 0 },
        details: mongoose.Schema.Types.Mixed,
      },
    ],
    variables: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {},
    },
    errorDetails: {
      type: String,
      default: '',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WorkflowExecution', WorkflowExecutionSchema);
