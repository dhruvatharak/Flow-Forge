import React from 'react';
import { Link } from 'react-router-dom';
import {
  Workflow,
  Sparkles,
  Zap,
  ShieldCheck,
  BarChart3,
  GitBranch,
  ArrowRight,
  CheckCircle2,
  Lock,
  Layers,
  Bot,
  Flame,
} from 'lucide-react';
import { Navbar } from '../components/common/Navbar';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-brand-500 selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.25),rgba(255,255,255,0))]"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-950/80 border border-brand-800/60 text-brand-300 text-xs font-semibold mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span>Next-Gen Enterprise Workflow Orchestration Engine</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-5xl mx-auto leading-tight">
            Build, Automate & Optimize Workflows with <span className="bg-gradient-to-r from-brand-400 via-indigo-300 to-violet-400 bg-clip-text text-transparent">Zero Code</span>
          </h1>

          <p className="mt-6 text-lg md:text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-normal">
            FlowForge empowers modern enterprise teams to visually model complex processes, auto-detect bottlenecks, enforce role sign-offs, and run AI-generated automation with instant execution speed.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold rounded-2xl shadow-xl shadow-brand-600/25 transition-all text-base hover:scale-105"
            >
              Get Started Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="flex items-center gap-2 px-7 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 font-semibold rounded-2xl transition-all text-base"
            >
              Explore Live Demo
            </Link>
          </div>

          {/* Canvas Demo Mockup Card */}
          <div className="mt-16 relative max-w-5xl mx-auto rounded-3xl p-3 bg-gradient-to-b from-slate-800/80 to-slate-900/90 border border-slate-700/60 shadow-2xl shadow-brand-900/20 backdrop-blur-xl">
            <div className="bg-slate-950 rounded-2xl p-6 border border-slate-800 overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <span className="ml-3 text-xs font-mono text-slate-400">FlowForge Visual Canvas — Student Scholarship Approval</span>
                </div>
                <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                  Execution Status: Active
                </span>
              </div>

              {/* Diagram Flow Nodes Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-left">
                <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/30">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold mb-1">
                    <Zap className="w-4 h-4" /> Trigger
                  </div>
                  <div className="text-sm font-semibold text-white">Application Submitted</div>
                  <div className="text-[11px] text-slate-400 mt-1">Form Payload Ingestion</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-brand-500/30">
                  <div className="flex items-center gap-2 text-brand-400 text-xs font-bold mb-1">
                    <GitBranch className="w-4 h-4" /> Condition
                  </div>
                  <div className="text-sm font-semibold text-white">GPA &gt; 3.5 & Eligible?</div>
                  <div className="text-[11px] text-emerald-400 mt-1">True → Route to HOD</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-purple-500/30">
                  <div className="flex items-center gap-2 text-purple-400 text-xs font-bold mb-1">
                    <ShieldCheck className="w-4 h-4" /> Approval
                  </div>
                  <div className="text-sm font-semibold text-white">HOD & Finance Approval</div>
                  <div className="text-[11px] text-slate-400 mt-1">SLA: 24h (Escalation Active)</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/30">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1">
                    <CheckCircle2 className="w-4 h-4" /> Action
                  </div>
                  <div className="text-sm font-semibold text-white">Disburse Grant Funds</div>
                  <div className="text-[11px] text-slate-400 mt-1">Payment API Dispatch</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Engineered for High-Scale Enterprise Automation
          </h2>
          <p className="mt-4 text-slate-400 text-base">
            Everything your organization needs to visually design, validate, execute, and monitor end-to-end operational workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-brand-500/50 transition-all group">
            <div className="p-3.5 bg-brand-950 text-brand-400 rounded-2xl w-fit mb-6 border border-brand-800">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Visual Node Canvas Builder</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Drag and drop 8 specialized node types including Triggers, Forms, Conditions, Approvals, System Actions, and Notifications with live edge wiring.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-brand-500/50 transition-all group">
            <div className="p-3.5 bg-violet-950 text-violet-400 rounded-2xl w-fit mb-6 border border-violet-800">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">AI Workflow Prompt Generator</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Describe your desired operational flow in natural language. FlowForge automatically creates connected nodes, handles, and properties instantly.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-brand-500/50 transition-all group">
            <div className="p-3.5 bg-amber-950 text-amber-400 rounded-2xl w-fit mb-6 border border-amber-800">
              <Flame className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Automated Bottleneck Detection</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Analyze historic step latency to pinpoint delayed approval steps and queue backlogs before they impact business SLAs.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-brand-500/50 transition-all group">
            <div className="p-3.5 bg-emerald-950 text-emerald-400 rounded-2xl w-fit mb-6 border border-emerald-800">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Smart Escalations & Role Sign-offs</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Configure multi-role approvals with automated SLA expiration timers that automatically escalate overdue tasks to backup executives.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-brand-500/50 transition-all group">
            <div className="p-3.5 bg-blue-950 text-blue-400 rounded-2xl w-fit mb-6 border border-blue-800">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Real-Time Interactive Analytics</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Monitor active executions, completion rates, rejection counts, and processing performance with interactive charts.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-brand-500/50 transition-all group">
            <div className="p-3.5 bg-rose-950 text-rose-400 rounded-2xl w-fit mb-6 border border-rose-800">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Immutable Security Audit Logs</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Every workflow creation, task approval, escalation, and login event is automatically recorded in searchable audit trails.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-900 text-center text-xs text-slate-500 mt-auto">
        FlowForge Low-Code Platform • Production Ready SaaS Presentation
      </footer>
    </div>
  );
};
