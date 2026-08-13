const User = require('../models/User');
const Workflow = require('../models/Workflow');
const WorkflowExecution = require('../models/WorkflowExecution');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const Organization = require('../models/Organization');

const seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('🌱 Database already seeded.');
      return;
    }

    console.log('🌱 Seeding FlowForge demo data...');

    // 1. Create Organization
    const org = await Organization.create({
      name: 'FlowForge Global Systems',
      code: 'FLOW-ENTERPRISE-01',
      plan: 'Enterprise Pro',
    });

    // 2. Create Seed Users
    const adminUser = await User.create({
      name: 'Alex Vance (Admin)',
      email: 'admin@flowforge.io',
      password: 'password123',
      role: 'Admin',
      department: 'Executive Board',
    });

    const managerUser = await User.create({
      name: 'Sarah Connor (Manager)',
      email: 'manager@flowforge.io',
      password: 'password123',
      role: 'Manager',
      department: 'Operations',
    });

    const employeeUser = await User.create({
      name: 'David Miller (Employee)',
      email: 'employee@flowforge.io',
      password: 'password123',
      role: 'Employee',
      department: 'Finance & Compliance',
    });

    // 3. Create Sample Workflows
    const scholarshipWorkflow = await Workflow.create({
      name: 'Student Scholarship Approval Workflow',
      description: 'Multi-tiered verification and finance disbursement process for academic grants.',
      category: 'Education & Grants',
      status: 'Active',
      author: adminUser._id,
      version: 1,
      executionsCount: 14,
      validationResult: { isValid: true, errors: [], warnings: [] },
      nodes: [
        { id: 'n1', type: 'Trigger', position: { x: 100, y: 200 }, data: { label: 'Application Submitted', type: 'Trigger' } },
        { id: 'n2', type: 'Form', position: { x: 350, y: 200 }, data: { label: 'Dept Verification', type: 'Form', fields: ['Student ID', 'GPA'] } },
        { id: 'n3', type: 'Condition', position: { x: 620, y: 200 }, data: { label: 'GPA > 3.5?', type: 'Condition', conditionField: 'gpa', conditionOperator: '>', conditionValue: 3.5 } },
        { id: 'n4', type: 'Approval', position: { x: 900, y: 100 }, data: { label: 'HOD Approval', type: 'Approval', role: 'Manager', deadlineHours: 24, escalationRole: 'Admin' } },
        { id: 'n5', type: 'Approval', position: { x: 1180, y: 100 }, data: { label: 'Finance Sign-off', type: 'Approval', role: 'Admin', deadlineHours: 48, escalationRole: 'Admin' } },
        { id: 'n6', type: 'Notification', position: { x: 900, y: 320 }, data: { label: 'Rejection Notice', type: 'Notification', recipient: 'Applicant' } },
        { id: 'n7', type: 'Action', position: { x: 1450, y: 100 }, data: { label: 'Disburse Funds', type: 'Action', actionType: 'Payment API' } },
        { id: 'n8', type: 'End', position: { x: 1720, y: 200 }, data: { label: 'Workflow Finished', type: 'End' } },
      ],
      edges: [
        { id: 'e1-2', source: 'n1', target: 'n2', animated: true },
        { id: 'e2-3', source: 'n2', target: 'n3', animated: true },
        { id: 'e3-4', source: 'n3', target: 'n4', label: 'True', sourceHandle: 'true', animated: true },
        { id: 'e3-6', source: 'n3', target: 'n6', label: 'False', sourceHandle: 'false', animated: true },
        { id: 'e4-5', source: 'n4', target: 'n5', animated: true },
        { id: 'e5-7', source: 'n5', target: 'n7', animated: true },
        { id: 'e7-8', source: 'n7', target: 'n8', animated: true },
        { id: 'e6-8', source: 'n6', target: 'n8', animated: true },
      ],
    });

    const itWorkflow = await Workflow.create({
      name: 'IT Hardware Equipment Purchase Request',
      description: 'Automated requisition approval for developer laptops, monitors, and server assets.',
      category: 'Procurement & IT',
      status: 'Active',
      author: managerUser._id,
      version: 2,
      executionsCount: 28,
      validationResult: { isValid: true, errors: [], warnings: [] },
      nodes: [
        { id: 'it1', type: 'Trigger', position: { x: 100, y: 200 }, data: { label: 'Requisition Form Submitted', type: 'Trigger' } },
        { id: 'it2', type: 'Condition', position: { x: 350, y: 200 }, data: { label: 'Cost > $1,000?', type: 'Condition', conditionField: 'cost', conditionOperator: '>', conditionValue: 1000 } },
        { id: 'it3', type: 'Approval', position: { x: 620, y: 100 }, data: { label: 'Manager Sign-off', type: 'Approval', role: 'Manager', deadlineHours: 12, escalationRole: 'Admin' } },
        { id: 'it4', type: 'Approval', position: { x: 900, y: 100 }, data: { label: 'VP / Director Sign-off', type: 'Approval', role: 'Admin', deadlineHours: 24, escalationRole: 'Admin' } },
        { id: 'it5', type: 'Action', position: { x: 1180, y: 200 }, data: { label: 'Issue Purchase Order', type: 'Action', actionType: 'ERP Integration' } },
        { id: 'it6', type: 'End', position: { x: 1450, y: 200 }, data: { label: 'Completed', type: 'End' } },
      ],
      edges: [
        { id: 'e-it1-2', source: 'it1', target: 'it2', animated: true },
        { id: 'e-it2-3', source: 'it2', target: 'it3', label: 'True', sourceHandle: 'true', animated: true },
        { id: 'e-it2-5', source: 'it2', target: 'it5', label: 'False', sourceHandle: 'false', animated: true },
        { id: 'e-it3-4', source: 'it3', target: 'it4', animated: true },
        { id: 'e-it4-5', source: 'it4', target: 'it5', animated: true },
        { id: 'e-it5-6', source: 'it5', target: 'it6', animated: true },
      ],
    });

    const refundWorkflow = await Workflow.create({
      name: 'Customer Refund & Claims Processing',
      description: 'Draft workflow for automated customer return authorization and audit verification.',
      category: 'Customer Service',
      status: 'Draft',
      author: employeeUser._id,
      version: 1,
      executionsCount: 0,
      validationResult: { isValid: false, errors: ['End node missing'], warnings: [] },
      nodes: [
        { id: 'r1', type: 'Trigger', position: { x: 100, y: 200 }, data: { label: 'Refund Requested', type: 'Trigger' } },
        { id: 'r2', type: 'Approval', position: { x: 350, y: 200 }, data: { label: 'Customer Support Lead Approval', type: 'Approval', role: 'Manager' } },
      ],
      edges: [{ id: 'er1-2', source: 'r1', target: 'r2', animated: true }],
    });

    // 4. Create Sample Executions & Bottleneck Historical Logs
    const execution1 = await WorkflowExecution.create({
      workflow: scholarshipWorkflow._id,
      workflowName: scholarshipWorkflow.name,
      status: 'Pending',
      startedBy: employeeUser._id,
      startedByName: employeeUser.name,
      currentNodeId: 'n4',
      variables: new Map([
        ['gpa', 3.8],
        ['studentId', 'STU-9842'],
      ]),
      stepsHistory: [
        { nodeId: 'n1', nodeType: 'Trigger', nodeLabel: 'Application Submitted', status: 'success', durationMs: 120 },
        { nodeId: 'n2', nodeType: 'Form', nodeLabel: 'Dept Verification', status: 'success', durationMs: 450 },
        { nodeId: 'n3', nodeType: 'Condition', nodeLabel: 'GPA > 3.5?', status: 'success', durationMs: 80, details: { outcome: true } },
      ],
    });

    const execution2 = await WorkflowExecution.create({
      workflow: scholarshipWorkflow._id,
      workflowName: scholarshipWorkflow.name,
      status: 'Completed',
      startedBy: employeeUser._id,
      startedByName: employeeUser.name,
      completedAt: new Date(Date.now() - 3600000 * 4),
      stepsHistory: [
        { nodeId: 'n1', nodeType: 'Trigger', nodeLabel: 'Application Submitted', status: 'success', durationMs: 110 },
        { nodeId: 'n2', nodeType: 'Form', nodeLabel: 'Dept Verification', status: 'success', durationMs: 380 },
        { nodeId: 'n3', nodeType: 'Condition', nodeLabel: 'GPA > 3.5?', status: 'success', durationMs: 90, details: { outcome: true } },
        { nodeId: 'n4', nodeType: 'Approval', nodeLabel: 'HOD Approval', status: 'success', durationMs: 14500 }, // 14.5s delay bottleneck
        { nodeId: 'n5', nodeType: 'Approval', nodeLabel: 'Finance Sign-off', status: 'success', durationMs: 8200 },
        { nodeId: 'n7', nodeType: 'Action', nodeLabel: 'Disburse Funds', status: 'success', durationMs: 900 },
        { nodeId: 'n8', nodeType: 'End', nodeLabel: 'Workflow Finished', status: 'success', durationMs: 50 },
      ],
    });

    const execution3 = await WorkflowExecution.create({
      workflow: itWorkflow._id,
      workflowName: itWorkflow.name,
      status: 'Completed',
      startedBy: managerUser._id,
      startedByName: managerUser.name,
      completedAt: new Date(Date.now() - 3600000 * 12),
      stepsHistory: [
        { nodeId: 'it1', nodeType: 'Trigger', nodeLabel: 'Requisition Form Submitted', status: 'success', durationMs: 95 },
        { nodeId: 'it2', nodeType: 'Condition', nodeLabel: 'Cost > $1,000?', status: 'success', durationMs: 40, details: { outcome: true } },
        { nodeId: 'it3', nodeType: 'Approval', nodeLabel: 'Manager Sign-off', status: 'success', durationMs: 28000 }, // High delay bottleneck node!
        { nodeId: 'it4', nodeType: 'Approval', nodeLabel: 'VP / Director Sign-off', status: 'success', durationMs: 19000 },
        { nodeId: 'it5', nodeType: 'Action', nodeLabel: 'Issue Purchase Order', status: 'success', durationMs: 1200 },
        { nodeId: 'it6', nodeType: 'End', nodeLabel: 'Completed', status: 'success', durationMs: 30 },
      ],
    });

    // 5. Create Sample Tasks
    const task1 = await Task.create({
      execution: execution1._id,
      workflow: scholarshipWorkflow._id,
      nodeId: 'n4',
      nodeType: 'Approval',
      title: 'HOD Approval: Scholarship Application #STU-9842',
      description: 'Review academic transcript and financial aid recommendation for student STU-9842 (GPA: 3.8).',
      assignee: managerUser._id,
      role: 'Manager',
      status: 'Pending',
      priority: 'High',
      dueDate: new Date(Date.now() + 86400000), // Due in 24 hours
      escalationRole: 'Admin',
      comments: [{ userName: 'System', text: 'Task initialized by Execution Engine.' }],
    });

    // Create an OVERDUE Task for instant Smart Escalation Demo
    const taskOverdue = await Task.create({
      execution: execution1._id,
      workflow: itWorkflow._id,
      nodeId: 'it3',
      nodeType: 'Approval',
      title: 'Overdue Approval: Macbook Pro 16" Developer Asset',
      description: 'IT Asset requisition requested by Senior Engineer. Exceeded 12 hour SLA deadline.',
      assignee: managerUser._id,
      role: 'Manager',
      status: 'Pending',
      priority: 'Urgent',
      dueDate: new Date(Date.now() - 3600000 * 5), // Overdue by 5 hours!
      escalationRole: 'Admin',
      comments: [{ userName: 'System', text: 'Deadline lapsed. Ready for smart escalation.' }],
    });

    // 6. Create Notifications
    await Notification.create([
      {
        user: managerUser._id,
        title: 'New Pending Approval Task',
        message: 'You have a pending approval task for Student Scholarship #STU-9842.',
        type: 'task',
        link: '/tasks',
      },
      {
        user: adminUser._id,
        title: 'System Alert: Bottleneck Identified',
        message: 'Step "HOD Approval" in Scholarship Workflow is showing average processing latency > 14s.',
        type: 'escalation',
        link: '/bottlenecks',
      },
      {
        user: employeeUser._id,
        title: 'Workflow Execution Completed',
        message: 'Workflow "Student Scholarship Approval Workflow" execution completed successfully.',
        type: 'completion',
        link: '/executions',
      },
    ]);

    // 7. Create Audit Logs
    await AuditLog.create([
      {
        user: adminUser._id,
        userEmail: adminUser.email,
        userName: adminUser.name,
        userRole: adminUser.role,
        action: 'System Initialized',
        target: 'FlowForge Platform',
        details: { mode: 'Demo Seed' },
      },
      {
        user: managerUser._id,
        userEmail: managerUser.email,
        userName: managerUser.name,
        userRole: managerUser.role,
        action: 'Workflow Activated',
        target: scholarshipWorkflow.name,
        details: { version: 1 },
      },
      {
        user: employeeUser._id,
        userEmail: employeeUser.email,
        userName: employeeUser.name,
        userRole: employeeUser.role,
        action: 'Workflow Execution Started',
        target: scholarshipWorkflow.name,
        details: { executionId: execution1._id },
      },
    ]);

    console.log('✅ FlowForge Demo Database Seeded Successfully!');
  } catch (error) {
    console.error('❌ Error Seeding Database:', error.message);
  }
};

module.exports = seedDatabase;
