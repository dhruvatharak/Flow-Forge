import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { StatusBadge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import { Modal } from '../components/common/Modal';
import { useToast } from '../context/ToastContext';
import { PlayCircle, Eye, Clock, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export const ExecutionsPage = () => {
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExecution, setSelectedExecution] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    fetchExecutions();
  }, []);

  const fetchExecutions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/executions');
      setExecutions(res.data);
    } catch (err) {
      addToast('Failed to load execution logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                Workflow Execution Logs
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Real-time operational audit of step transitions, state variables, and completion status.
              </p>
            </div>

            <button
              onClick={fetchExecutions}
              className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Refresh Logs
            </button>
          </div>

          {/* Table */}
          {loading ? (
            <TableSkeleton rows={6} />
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 text-slate-400 font-semibold uppercase text-[10px]">
                      <th className="py-4 px-6">Workflow Name</th>
                      <th className="py-4 px-6">Initiated By</th>
                      <th className="py-4 px-6">Status</th>
                      <th className="py-4 px-6">Completed Steps</th>
                      <th className="py-4 px-6">Started At</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {executions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          No workflow execution runs recorded yet.
                        </td>
                      </tr>
                    ) : (
                      executions.map((exec) => (
                        <tr key={exec._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-900 dark:text-slate-100">
                            {exec.workflowName || exec.workflow?.name || 'Workflow Run'}
                          </td>
                          <td className="py-4 px-6 text-slate-500">{exec.startedByName || 'System'}</td>
                          <td className="py-4 px-6">
                            <StatusBadge status={exec.status} />
                          </td>
                          <td className="py-4 px-6 font-mono text-slate-500">
                            {exec.stepsHistory?.length || 0} steps executed
                          </td>
                          <td className="py-4 px-6 text-slate-400">
                            {new Date(exec.createdAt).toLocaleString()}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => setSelectedExecution(exec)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 rounded-xl font-semibold hover:bg-brand-100 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" /> Timeline
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Timeline Detail Modal */}
          <Modal
            isOpen={!!selectedExecution}
            onClose={() => setSelectedExecution(null)}
            title={`Execution Timeline: ${selectedExecution?.workflowName}`}
          >
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    Execution Run ID: <span className="font-mono text-slate-400">{selectedExecution?._id}</span>
                  </div>
                  <div className="text-slate-500 mt-1">Initiator: {selectedExecution?.startedByName}</div>
                </div>
                <StatusBadge status={selectedExecution?.status} />
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-3">Step Execution History</h4>
                <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                  {selectedExecution?.stepsHistory?.map((step, idx) => (
                    <div key={idx} className="relative flex items-start gap-4 pl-8">
                      <div className="absolute left-1.5 top-1 w-4 h-4 rounded-full bg-brand-600 border-2 border-white dark:border-slate-900 shrink-0"></div>
                      <div className="flex-1 p-3 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">{step.nodeLabel}</span>
                          <span className="font-mono text-[10px] text-slate-400">{step.durationMs}ms</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">Type: {step.nodeType}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Modal>
        </main>
      </div>
    </div>
  );
};
