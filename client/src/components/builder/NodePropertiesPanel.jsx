import React from 'react';
import { Trash2, Copy, Sliders, X } from 'lucide-react';

export const NodePropertiesPanel = ({ selectedNode, onUpdateNode, onDeleteNode, onDuplicateNode, onClose }) => {
  if (!selectedNode) {
    return (
      <div className="w-72 shrink-0 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center justify-center text-center">
        <Sliders className="w-8 h-8 text-slate-300 dark:text-slate-700 mb-2" />
        <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Properties Inspector</h4>
        <p className="text-xs text-slate-400 mt-2">Select a node on the canvas to configure properties & logic.</p>
      </div>
    );
  }

  const data = selectedNode.data || {};
  const nodeType = data.type || selectedNode.type;

  const handleChange = (field, value) => {
    onUpdateNode(selectedNode.id, {
      ...data,
      [field]: value,
    });
  };

  return (
    <div className="w-72 shrink-0 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 p-5 overflow-y-auto flex flex-col justify-between">
      <div>
        {/* Panel Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
              {nodeType} Node
            </span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Node Form Fields */}
        <div className="space-y-4 text-xs">
          {/* Label */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Step Label</label>
            <input
              type="text"
              value={data.label || ''}
              onChange={(e) => handleChange('label', e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              placeholder="Node display title"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
            <textarea
              rows={2}
              value={data.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              placeholder="Step notes or instructions"
            />
          </div>

          {/* Approval Node Config */}
          {nodeType === 'Approval' && (
            <>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Assigned Role</label>
                <select
                  value={data.role || 'Manager'}
                  onChange={(e) => handleChange('role', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                >
                  <option value="Manager">Manager</option>
                  <option value="Admin">Admin</option>
                  <option value="Employee">Employee</option>
                  <option value="Finance">Finance Team</option>
                  <option value="HR">HR Department</option>
                  <option value="IT">IT Support</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">SLA Deadline (Hours)</label>
                <input
                  type="number"
                  value={data.deadlineHours || 24}
                  onChange={(e) => handleChange('deadlineHours', Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Escalation Backup Role</label>
                <select
                  value={data.escalationRole || 'Admin'}
                  onChange={(e) => handleChange('escalationRole', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                >
                  <option value="Admin">Admin (Executive Backup)</option>
                  <option value="Manager">Manager</option>
                </select>
              </div>
            </>
          )}

          {/* Condition Node Config */}
          {nodeType === 'Condition' && (
            <>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Condition Variable</label>
                <input
                  type="text"
                  value={data.conditionField || 'amount'}
                  onChange={(e) => handleChange('conditionField', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  placeholder="e.g. gpa, amount, status"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Operator</label>
                <select
                  value={data.conditionOperator || '>'}
                  onChange={(e) => handleChange('conditionOperator', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                >
                  <option value=">">Greater than (&gt;)</option>
                  <option value="<">Less than (&lt;)</option>
                  <option value="==">Equals (==)</option>
                  <option value="!=">Not equal (!=)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Value</label>
                <input
                  type="text"
                  value={data.conditionValue || ''}
                  onChange={(e) => handleChange('conditionValue', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  placeholder="Threshold numeric or text value"
                />
              </div>
            </>
          )}

          {/* Action Node Config */}
          {nodeType === 'Action' && (
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Action Integration</label>
              <select
                value={data.actionType || 'Webhook API'}
                onChange={(e) => handleChange('actionType', e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              >
                <option value="Webhook API">REST Webhook POST</option>
                <option value="Database Update">Database Record Update</option>
                <option value="Payment Gateway">Payment Gateway API</option>
                <option value="Slack Message">Slack Channel Dispatcher</option>
              </select>
            </div>
          )}

          {/* Notification Node Config */}
          {nodeType === 'Notification' && (
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Recipient</label>
              <input
                type="text"
                value={data.recipient || ''}
                onChange={(e) => handleChange('recipient', e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                placeholder="Initiator / Email / Role"
              />
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
        <button
          onClick={() => onDuplicateNode(selectedNode)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-xs transition-colors"
        >
          <Copy className="w-3.5 h-3.5" /> Duplicate
        </button>
        <button
          onClick={() => onDeleteNode(selectedNode.id)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 font-semibold rounded-xl text-xs transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete
        </button>
      </div>
    </div>
  );
};
