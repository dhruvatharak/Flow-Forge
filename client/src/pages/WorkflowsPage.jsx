import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { StatusBadge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import { Modal } from '../components/common/Modal';
import { useToast } from '../context/ToastContext';
import {
  Workflow,
  Plus,
  Search,
  Play,
  Copy,
  Edit,
  Trash2,
  Filter,
  CheckCircle,
  AlertCircle,
  FileCode,
} from 'lucide-react';

export const WorkflowsPage = () => {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Execute Modal State
  const [executeModalWorkflow, setExecuteModalWorkflow] = useState(null);
  const [executionPayload, setExecutionPayload] = useState('{\n  "amount": 1500,\n  "gpa": 3.8,\n  "studentId": "STU-1002"\n}');
  const [executing, setExecuting] = useState(false);

  const navigate = useNavigate();
  const { addToast } = useToast();

  useEffect(() => {
    fetchWorkflows();
  }, [search, selectedCategory, selectedStatus]);

  const fetchWorkflows = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (selectedCategory) params.category = selectedCategory;
      if (selectedStatus) params.status = selectedStatus;

      const res = await api.get('/workflows', { params });
      setWorkflows(res.data);
    } catch (err) {
      addToast('Failed to load workflows', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = async () => {
    try {
      const res = await api.post('/workflows', {
        name: 'New Custom Workflow',
        description: 'Created via FlowForge visual editor',
        category: 'General',
      });
      addToast('Workflow created!', 'success');
      navigate(`/builder?id=${res.data._id}`);
    } catch (err) {
      addToast('Failed to create workflow', 'error');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const res = await api.post(`/workflows/${id}/duplicate`);
      addToast('Workflow duplicated successfully!', 'success');
      fetchWorkflows();
    } catch (err) {
      addToast('Failed to duplicate workflow', 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete workflow "${name}"?`)) return;
    try {
      await api.delete(`/workflows/${id}`);
      addToast('Workflow deleted', 'success');
      fetchWorkflows();
    } catch (err) {
      addToast('Failed to delete workflow', 'error');
    }
  };

  const handleStartExecution = async () => {
    if (!executeModalWorkflow) return;
    setExecuting(true);
    try {
      let parsedPayload = {};
      try {
        parsedPayload = JSON.parse(executionPayload);
      } catch (e) {
        addToast('Invalid JSON payload format.', 'error');
        setExecuting(false);
        return;
      }

      const res = await api.post('/executions/start', {
        workflowId: executeModalWorkflow._id,
        payload: parsedPayload,
      });

      addToast(`Execution started! Status: ${res.data.status}`, 'success');
      setExecuteModalWorkflow(null);
      navigate('/executions');
    } catch (err) {
      addToast(err.response?.data?.message || 'Execution failed', 'error');
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Workflow Repository</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Manage, design, validate, and execute operational workflows.
              </p>
            </div>

            <button
              onClick={handleCreateNew}
              className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md transition-colors w-fit"
            >
              <Plus className="w-4 h-4" /> Create New Workflow
            </button>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col md:flex-row items-center gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search workflows by name or description..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
              >
                <option value="">All Statuses</option>
                <option value="Active">Active Only</option>
                <option value="Draft">Draft Only</option>
              </select>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none"
              >
                <option value="">All Categories</option>
                <option value="Education & Grants">Education & Grants</option>
                <option value="Procurement & IT">Procurement & IT</option>
                <option value="Customer Service">Customer Service</option>
                <option value="Human Resources">Human Resources</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>

          {/* Workflows Grid / Table */}
          {loading ? (
            <TableSkeleton rows={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workflows.map((wf) => (
                <div
                  key={wf._id}
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {wf.category || 'General'}
                      </span>
                      <StatusBadge status={wf.status} />
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-brand-500 transition-colors">
                      {wf.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{wf.description || 'No description provided.'}</p>

                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Nodes: {wf.nodes?.length || 0}</span>
                      <span>Executions: {wf.executionsCount || 0}</span>
                      <span>v{wf.version || 1}</span>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => navigate(`/builder?id=${wf._id}`)}
                        className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Edit in Visual Canvas Builder"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDuplicate(wf._id)}
                        className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Duplicate Workflow"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(wf._id, wf.name)}
                        className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
                        title="Delete Workflow"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {wf.status === 'Active' ? (
                      <button
                        onClick={() => setExecuteModalWorkflow(wf)}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" /> Run
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate(`/builder?id=${wf._id}`)}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors"
                      >
                        Validate & Activate
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Execute Workflow Trigger Modal */}
          <Modal
            isOpen={!!executeModalWorkflow}
            onClose={() => setExecuteModalWorkflow(null)}
            title={`Execute Workflow: ${executeModalWorkflow?.name}`}
          >
            <div className="space-y-4 text-xs">
              <p className="text-slate-500 dark:text-slate-400">
                Provide input execution variables in JSON format to trigger a live run through the execution engine.
              </p>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Execution Payload (JSON)</label>
                <textarea
                  rows={6}
                  value={executionPayload}
                  onChange={(e) => setExecutionPayload(e.target.value)}
                  className="w-full font-mono p-3 bg-slate-950 text-emerald-400 border border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  onClick={() => setExecuteModalWorkflow(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStartExecution}
                  disabled={executing}
                  className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md"
                >
                  <Play className="w-4 h-4 fill-white" /> {executing ? 'Launching Engine...' : 'Run Execution Now'}
                </button>
              </div>
            </div>
          </Modal>
        </main>
      </div>
    </div>
  );
};
