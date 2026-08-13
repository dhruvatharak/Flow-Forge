import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { useToast } from '../context/ToastContext';
import { Sparkles, ArrowRight, Bot, Layers, CheckCircle2, Zap } from 'lucide-react';

const SAMPLE_PROMPTS = [
  "Create a student scholarship approval workflow where the department verifies the application, the HOD approves it, and finance processes the approved application.",
  "Employee Onboarding workflow with HR background check, IT hardware setup, and Manager setup approval.",
  "IT Equipment Purchase Request with cost condition check > $1000, Director approval, and ERP purchase order dispatch.",
  "Customer Refund request with support lead approval and payment gateway disbursement.",
];

export const AiGeneratorPage = () => {
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState(null);

  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleGenerate = async (textToUse) => {
    const targetPrompt = textToUse || prompt;
    if (!targetPrompt.trim()) {
      addToast('Please enter a workflow description.', 'warning');
      return;
    }

    setGenerating(true);
    try {
      const res = await api.post('/ai/generate', { prompt: targetPrompt });
      setGeneratedResult(res.data);
      addToast('AI Workflow generated successfully!', 'success');
    } catch (err) {
      addToast('AI Generation failed', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleOpenInBuilder = async () => {
    if (!generatedResult) return;
    try {
      const res = await api.post('/workflows', {
        name: generatedResult.name,
        description: generatedResult.description,
        category: generatedResult.category,
        nodes: generatedResult.nodes,
        edges: generatedResult.edges,
      });
      addToast('Workflow saved! Opening in Visual Builder...', 'success');
      navigate(`/builder?id=${res.data._id}`);
    } catch (err) {
      addToast('Failed to load into builder', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 max-w-5xl mx-auto w-full space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-tr from-brand-600 to-violet-600 text-white shadow-lg">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                AI Workflow Architect & Generator
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Describe your operational business logic in plain text. FlowForge AI auto-constructs nodes and edges.
              </p>
            </div>
          </div>

          {/* Prompt Box */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Describe your process in natural language:
              </label>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="e.g., Create a student scholarship approval workflow where the department verifies the application, the HOD approves it, and finance processes the approved application..."
              />
            </div>

            {/* Sample Chips */}
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Or pick a pre-built prompt template:
              </span>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PROMPTS.map((sp, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setPrompt(sp);
                      handleGenerate(sp);
                    }}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-950/60 border border-slate-200 dark:border-slate-700 hover:border-brand-500 text-slate-700 dark:text-slate-300 rounded-xl text-xs text-left transition-all"
                  >
                    • {sp.substring(0, 45)}...
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleGenerate()}
              disabled={generating}
              className="w-full py-3.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-sm shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2"
            >
              {generating ? 'Synthesizing Node Graph...' : 'Generate Visual Workflow Graph'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Generated Result Card */}
          {generatedResult && (
            <div className="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-2xl space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-brand-400">Generated Blueprint</div>
                  <h3 className="text-xl font-extrabold mt-0.5">{generatedResult.name}</h3>
                </div>
                <button
                  onClick={handleOpenInBuilder}
                  className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shadow-lg transition-all"
                >
                  <Layers className="w-4 h-4" /> Open in Visual Canvas Builder
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                {generatedResult.nodes?.map((node) => (
                  <div key={node.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="font-semibold text-brand-300 text-[10px] uppercase">{node.type} Node</div>
                    <div className="font-bold text-white mt-1">{node.data?.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
