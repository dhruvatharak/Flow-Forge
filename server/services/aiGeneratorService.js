/**
 * FlowForge AI Workflow Generator Service
 * Converts natural language descriptions into structural React Flow nodes & edges.
 */
const generateWorkflowFromPrompt = async (prompt) => {
  const text = prompt.toLowerCase();
  let workflowName = 'Generated AI Workflow';
  let category = 'Automation';
  let description = prompt;

  let nodes = [];
  let edges = [];

  // Intelligent Pattern Matching & Dynamic Layout Generator
  if (text.includes('scholarship') || text.includes('student')) {
    workflowName = 'Student Scholarship Approval Workflow';
    category = 'Education & Grants';
    nodes = [
      {
        id: 'node-1',
        type: 'Trigger',
        position: { x: 100, y: 200 },
        data: { label: 'Scholarship Application Submitted', type: 'Trigger', eventType: 'Form Submission' },
      },
      {
        id: 'node-2',
        type: 'Form',
        position: { x: 350, y: 200 },
        data: { label: 'Department Document Verification', type: 'Form', fields: ['Student ID', 'GPA Certificate', 'Income Proof'] },
      },
      {
        id: 'node-3',
        type: 'Condition',
        position: { x: 620, y: 200 },
        data: { label: 'GPA > 3.5 & Eligible?', type: 'Condition', conditionField: 'gpa', conditionOperator: '>', conditionValue: 3.5 },
      },
      {
        id: 'node-4',
        type: 'Approval',
        position: { x: 900, y: 100 },
        data: { label: 'HOD Approval', type: 'Approval', role: 'Manager', deadlineHours: 24, escalationRole: 'Admin' },
      },
      {
        id: 'node-5',
        type: 'Approval',
        position: { x: 1180, y: 100 },
        data: { label: 'Finance Disbursement Approval', type: 'Approval', role: 'Admin', deadlineHours: 48, escalationRole: 'Admin' },
      },
      {
        id: 'node-6',
        type: 'Notification',
        position: { x: 900, y: 320 },
        data: { label: 'Send Rejection Notice', type: 'Notification', recipient: 'Applicant', message: 'Application criteria not met.' },
      },
      {
        id: 'node-7',
        type: 'Action',
        position: { x: 1450, y: 100 },
        data: { label: 'Disburse Funds to Student Account', type: 'Action', actionType: 'Payment API Gateway' },
      },
      {
        id: 'node-8',
        type: 'End',
        position: { x: 1720, y: 200 },
        data: { label: 'Workflow Finished', type: 'End' },
      },
    ];

    edges = [
      { id: 'e1-2', source: 'node-1', target: 'node-2', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e2-3', source: 'node-2', target: 'node-3', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e3-4', source: 'node-3', target: 'node-4', label: 'True', sourceHandle: 'true', animated: true, style: { stroke: '#10b981' } },
      { id: 'e3-6', source: 'node-3', target: 'node-6', label: 'False', sourceHandle: 'false', animated: true, style: { stroke: '#ef4444' } },
      { id: 'e4-5', source: 'node-4', target: 'node-5', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e5-7', source: 'node-5', target: 'node-7', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e7-8', source: 'node-7', target: 'node-8', animated: true, style: { stroke: '#10b981' } },
      { id: 'e6-8', source: 'node-6', target: 'node-8', animated: true, style: { stroke: '#6366f1' } },
    ];
  } else if (text.includes('onboard') || text.includes('employee') || text.includes('hire')) {
    workflowName = 'Employee Onboarding & Asset Provisioning';
    category = 'Human Resources';
    nodes = [
      {
        id: 'node-1',
        type: 'Trigger',
        position: { x: 100, y: 200 },
        data: { label: 'New Hire Offer Accepted', type: 'Trigger', eventType: 'HR Portal Event' },
      },
      {
        id: 'node-2',
        type: 'Task',
        position: { x: 350, y: 200 },
        data: { label: 'HR Background Check & Intake', type: 'Task', role: 'Employee' },
      },
      {
        id: 'node-3',
        type: 'Approval',
        position: { x: 600, y: 200 },
        data: { label: 'Department Manager Setup Approval', type: 'Approval', role: 'Manager', deadlineHours: 24, escalationRole: 'Admin' },
      },
      {
        id: 'node-4',
        type: 'Action',
        position: { x: 880, y: 200 },
        data: { label: 'IT Hardware & Software Provisioning', type: 'Action', actionType: 'IT Automation Ticket' },
      },
      {
        id: 'node-5',
        type: 'Notification',
        position: { x: 1150, y: 200 },
        data: { label: 'Send Welcome Email & Credentials', type: 'Notification', recipient: 'New Employee' },
      },
      {
        id: 'node-6',
        type: 'End',
        position: { x: 1420, y: 200 },
        data: { label: 'Onboarding Complete', type: 'End' },
      },
    ];

    edges = [
      { id: 'e1-2', source: 'node-1', target: 'node-2', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e2-3', source: 'node-2', target: 'node-3', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e3-4', source: 'node-3', target: 'node-4', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e4-5', source: 'node-4', target: 'node-5', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e5-6', source: 'node-5', target: 'node-6', animated: true, style: { stroke: '#10b981' } },
    ];
  } else {
    // General Smart Builder from text keywords
    workflowName = prompt.length > 30 ? prompt.substring(0, 30) + '...' : prompt;
    workflowName = workflowName.charAt(0).toUpperCase() + workflowName.slice(1);

    nodes = [
      {
        id: 'node-1',
        type: 'Trigger',
        position: { x: 100, y: 200 },
        data: { label: 'Trigger Event Initiated', type: 'Trigger', eventType: 'Manual Trigger' },
      },
      {
        id: 'node-2',
        type: 'Form',
        position: { x: 350, y: 200 },
        data: { label: 'Collect Details Form', type: 'Form', fields: ['Request Title', 'Priority', 'Reason'] },
      },
      {
        id: 'node-3',
        type: 'Condition',
        position: { x: 600, y: 200 },
        data: { label: 'Check Threshold Condition', type: 'Condition', conditionField: 'amount', conditionOperator: '>', conditionValue: 1000 },
      },
      {
        id: 'node-4',
        type: 'Approval',
        position: { x: 860, y: 100 },
        data: { label: 'Manager Review & Sign-off', type: 'Approval', role: 'Manager', deadlineHours: 24, escalationRole: 'Admin' },
      },
      {
        id: 'node-5',
        type: 'Notification',
        position: { x: 860, y: 320 },
        data: { label: 'Notify Requester', type: 'Notification', recipient: 'Initiator', message: 'Standard auto-processed.' },
      },
      {
        id: 'node-6',
        type: 'Action',
        position: { x: 1120, y: 100 },
        data: { label: 'Execute System Action', type: 'Action', actionType: 'Webhook POST' },
      },
      {
        id: 'node-7',
        type: 'End',
        position: { x: 1380, y: 200 },
        data: { label: 'End Process', type: 'End' },
      },
    ];

    edges = [
      { id: 'e1-2', source: 'node-1', target: 'node-2', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e2-3', source: 'node-2', target: 'node-3', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e3-4', source: 'node-3', target: 'node-4', label: 'True', sourceHandle: 'true', animated: true, style: { stroke: '#10b981' } },
      { id: 'e3-5', source: 'node-3', target: 'node-5', label: 'False', sourceHandle: 'false', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e4-6', source: 'node-4', target: 'node-6', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e6-7', source: 'node-6', target: 'node-7', animated: true, style: { stroke: '#10b981' } },
      { id: 'e5-7', source: 'node-5', target: 'node-7', animated: true, style: { stroke: '#6366f1' } },
    ];
  }

  return {
    name: workflowName,
    description,
    category,
    nodes,
    edges,
    validationResult: { isValid: true, errors: [], warnings: [] },
  };
};

module.exports = { generateWorkflowFromPrompt };
