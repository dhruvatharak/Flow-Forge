const mongoose = require('mongoose');

const OrganizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      default: 'Enterprise FlowForge Org',
    },
    code: {
      type: String,
      default: 'FLOW-ORG-01',
    },
    plan: {
      type: String,
      enum: ['Starter', 'Enterprise Pro', 'Unlimited'],
      default: 'Enterprise Pro',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Organization', OrganizationSchema);
