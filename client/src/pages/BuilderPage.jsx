import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import api from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { nodeTypes } from '../components/builder/CustomNodes';
import { NodePalette } from '../components/builder/NodePalette';
import { NodePropertiesPanel } from '../components/builder/NodePropertiesPanel';
import { BuilderToolbar } from '../components/builder/BuilderToolbar';
import { ValidationModal } from '../components/builder/ValidationModal';
import { useToast } from '../context/ToastContext';

const initialDefaultNodes = [
  {
    id: 'node-1',
    type: 'Trigger',
    position: { x: 150, y: 200 },
    data: { label: 'Start Application Trigger', type: 'Trigger', eventType: 'Manual Trigger' },
  },
  {
    id: 'node-2',
    type: 'Approval',
    position: { x: 450, y: 200 },
    data: { label: 'Manager Sign-off', type: 'Approval', role: 'Manager', deadlineHours: 24, escalationRole: 'Admin' },
  },
  {
    id: 'node-3',
    type: 'End',
    position: { x: 750, y: 200 },
    data: { label: 'Process Finished', type: 'End' },
  },
];

const initialDefaultEdges = [
  { id: 'e1-2', source: 'node-1', target: 'node-2', animated: true, style: { stroke: '#6366f1' } },
  { id: 'e2-3', source: 'node-2', target: 'node-3', animated: true, style: { stroke: '#10b981' } },
];

const BuilderContent = () => {
  const [searchParams] = useSearchParams();
  const workflowId = searchParams.get('id');

  const [workflowName, setWorkflowName] = useState('New Workflow');
  const [category, setCategory] = useState('General');
  const [status, setStatus] = useState('Draft');

  const [nodes, setNodes, onNodesChange] = useNodesState(initialDefaultNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialDefaultEdges);

  const [selectedNode, setSelectedNode] = useState(null);
  const [validationResult, setValidationResult] = useState(null);
  const [showValidationModal, setShowValidationModal] = useState(false);

  // Undo / Redo History Stack
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (workflowId) {
      fetchWorkflowDetail(workflowId);
    }
  }, [workflowId]);

  const fetchWorkflowDetail = async (id) => {
    try {
      const res = await api.get(`/workflows/${id}`);
      const wf = res.data;
      setWorkflowName(wf.name);
      setCategory(wf.category || 'General');
      setStatus(wf.status || 'Draft');
      if (wf.nodes && wf.nodes.length > 0) setNodes(wf.nodes);
      if (wf.edges && wf.edges.length > 0) setEdges(wf.edges);
    } catch (err) {
      addToast('Failed to load workflow data', 'error');
    }
  };

  // Connection Handler
  const onConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        animated: true,
        style: { stroke: '#6366f1', strokeWidth: 2.5 },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  // Drag & Drop Handler
  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const reactFlowData = event.dataTransfer.getData('application/reactflow');
      if (!reactFlowData) return;

      const { type, label } = JSON.parse(reactFlowData);
      const position = {
        x: event.clientX - 320,
        y: event.clientY - 120,
      };

      const newNode = {
        id: `node_${Date.now()}`,
        type,
        position,
        data: { label: label || type, type },
      };

      setNodes((nds) => nds.concat(newNode));
      setSelectedNode(newNode);
    },
    [setNodes]
  );

  const onAddNode = (type, label) => {
    const newNode = {
      id: `node_${Date.now()}`,
      type,
      position: { x: Math.random() * 300 + 200, y: Math.random() * 200 + 150 },
      data: { label, type },
    };
    setNodes((nds) => nds.concat(newNode));
    setSelectedNode(newNode);
  };

  const onNodeClick = (_, node) => {
    setSelectedNode(node);
  };

  const onPaneClick = () => {
    setSelectedNode(null);
  };

  const handleUpdateNode = (id, newData) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return { ...node, data: newData };
        }
        return node;
      })
    );
    if (selectedNode && selectedNode.id === id) {
      setSelectedNode((prev) => ({ ...prev, data: newData }));
    }
  };

  const handleDeleteNode = (id) => {
    setNodes((nds) => nds.filter((node) => node.id !== id));
    setEdges((eds) => eds.filter((edge) => edge.source !== id && edge.target !== id));
    setSelectedNode(null);
  };

  const handleDuplicateNode = (nodeToDup) => {
    const dupNode = {
      ...nodeToDup,
      id: `node_${Date.now()}`,
      position: { x: nodeToDup.position.x + 40, y: nodeToDup.position.y + 40 },
    };
    setNodes((nds) => nds.concat(dupNode));
    setSelectedNode(dupNode);
  };

  const handleClearCanvas = () => {
    if (window.confirm('Are you sure you want to clear the entire canvas?')) {
      setNodes([]);
      setEdges([]);
      setSelectedNode(null);
    }
  };

  // Save Workflow
  const handleSave = async () => {
    try {
      if (workflowId) {
        await api.put(`/workflows/${workflowId}`, {
          name: workflowName,
          category,
          nodes,
          edges,
        });
        addToast('Workflow saved successfully!', 'success');
      } else {
        const res = await api.post('/workflows', {
          name: workflowName,
          category,
          nodes,
          edges,
        });
        addToast('Workflow created and saved!', 'success');
        navigate(`/builder?id=${res.data._id}`);
      }
    } catch (err) {
      addToast('Failed to save workflow', 'error');
    }
  };

  // Validate Workflow
  const handleValidate = async () => {
    try {
      let result;
      if (workflowId) {
        const res = await api.post(`/workflows/${workflowId}/validate`, { nodes, edges });
        result = res.data;
      } else {
        // Front-end local check fallback
        const errors = [];
        const warnings = [];
        const hasTrigger = nodes.some((n) => n.type === 'Trigger' || n.data?.type === 'Trigger');
        const hasEnd = nodes.some((n) => n.type === 'End' || n.data?.type === 'End');
        if (!hasTrigger) errors.push('Start / Trigger node missing.');
        if (!hasEnd) errors.push('End node missing.');
        result = { isValid: errors.length === 0, errors, warnings };
      }
      setValidationResult(result);
      setShowValidationModal(true);
    } catch (err) {
      addToast('Validation request failed', 'error');
    }
  };

  // Activate Workflow
  const handleActivate = async () => {
    try {
      if (!workflowId) {
        addToast('Please save the workflow first before activating.', 'warning');
        await handleSave();
        return;
      }
      const res = await api.post(`/workflows/${workflowId}/activate`);
      setStatus('Active');
      addToast('Workflow Activated & Ready for Execution!', 'success');
    } catch (err) {
      if (err.response?.data?.validationResult) {
        setValidationResult(err.response.data.validationResult);
        setShowValidationModal(true);
      } else {
        addToast(err.response?.data?.message || 'Activation failed', 'error');
      }
    }
  };

  return (
    <div className="h-screen bg-slate-50 dark:bg-slate-950 flex flex-col overflow-hidden">
      <Navbar />

      <BuilderToolbar
        workflowName={workflowName}
        setWorkflowName={setWorkflowName}
        category={category}
        setCategory={setCategory}
        status={status}
        onSave={handleSave}
        onValidate={handleValidate}
        onActivate={handleActivate}
        onUndo={() => {}}
        onRedo={() => {}}
        canUndo={false}
        canRedo={false}
        onClear={handleClearCanvas}
      />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Drag & Drop Palette */}
        <NodePalette onAddNode={onAddNode} />

        {/* Center Canvas */}
        <div className="flex-1 h-full bg-slate-100 dark:bg-slate-950 relative" onDragOver={onDragOver} onDrop={onDrop}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Controls className="!bg-white dark:!bg-slate-900 !border-slate-200 dark:!border-slate-800 !rounded-xl" />
            <MiniMap
              className="!bg-white dark:!bg-slate-900 !border-slate-200 dark:!border-slate-800 !rounded-xl overflow-hidden"
              nodeColor="#6366f1"
            />
            <Background gap={16} color="#94a3b8" opacity={0.2} />
          </ReactFlow>
        </div>

        {/* Right Properties Panel */}
        <NodePropertiesPanel
          selectedNode={selectedNode}
          onUpdateNode={handleUpdateNode}
          onDeleteNode={handleDeleteNode}
          onDuplicateNode={handleDuplicateNode}
          onClose={() => setSelectedNode(null)}
        />
      </div>

      {/* Pre-activation Validation Modal */}
      <ValidationModal
        isOpen={showValidationModal}
        onClose={() => setShowValidationModal(false)}
        validationResult={validationResult}
        onActivate={handleActivate}
      />
    </div>
  );
};

export const BuilderPage = () => (
  <ReactFlowProvider>
    <BuilderContent />
  </ReactFlowProvider>
);
