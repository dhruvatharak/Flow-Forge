import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { TableSkeleton } from '../components/common/Skeleton';
import { useToast } from '../context/ToastContext';
import { AlertOctagon, Flame, ArrowRight, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';

export const BottlenecksPage = () => {
  const [bottlenecks, setBottlenecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    fetchBottlenecks();
  }, []);

  const fetchBottlenecks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/analytics/bottlenecks');
      setBottlenecks(res.data);
    } catch (err) {
      addToast('Failed to analyze bottlenecks', 'error');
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
                <AlertOctagon className="w-6 h-6 text-amber-500" /> Automated Bottleneck Detector
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Identifies workflow step latency bottlenecks, SLA backlog queues, and optimization targets.
              </p>
            </div>

            <button
              onClick={fetchBottlenecks}
              className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Re-Analyze History
            </button>
          </div>

          {/* Cards Grid */}
          {loading ? (
            <TableSkeleton rows={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bottlenecks.map((bn, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-xs text-slate-400 uppercase tracking-wider">
                        {bn.workflowName}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          bn.severity === 'High'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-300'
                        }`}
                      >
                        {bn.severity} Severity Latency
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{bn.nodeLabel}</h3>
                    <div className="text-xs text-slate-500 mt-1">NodeType: {bn.nodeType}</div>

                    <div className="mt-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <div className="text-slate-400 text-[10px] uppercase font-bold">Average Processing Delay</div>
                        <div className="text-xl font-extrabold text-amber-500 mt-0.5">{bn.averageDelay}</div>
                      </div>
                      <div>
                        <div className="text-slate-400 text-[10px] uppercase font-bold">Affected Executions</div>
                        <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
                          {bn.affectedExecutionsCount} runs
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 p-3.5 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800/60 text-xs text-violet-900 dark:text-violet-200 flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Recommendation:</span> {bn.recommendation}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
