import React from 'react';
import {
  Zap,
  FileText,
  CheckSquare,
  ShieldCheck,
  GitBranch,
  Terminal,
  Bell,
  Flag,
  Plus,
} from 'lucide-react';

const NODE_PALETTE_ITEMS = [
  { type: 'Trigger', label: 'Trigger Event', description: 'Starts the workflow execution', icon: Zap, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/50' },
  { type: 'Form', label: 'Form Input', description: 'Collects structured user data', icon: FileText, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/50' },
  { type: 'Task', label: 'User Task', description: 'Manual user action step', icon: CheckSquare, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/50' },
  { type: 'Approval', label: 'Approval Step', description: 'Multi-role review & sign-off', icon: ShieldCheck, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/50' },
  { type: 'Condition', label: 'Logic Condition', description: 'Branches based on criteria', icon: GitBranch, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50' },
  { type: 'Action', label: 'System Action', description: 'Webhook / API / Integration', icon: Terminal, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/50' },
  { type: 'Notification', label: 'Notification', description: 'Sends alert email or message', icon: Bell, color: 'text-pink-500 bg-pink-50 dark:bg-pink-950/50' },
  { type: 'End', label: 'End Event', description: 'Completes the workflow execution', icon: Flag, color: 'text-slate-500 bg-slate-100 dark:bg-slate-800' },
];

export const NodePalette = ({ onAddNode }) => {
  const onDragStart = (event, nodeType, label) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify({ type: nodeType, label }));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 overflow-y-auto">
      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
        Node Palette
      </div>
      <p className="text-[11px] text-slate-400 mb-4">Drag node onto canvas or click + to insert.</p>

      <div className="space-y-2.5">
        {NODE_PALETTE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.type}
              draggable
              onDragStart={(e) => onDragStart(e, item.type, item.label)}
              onClick={() => onAddNode(item.type, item.label)}
              className="group flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-500 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 cursor-grab active:cursor-grabbing transition-all shadow-sm hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${item.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-slate-800 dark:text-slate-200">{item.label}</div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-1">{item.description}</div>
                </div>
              </div>
              <button
                type="button"
                className="p-1 rounded-lg text-slate-400 opacity-0 group-hover:opacity-100 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950 transition-all"
                title="Add to canvas"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
