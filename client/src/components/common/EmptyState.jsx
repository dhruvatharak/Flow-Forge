import React from 'react';

export const EmptyState = ({ icon: Icon, title, description, actionText, onAction }) => (
  <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/50">
    {Icon && (
      <div className="p-4 bg-brand-50 dark:bg-brand-950/50 rounded-2xl text-brand-600 dark:text-brand-400 mb-4">
        <Icon className="w-8 h-8" />
      </div>
    )}
    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md">{description}</p>
    {actionText && onAction && (
      <button
        onClick={onAction}
        className="mt-6 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-xl text-sm transition-colors shadow-sm"
      >
        {actionText}
      </button>
    )}
  </div>
);
