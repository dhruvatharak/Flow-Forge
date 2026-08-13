import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  Zap,
  FileText,
  CheckSquare,
  ShieldCheck,
  GitBranch,
  Terminal,
  Bell,
  Flag,
} from 'lucide-react';

const BaseNode = ({ icon: Icon, title, subtitle, color, handles = { input: true, output: true }, isSelected }) => {
  return (
    <div
      className={`px-4 py-3 min-w-[200px] rounded-xl border bg-white dark:bg-slate-900 shadow-sm transition-all ${
        isSelected ? 'ring-2 ring-brand-500 border-brand-500 shadow-md' : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {handles.input && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-3 !h-3 !bg-slate-400 dark:!bg-slate-600 border-2 border-white dark:border-slate-900"
        />
      )}
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg text-white shadow-sm shrink-0 ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="overflow-hidden">
          <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">{title}</div>
          {subtitle && <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate mt-0.5">{subtitle}</div>}
        </div>
      </div>
      {handles.output && (
        <Handle
          type="source"
          position={Position.Right}
          className="!w-3 !h-3 !bg-brand-500 border-2 border-white dark:border-slate-900"
        />
      )}
    </div>
  );
};

export const TriggerNode = memo(({ data, selected }) => (
  <BaseNode
    icon={Zap}
    title={data.label || 'Trigger'}
    subtitle={data.eventType || 'Start Event'}
    color="bg-gradient-to-tr from-amber-500 to-orange-500"
    handles={{ input: false, output: true }}
    isSelected={selected}
  />
));

export const FormNode = memo(({ data, selected }) => (
  <BaseNode
    icon={FileText}
    title={data.label || 'Form Input'}
    subtitle={data.fields ? `${data.fields.length} Fields` : 'Input Form'}
    color="bg-gradient-to-tr from-blue-500 to-cyan-500"
    isSelected={selected}
  />
));

export const TaskNode = memo(({ data, selected }) => (
  <BaseNode
    icon={CheckSquare}
    title={data.label || 'User Task'}
    subtitle={data.role ? `Role: ${data.role}` : 'General Task'}
    color="bg-gradient-to-tr from-indigo-500 to-blue-600"
    isSelected={selected}
  />
));

export const ApprovalNode = memo(({ data, selected }) => (
  <BaseNode
    icon={ShieldCheck}
    title={data.label || 'Approval'}
    subtitle={data.role ? `Role: ${data.role}` : 'Manager Approval'}
    color="bg-gradient-to-tr from-purple-600 to-violet-600"
    isSelected={selected}
  />
));

export const ConditionNode = memo(({ data, selected }) => (
  <div
    className={`px-4 py-3 min-w-[210px] rounded-xl border bg-white dark:bg-slate-900 shadow-sm transition-all ${
      selected ? 'ring-2 ring-brand-500 border-brand-500 shadow-md' : 'border-slate-200 dark:border-slate-800'
    }`}
  >
    <Handle
      type="target"
      position={Position.Left}
      className="!w-3 !h-3 !bg-slate-400 dark:!bg-slate-600 border-2 border-white dark:border-slate-900"
    />
    <div className="flex items-center gap-3">
      <div className="p-2 rounded-lg text-white bg-gradient-to-tr from-amber-500 to-yellow-500 shadow-sm shrink-0">
        <GitBranch className="w-4 h-4" />
      </div>
      <div className="overflow-hidden">
        <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">{data.label || 'Condition'}</div>
        <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
          {data.conditionField ? `${data.conditionField} ${data.conditionOperator || '>'} ${data.conditionValue || 0}` : 'True / False Branch'}
        </div>
      </div>
    </div>
    {/* True Output Handle */}
    <Handle
      type="source"
      id="true"
      position={Position.Right}
      style={{ top: '35%' }}
      className="!w-3 !h-3 !bg-emerald-500 border-2 border-white dark:border-slate-900"
    />
    <span className="absolute right-3.5 top-2.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">True</span>

    {/* False Output Handle */}
    <Handle
      type="source"
      id="false"
      position={Position.Right}
      style={{ top: '65%' }}
      className="!w-3 !h-3 !bg-rose-500 border-2 border-white dark:border-slate-900"
    />
    <span className="absolute right-3.5 bottom-2.5 text-[9px] font-bold text-rose-600 dark:text-rose-400 uppercase">False</span>
  </div>
));

export const ActionNode = memo(({ data, selected }) => (
  <BaseNode
    icon={Terminal}
    title={data.label || 'System Action'}
    subtitle={data.actionType || 'Webhook / API'}
    color="bg-gradient-to-tr from-emerald-500 to-teal-600"
    isSelected={selected}
  />
));

export const NotificationNode = memo(({ data, selected }) => (
  <BaseNode
    icon={Bell}
    title={data.label || 'Send Notification'}
    subtitle={data.recipient || 'Email / Push'}
    color="bg-gradient-to-tr from-pink-500 to-rose-500"
    isSelected={selected}
  />
));

export const EndNode = memo(({ data, selected }) => (
  <BaseNode
    icon={Flag}
    title={data.label || 'End Event'}
    subtitle="Terminates Flow"
    color="bg-gradient-to-tr from-slate-600 to-slate-800"
    handles={{ input: true, output: false }}
    isSelected={selected}
  />
));

export const nodeTypes = {
  Trigger: TriggerNode,
  Form: FormNode,
  Task: TaskNode,
  Approval: ApprovalNode,
  Condition: ConditionNode,
  Action: ActionNode,
  Notification: NotificationNode,
  End: EndNode,
};
