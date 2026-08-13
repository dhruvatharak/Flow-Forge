import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Workflow,
  Sparkles,
  PlayCircle,
  CheckSquare,
  BarChart3,
  AlertOctagon,
  FileSpreadsheet,
  User,
  Shield,
  Layers,
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Workflows', path: '/workflows', icon: Workflow },
    { label: 'Visual Builder', path: '/builder', icon: Layers },
    { label: 'AI Generator', path: '/ai-generator', icon: Sparkles, badge: 'AI' },
    { label: 'Executions', path: '/executions', icon: PlayCircle },
    { label: 'Task Inbox', path: '/tasks', icon: CheckSquare },
    { label: 'Bottlenecks', path: '/bottlenecks', icon: AlertOctagon },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Audit Trail', path: '/audit-logs', icon: FileSpreadsheet },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  if (user?.role === 'Admin') {
    navItems.push({ label: 'Admin Portal', path: '/admin', icon: Shield });
  }

  return (
    <aside className="w-64 shrink-0 hidden md:block bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 min-h-[calc(100vh-4rem)] p-4">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Main Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300 font-semibold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Footer Pro Badge */}
      <div className="mt-8 p-4 rounded-2xl bg-gradient-to-br from-brand-600/10 to-violet-600/10 border border-brand-500/20 text-xs">
        <div className="flex items-center gap-2 font-bold text-brand-700 dark:text-brand-300">
          <Sparkles className="w-4 h-4 text-brand-500" /> Enterprise Active
        </div>
        <p className="mt-1 text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
          Low-Code Automation Engine running with zero latency.
        </p>
      </div>
    </aside>
  );
};
