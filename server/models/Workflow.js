const mongoose = require('mongoose');

const WorkflowSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      default: 'General',
    },
    status: {
      type: String,
      enum: ['Draft', 'Active', 'Archived'],
      default: 'Draft',
    },
    nodes: {
      type: Array,
      default: [],
    },
    edges: {
      type: Array,
      default: [],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    version: {
      type: Number,
      default: 1,
    },
    validationResult: {
      isValid: { type: Boolean, default: false },
      errors: { type: Array, default: [] },
      warnings: { type: Array, default: [] },
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
    },
    activatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    activatedAt: {
      type: Date,
    },
    executionsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Workflow', WorkflowSchema);
