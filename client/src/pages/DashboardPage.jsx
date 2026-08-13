import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { StatusBadge } from '../components/common/Badge';
import { CardSkeleton } from '../components/common/Skeleton';
import {
  Workflow,
  PlayCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  Plus,
  ArrowRight,
  AlertTriangle,
  CheckSquare,
  BarChart3,
  TrendingUp,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [recentExecutions, setRecentExecutions] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, chartRes, execRes, tasksRes] = await Promise.all([
        api.get('/analytics/dashboard-stats'),
        api.get('/analytics/performance-chart'),
        api.get('/executions?limit=5'),
        api.get('/tasks?status=Pending'),
      ]);

      setStats(statsRes.data);
      setChartData(chartRes.data);
      setRecentExecutions(execRes.data || []);
      setPendingTasks(tasksRes.data || []);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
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
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-brand-900 via-indigo-900 to-slate-900 p-6 rounded-3xl text-white shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-brand-300 uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4 text-brand-400" /> Low-Code Operations Center
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">FlowForge Command Dashboard</h1>
              <p className="text-slate-300 text-xs md:text-sm mt-1">
                Monitor real-time workflow runs, SLA compliance, pending approvals, and AI automation.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/ai-generator')}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-brand-600 hover:from-violet-500 hover:to-brand-500 text-white font-bold rounded-2xl text-xs shadow-lg transition-all"
              >
                <Sparkles className="w-4 h-4" /> AI Workflow Assistant
              </button>
              <button
                onClick={() => navigate('/builder')}
                className="flex items-center gap-2 px-4 py-2.5 bg-white text-slate-900 hover:bg-slate-100 font-bold rounded-2xl text-xs shadow-md transition-all"
              >
                <Plus className="w-4 h-4" /> Create Workflow
              </button>
            </div>
          </div>

          {/* Metric Cards Grid */}
          {loading || !stats ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase tracking-wider">Active Workflows</span>
                  <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
                    <Workflow className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 font-extrabold text-2xl text-slate-900 dark:text-slate-100">{stats.activeWorkflows}</div>
                <div className="mt-1 text-xs text-slate-400">Total: {stats.totalWorkflows} workflows</div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase tracking-wider">Running Workflows</span>
                  <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                    <PlayCircle className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 font-extrabold text-2xl text-slate-900 dark:text-slate-100">{stats.runningExecutions}</div>
                <div className="mt-1 text-xs text-blue-500 font-medium">In active step processing</div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase tracking-wider">Completed Runs</span>
                  <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 font-extrabold text-2xl text-slate-900 dark:text-slate-100">{stats.completedExecutions}</div>
                <div className="mt-1 text-xs text-emerald-500 font-medium">{stats.completionRate}% Success Rate</div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase tracking-wider">Pending Tasks</span>
                  <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 font-extrabold text-2xl text-slate-900 dark:text-slate-100">{stats.pendingTasks}</div>
                <div className="mt-1 text-xs text-amber-500 font-medium">{stats.urgentTasks} urgent SLA tasks</div>
              </div>
            </div>
          )}

          {/* Performance Chart & Pending Tasks Split */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart Area (2 Cols) */}
            <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Workflow Execution Performance</h3>
                  <p className="text-xs text-slate-400">Daily throughput across completed and pending workflow runs</p>
                </div>
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorPending" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                    />
                    <Area type="monotone" dataKey="Completed" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCompleted)" />
                    <Area type="monotone" dataKey="Pending" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPending)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Urgent Pending Tasks Panel (1 Col) */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-brand-500" /> Pending Approvals
                  </h3>
                  <Link to="/tasks" className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                    View Inbox
                  </Link>
                </div>

                <div className="space-y-3">
                  {pendingTasks.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                      No pending task approvals.
                    </div>
                  ) : (
                    pendingTasks.slice(0, 3).map((task) => (
                      <div
                        key={task._id}
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">{task.title}</span>
                          <StatusBadge status={task.priority} />
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 text-[11px]">
                          <span>Role: {task.role}</span>
                          <span>•</span>
                          <span className="text-rose-500 font-medium">Due soon</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <Link
                to="/tasks"
                className="mt-4 py-2.5 w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold text-center block transition-colors"
              >
                Go to Task Inbox →
              </Link>
            </div>
          </div>

          {/* Recent Workflow Executions */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Recent Workflow Executions</h3>
                <p className="text-xs text-slate-400">Live operational execution logs and status progression</p>
              </div>
              <Link to="/executions" className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                View All Executions
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                    <th className="pb-3 px-2">Workflow Name</th>
                    <th className="pb-3 px-2">Started By</th>
                    <th className="pb-3 px-2">Status</th>
                    <th className="pb-3 px-2">Steps Run</th>
                    <th className="pb-3 px-2 text-right">Started At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentExecutions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400">
                        No recent executions found.
                      </td>
                    </tr>
                  ) : (
                    recentExecutions.map((exec) => (
                      <tr key={exec._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-3.5 px-2 font-semibold text-slate-900 dark:text-slate-100">
                          {exec.workflowName || exec.workflow?.name || 'Workflow Run'}
                        </td>
                        <td className="py-3.5 px-2 text-slate-500 dark:text-slate-400">{exec.startedByName || 'System'}</td>
                        <td className="py-3.5 px-2">
                          <StatusBadge status={exec.status} />
                        </td>
                        <td className="py-3.5 px-2 font-mono text-slate-500">{exec.stepsHistory?.length || 0} steps</td>
                        <td className="py-3.5 px-2 text-right text-slate-400">
                          {new Date(exec.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
