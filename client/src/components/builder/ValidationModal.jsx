import React from 'react';
import { Modal } from '../common/Modal';
import { CheckCircle2, AlertCircle, AlertTriangle, Play } from 'lucide-react';

export const ValidationModal = ({ isOpen, onClose, validationResult, onActivate }) => {
  if (!validationResult) return null;

  const { isValid, errors = [], warnings = [] } = validationResult;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Workflow Pre-Activation Validation" maxWidth="max-w-lg">
      <div className="space-y-4 text-sm">
        {/* Status Header */}
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 ${
            isValid
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
          }`}
        >
          {isValid ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
          ) : (
            <AlertCircle className="w-6 h-6 text-rose-500 shrink-0" />
          )}
          <div>
            <div className="font-bold">{isValid ? 'Workflow Validation Passed!' : 'Validation Errors Found'}</div>
            <div className="text-xs opacity-90">
              {isValid
                ? 'Your workflow graph is structurally sound and ready for live execution.'
                : 'Please fix the required errors below before activating.'}
            </div>
          </div>
        </div>

        {/* Errors Section */}
        {errors.length > 0 && (
          <div>
            <div className="font-semibold text-rose-600 dark:text-rose-400 mb-2 flex items-center gap-1.5 text-xs uppercase tracking-wider">
              <AlertCircle className="w-4 h-4" /> Errors ({errors.length})
            </div>
            <ul className="space-y-1.5">
              {errors.map((err, i) => (
                <li key={i} className="p-2.5 bg-rose-50 dark:bg-rose-950/40 rounded-lg text-xs text-rose-700 dark:text-rose-300 border border-rose-100 dark:border-rose-900">
                  • {err}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Warnings Section */}
        {warnings.length > 0 && (
          <div>
            <div className="font-semibold text-amber-600 dark:text-amber-400 mb-2 flex items-center gap-1.5 text-xs uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4" /> Warnings ({warnings.length})
            </div>
            <ul className="space-y-1.5">
              {warnings.map((warn, i) => (
                <li key={i} className="p-2.5 bg-amber-50 dark:bg-amber-950/40 rounded-lg text-xs text-amber-700 dark:text-amber-300 border border-amber-100 dark:border-amber-900">
                  • {warn}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Modal Action Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors"
          >
            Close
          </button>
          {isValid && onActivate && (
            <button
              onClick={() => {
                onActivate();
                onClose();
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
            >
              <Play className="w-4 h-4 fill-white" /> Activate Workflow
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};
