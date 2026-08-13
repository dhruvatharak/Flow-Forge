import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { TableSkeleton } from '../components/common/Skeleton';
import { FileSpreadsheet, Search, Lock, ShieldCheck, User } from 'lucide-react';

export const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchAuditLogs();
  }, [search]);

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/audit', { params: { search } });
      setLogs(res.data);
    } catch (err) {
      console.error(err);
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
                <FileSpreadsheet className="w-6 h-6 text-brand-500" /> Immutable Security Audit Trail
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Complete system event logs of workflow creation, executions, approvals, escalations, and auth events.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search audit trail..."
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none"
              />
            </div>
          </div>

          {loading ? (
            <TableSkeleton rows={8} />
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 text-slate-400 font-semibold uppercase text-[10px]">
                      <th className="py-4 px-6">Timestamp</th>
                      <th className="py-4 px-6">User / Actor</th>
                      <th className="py-4 px-6">Role</th>
                      <th className="py-4 px-6">Action Performed</th>
                      <th className="py-4 px-6">Target Object</th>
                      <th className="py-4 px-6 text-right">IP Address</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          No audit log records found.
                        </td>
                      </tr>
                    ) : (
                      logs.map((log) => (
                        <tr key={log._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="py-4 px-6 text-slate-400 font-mono">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                          <td className="py-4 px-6 font-bold text-slate-900 dark:text-slate-100">{log.userName || log.userEmail}</td>
                          <td className="py-4 px-6">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                              {log.userRole || 'System'}
                            </span>
                          </td>
                          <td className="py-4 px-6 font-semibold text-brand-600 dark:text-brand-400">{log.action}</td>
                          <td className="py-4 px-6 text-slate-500">{log.target || 'N/A'}</td>
                          <td className="py-4 px-6 text-right font-mono text-slate-400">{log.ipAddress || '127.0.0.1'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
