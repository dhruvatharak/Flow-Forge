/**
 * FlowForge Workflow Validation Engine
 */
const validateWorkflow = (workflow) => {
  const errors = [];
  const warnings = [];

  const nodes = workflow.nodes || [];
  const edges = workflow.edges || [];

  if (nodes.length === 0) {
    errors.push('Workflow has no nodes. Add at least a Trigger node and an End node.');
    return { isValid: false, errors, warnings };
  }

  // 1. Start node exists (Trigger node)
  const triggerNodes = nodes.filter((n) => n.type === 'Trigger' || n.data?.type === 'Trigger' || n.type === 'input');
  if (triggerNodes.length === 0) {
    errors.push('Workflow must contain a Start / Trigger node.');
  } else if (triggerNodes.length > 1) {
    warnings.push('Workflow has multiple trigger nodes. Ensure execution intent is clear.');
  }

  // 2. End node exists
  const endNodes = nodes.filter((n) => n.type === 'End' || n.data?.type === 'End' || n.type === 'output');
  if (endNodes.length === 0) {
    errors.push('Workflow must contain an End node.');
  }

  // Map of node connections
  const connectedNodeIds = new Set();
  edges.forEach((edge) => {
    connectedNodeIds.add(edge.source);
    connectedNodeIds.add(edge.target);
  });

  // 3. Check for isolated orphan nodes
  if (nodes.length > 1) {
    nodes.forEach((node) => {
      if (!connectedNodeIds.has(node.id)) {
        errors.push(`Node "${node.data?.label || node.id}" is isolated (not connected to any other node).`);
      }
    });
  }

  // 4. Validate Node Properties
  nodes.forEach((node) => {
    const data = node.data || {};
    const nodeType = data.type || node.type;
    const label = data.label || node.id;

    if (!data.label || data.label.trim() === '') {
      warnings.push(`Node [ID: ${node.id}] is missing a custom display label.`);
    }

    if (nodeType === 'Approval') {
      if (!data.role && !data.assignee) {
        errors.push(`Approval node "${label}" requires an assigned role or user.`);
      }
      if (!data.deadlineHours && data.deadlineHours !== 0) {
        warnings.push(`Approval node "${label}" has no deadline set for Smart Escalation.`);
      }
    }

    if (nodeType === 'Condition') {
      const outgoingEdges = edges.filter((e) => e.source === node.id);
      if (outgoingEdges.length < 2) {
        errors.push(`Condition node "${label}" must have both True and False branches connected.`);
      }
      if (!data.conditionField || !data.conditionOperator) {
        errors.push(`Condition node "${label}" requires valid logic criteria (field and operator).`);
      }
    }

    if (nodeType === 'Form') {
      if (!data.fields || data.fields.length === 0) {
        warnings.push(`Form node "${label}" has no input fields defined.`);
      }
    }

    if (nodeType === 'Notification') {
      if (!data.recipient && !data.role) {
        warnings.push(`Notification node "${label}" has no recipient specified.`);
      }
    }

    if (nodeType === 'Action') {
      if (!data.actionType) {
        errors.push(`Action node "${label}" requires an action type (e.g. Email, HTTP Webhook, Database Update).`);
      }
    }
  });

  const isValid = errors.length === 0;

  return {
    isValid,
    errors,
    warnings,
    validatedAt: new Date(),
  };
};

module.exports = { validateWorkflow };
