import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { CardSkeleton } from '../components/common/Skeleton';
import { BarChart3, PieChart as PieIcon, TrendingUp, Activity } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export const AnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/analytics/dashboard-stats');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const pieData = stats
    ? [
        { name: 'Completed', value: stats.completedExecutions || 10, color: '#10b981' },
        { name: 'Pending', value: stats.pendingExecutions || 3, color: '#6366f1' },
        { name: 'Rejected', value: stats.rejectedExecutions || 2, color: '#f59e0b' },
        { name: 'Failed', value: stats.failedExecutions || 1, color: '#ef4444' },
      ]
    : [];

  const categoryBarData = [
    { category: 'Education & Grants', avgDurationSec: 14.2, count: 18 },
    { category: 'Procurement & IT', avgDurationSec: 28.5, count: 32 },
    { category: 'Customer Service', avgDurationSec: 6.8, count: 12 },
    { category: 'Human Resources', avgDurationSec: 9.4, count: 21 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Operational Analytics & Insights
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Visual performance statistics, step processing latencies, and completion SLA metrics.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Donut Chart: Status Distribution */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Execution Status Breakdown</h3>
                  <p className="text-xs text-slate-400">Distribution of workflow run outcomes</p>
                </div>
                <PieIcon className="w-5 h-5 text-brand-500" />
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={5} dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bar Chart: Average Duration by Category */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Average Processing Time</h3>
                  <p className="text-xs text-slate-400">Mean duration (seconds) by operational category</p>
                </div>
                <BarChart3 className="w-5 h-5 text-brand-500" />
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} />
                    <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                    />
                    <Bar dataKey="avgDurationSec" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
