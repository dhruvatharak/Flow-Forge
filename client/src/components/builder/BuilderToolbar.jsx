import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Save,
  CheckCircle,
  Play,
  Undo,
  Redo,
  Sparkles,
  ArrowLeft,
  Trash2,
} from 'lucide-react';
import { StatusBadge } from '../common/Badge';

export const BuilderToolbar = ({
  workflowName,
  setWorkflowName,
  category,
  setCategory,
  status,
  onSave,
  onValidate,
  onActivate,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onClear,
}) => {
  const navigate = useNavigate();

  return (
    <div className="h-16 shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between z-10">
      {/* Left: Back & Title Edit */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/workflows')}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Back to Workflows"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            className="text-base font-bold text-slate-900 dark:text-slate-100 bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-brand-500 outline-none px-1 py-0.5 transition-colors max-w-xs"
            placeholder="Workflow Name..."
          />
          <StatusBadge status={status} />
        </div>
      </div>

      {/* Middle: Undo / Redo & Clear */}
      <div className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 transition-all"
          title="Undo"
        >
          <Undo className="w-4 h-4" />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 transition-all"
          title="Redo"
        >
          <Redo className="w-4 h-4" />
        </button>
        <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"></div>
        <button
          onClick={onClear}
          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-all"
          title="Clear Canvas"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Right: AI Shortcut, Validate, Save, Activate */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate('/ai-generator')}
          className="hidden lg:flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-violet-600/10 to-brand-600/10 border border-violet-500/30 text-violet-700 dark:text-violet-300 font-semibold rounded-xl text-xs hover:bg-violet-600/20 transition-all"
        >
          <Sparkles className="w-4 h-4 text-violet-500" /> AI Generator
        </button>

        <button
          onClick={onValidate}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-xs transition-colors"
        >
          <CheckCircle className="w-4 h-4 text-brand-500" /> Validate
        </button>

        <button
          onClick={onSave}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-xs shadow-sm transition-colors"
        >
          <Save className="w-4 h-4" /> Save
        </button>

        <button
          onClick={onActivate}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs shadow-sm transition-colors"
        >
          <Play className="w-4 h-4 fill-white" /> Activate
        </button>
      </div>
    </div>
  );
};
