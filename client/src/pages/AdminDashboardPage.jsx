import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { TableSkeleton } from '../components/common/Skeleton';
import { useToast } from '../context/ToastContext';
import { Shield, Users, Database, Activity, RefreshCw } from 'lucide-react';

export const AdminDashboardPage = () => {
  const [users, setUsers] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const { addToast } = useToast();

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [usersRes, healthRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/health'),
      ]);
      setUsers(usersRes.data);
      setHealth(healthRes.data);
    } catch (err) {
      addToast('Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      addToast(`User role updated to ${newRole}`, 'success');
      fetchAdminData();
    } catch (err) {
      addToast('Failed to update role', 'error');
    }
  };

  const handleResetDatabase = async () => {
    if (!window.confirm('Are you sure you want to reset and re-seed the entire demo database?')) return;
    try {
      await api.post('/admin/reset-db');
      addToast('Database reset and re-seeded with demo data!', 'success');
      fetchAdminData();
    } catch (err) {
      addToast('Database reset failed', 'error');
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
                <Shield className="w-6 h-6 text-brand-500" /> Platform Admin Portal
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Manage user role assignments, system health, and database seeding.
              </p>
            </div>

            <button
              onClick={handleResetDatabase}
              className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-md transition-colors"
            >
              <Database className="w-4 h-4" /> Reset & Seed Demo Database
            </button>
          </div>

          {/* System Health Cards */}
          {health && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="text-slate-400 font-semibold uppercase">System Status</div>
                <div className="text-lg font-extrabold text-emerald-500 mt-1">{health.status}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="text-slate-400 font-semibold uppercase">Data Store</div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-1">{health.database}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="text-slate-400 font-semibold uppercase">Uptime</div>
                <div className="text-lg font-extrabold text-brand-500 mt-1">{Math.floor(health.uptime)} seconds</div>
              </div>
            </div>
          )}

          {/* User Management Table */}
          {loading ? (
            <TableSkeleton rows={5} />
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Users className="w-4 h-4 text-brand-500" /> User Role Management
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 text-slate-400 font-semibold uppercase text-[10px]">
                      <th className="py-4 px-6">User Name</th>
                      <th className="py-4 px-6">Email</th>
                      <th className="py-4 px-6">Department</th>
                      <th className="py-4 px-6">Current Role</th>
                      <th className="py-4 px-6 text-right">Assign Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-4 px-6 font-bold text-slate-900 dark:text-slate-100">{u.name}</td>
                        <td className="py-4 px-6 text-slate-500">{u.email}</td>
                        <td className="py-4 px-6 text-slate-400">{u.department || 'General'}</td>
                        <td className="py-4 px-6">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                          >
                            <option value="Employee">Employee</option>
                            <option value="Manager">Manager</option>
                            <option value="Admin">Admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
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
