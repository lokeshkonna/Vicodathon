import React from 'react';
import { Cpu, ShieldCheck, Sparkles, Terminal } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 py-10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-brand-500" />
              <span className="text-base font-bold text-white">AI Interviewer</span>
            </div>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Your learning journey. Your technical interview. Powered by AI. Personalized adaptive technical evaluations for 31-day AI Cohort engineers.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500 pt-2">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> API Spec Compliant</span>
              <span className="flex items-center gap-1.5"><Terminal className="w-3.5 h-3.5 text-brand-400" /> Adaptive Gemini Engine</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Core Modules Evaluated</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li className="hover:text-white transition-colors">Retrieval-Augmented Generation (RAG)</li>
              <li className="hover:text-white transition-colors">Vector Databases (Chroma / Pinecone)</li>
              <li className="hover:text-white transition-colors">Prompt Engineering & Structured Output</li>
              <li className="hover:text-white transition-colors">Model Context Protocol (MCP)</li>
              <li className="hover:text-white transition-colors">Agentic AI Orchestration</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Hackathon Resources</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li className="flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-brand-400" /> 31-Day Cohort Curriculum</li>
              <li className="flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-brand-400" /> Candidate Missions & Signals</li>
              <li className="flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-brand-400" /> Technical Specification API</li>
            </ul>
          </div>

        </div>

        <div className="border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 AI Interviewer Agent. Built for AI Cohort 31 Hackathon.</p>
          <div className="flex items-center gap-4 mt-2 sm:mt-0">
            <span>Adaptive AI Engine</span>
            <span>·</span>
            <span>Mobile-First (390px Responsive)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
