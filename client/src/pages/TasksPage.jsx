import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { StatusBadge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import { Modal } from '../components/common/Modal';
import { useToast } from '../context/ToastContext';
import { CheckSquare, CheckCircle, XCircle, MessageSquare, AlertTriangle, ShieldAlert, Clock } from 'lucide-react';

export const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const { addToast } = useToast();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (err) {
      addToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskAction = async (action) => {
    if (!selectedTask) return;
    setActionLoading(true);
    try {
      await api.post(`/tasks/${selectedTask._id}/action`, {
        action,
        comment: commentText,
      });
      addToast(`Task successfully ${action}d! Execution engine resumed.`, 'success');
      setSelectedTask(null);
      setCommentText('');
      fetchTasks();
    } catch (err) {
      addToast(err.response?.data?.message || 'Task action failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRunSlaCheck = async () => {
    try {
      const res = await api.post('/tasks/run-sla-check');
      addToast(`SLA Check complete: ${res.data.escalatedCount} overdue task(s) escalated!`, 'warning');
      fetchTasks();
    } catch (err) {
      addToast('SLA Check failed', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                Task Inbox & Approvals
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Review assigned manual tasks, approve or reject requests, and manage SLA escalations.
              </p>
            </div>

            <button
              onClick={handleRunSlaCheck}
              className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs shadow-sm transition-colors"
            >
              <ShieldAlert className="w-4 h-4" /> Trigger Smart SLA Escalation Check
            </button>
          </div>

          {/* Tasks Grid */}
          {loading ? (
            <TableSkeleton rows={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tasks.map((task) => (
                <div
                  key={task._id}
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-md bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
                        Role: {task.role}
                      </span>
                      <StatusBadge status={task.status} />
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{task.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{task.description}</p>

                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-500" /> Due:{' '}
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
                      </span>
                      <span>Priority: {task.priority}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-mono">
                      Escalates to: {task.escalationRole || 'Admin'}
                    </span>
                    {task.status === 'Pending' || task.status === 'Escalated' ? (
                      <button
                        onClick={() => setSelectedTask(task)}
                        className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                      >
                        Review & Approve
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-500">Processed</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action Approval Modal */}
          <Modal
            isOpen={!!selectedTask}
            onClose={() => setSelectedTask(null)}
            title={`Review Task: ${selectedTask?.title}`}
          >
            <div className="space-y-4 text-xs">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="font-bold text-slate-900 dark:text-slate-100">{selectedTask?.title}</div>
                <div className="text-slate-500 mt-1">{selectedTask?.description}</div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Add Comment / Notes</label>
                <textarea
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="Enter justification or approval notes..."
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  onClick={() => handleTaskAction('Reject')}
                  disabled={actionLoading}
                  className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-sm"
                >
                  <XCircle className="w-4 h-4" /> Reject Request
                </button>

                <button
                  onClick={() => handleTaskAction('Approve')}
                  disabled={actionLoading}
                  className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md"
                >
                  <CheckCircle className="w-4 h-4" /> Approve & Resume Workflow
                </button>
              </div>
            </div>
          </Modal>
        </main>
      </div>
    </div>
  );
};
