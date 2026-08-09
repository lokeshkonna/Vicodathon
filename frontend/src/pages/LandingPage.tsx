import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Cpu,
  Layers,
  MapPin,
  MessageSquareCode,
  ShieldCheck,
  Sparkles,
  Target,
  Zap
} from 'lucide-react';
import { Candidate } from '../types';

interface LandingPageProps {
  activeCandidate: Candidate | null;
  allCandidates: Candidate[];
  onSelectCandidate: (c: Candidate) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  activeCandidate,
  allCandidates,
  onSelectCandidate
}) => {
  const currentCandidateName = activeCandidate?.name || activeCandidate?.member?.name || 'Alex Johnson';

  return (
    <div className="space-y-20 pb-16">
      
      {/* HERO SECTION */}
      <section className="relative pt-12 lg:pt-20 overflow-hidden">
        {/* Glow backdrop shapes */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-brand-600/30 via-indigo-500/20 to-purple-600/20 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-brand-500/30 text-xs font-semibold text-brand-300 shadow-xl backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-brand-400 animate-pulse" />
            <span>AI Cohort 31-Day Learning Journey Evaluation Engine</span>
          </div>

          {/* Headline & Subheading */}
          <div className="max-w-4xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] text-white">
              Turn Your AI Learning Journey Into{' '}
              <span className="bg-gradient-to-r from-brand-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                Interview Confidence.
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
              An adaptive AI technical interviewer that understands what you completed across all 31 days and challenges you like an experienced lead AI engineer.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              to="/interview/setup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 shadow-xl shadow-brand-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <span>Start AI Interview</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              to="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl text-base font-semibold text-slate-200 glass-panel glass-panel-hover border border-slate-800 hover:border-slate-700"
            >
              <Brain className="w-5 h-5 text-brand-400" />
              <span>View Candidate Dashboard</span>
            </Link>
          </div>

          {/* Interactive Demo Candidate Quick Switcher */}
          <div className="pt-8 max-w-2xl mx-auto">
            <div className="glass-panel p-4 rounded-2xl border border-slate-800/90 text-left space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Quick Demo Candidate Launcher (Instant Test)
                </span>
                <span className="text-brand-400">Active: {currentCandidateName}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {allCandidates.slice(0, 3).map((c) => {
                  const cName = c.name || c.member?.name || 'Candidate';
                  const cRole = c.jobRole || c.member?.jobRole || 'Engineer';
                  const isSel = (c.id || c.member?.id) === (activeCandidate?.id || activeCandidate?.member?.id);
                  return (
                    <button
                      key={c.id || c.member?.id}
                      onClick={() => onSelectCandidate(c)}
                      className={`p-3 rounded-xl text-left border transition-all ${
                        isSel
                          ? 'bg-brand-500/20 border-brand-500/50 text-white shadow-md shadow-brand-500/10'
                          : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <div className="font-semibold text-sm truncate">{cName}</div>
                      <div className="text-[11px] text-slate-400 truncate">{cRole}</div>
                      <div className="mt-1 text-[10px] font-mono text-emerald-400">
                        {c.completedCount || 23}/31 Days Done
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-xs font-bold text-brand-400 uppercase tracking-widest">Architectural Workflow</h2>
          <p className="text-3xl font-extrabold text-white">How the AI Interviewer Evaluates You</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          
          <div className="glass-panel p-6 rounded-2xl space-y-3 relative group hover:border-brand-500/40 transition-all">
            <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-400 font-bold text-sm">
              01
            </div>
            <h3 className="text-lg font-bold text-white">Learning Analysis</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Analyzes your completed missions, first-try attempts, and skipped topics from the 31-day AI Cohort.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 relative group hover:border-brand-500/40 transition-all">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-sm">
              02
            </div>
            <h3 className="text-lg font-bold text-white">Adaptive Questioning</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Poses targeted questions covering RAG, Vector DBs, MCP, Agents, and Deployment (8+ questions, 4+ topics).
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 relative group hover:border-brand-500/40 transition-all">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold text-sm">
              03
            </div>
            <h3 className="text-lg font-bold text-white">Dynamic Follow-ups</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Evaluates accuracy, depth, and reasoning in real time to escalate difficulty or ask clarifying follow-ups.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3 relative group hover:border-brand-500/40 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-sm">
              04
            </div>
            <h3 className="text-lg font-bold text-white">Detailed Report</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generates sub-score breakdowns, strengths, knowledge gaps, and personalized curriculum recommendations.
            </p>
          </div>

        </div>
      </section>

      {/* TECHNICAL TOPICS COVERED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-slate-800 space-y-8 bg-gradient-to-b from-slate-900/80 to-slate-950/90">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-white">Evaluated Technical Curriculum Domains</h3>
              <p className="text-sm text-slate-400">Grounded directly in your 31-day enterprise AI engineering cohort.</p>
            </div>
            <Link
              to="/learning-journey"
              className="inline-flex items-center gap-2 text-xs font-semibold text-brand-400 hover:text-brand-300"
            >
              <span>Explore 31-Day Timeline</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Retrieval-Augmented Generation', desc: 'Ingestion pipelines, chunking strategies, hybrid BM25 + vector search, reranking', icon: Layers },
              { title: 'Vector Databases & Indexing', desc: 'ChromaDB, Pinecone, HNSW indexes, cosine similarity, vector embeddings', icon: Cpu },
              { title: 'Prompt Engineering & Fine-Tuning', desc: 'Few-Shot, Chain-of-Thought, JSON schemas, LoRA/QLoRA trade-offs', icon: MessageSquareCode },
              { title: 'Agentic AI & Multi-Agent Systems', desc: 'LangChain agents, sub-task graph orchestration, memory state management', icon: Brain },
              { title: 'Model Context Protocol (MCP)', desc: 'Standardized tool definitions, JSON-RPC protocols, resource servers', icon: Target },
              { title: 'Production Deployment & Guardrails', desc: 'Docker containerization, FastAPI, Kubernetes, security & prompt injection', icon: ShieldCheck }
            ].map((t, i) => {
              const Icon = t.icon;
              return (
                <div key={i} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-brand-500/30 transition-all space-y-2">
                  <div className="w-9 h-9 rounded-lg bg-brand-500/10 flex items-center justify-center text-brand-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-200">{t.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{t.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI INTERVIEWER PERSONA EXPLANATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Real Experienced Technical Persona</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
              Not a scripted quiz. Not a generic chatbot tutor.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Most interview preparation tools use static flashcards or generic chatbot loops. The AI Interviewer behaves like a lead AI engineer: it listens to your architecture decisions, probes missing concepts, tests your understanding of trade-offs, and adapts difficulty on the fly.
            </p>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-400" />
                <span>Single focused question at a time (no overwhelming walls of text)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-400" />
                <span>Progressive difficulty scaling from Level 1 (Conceptual) to Level 5 (System Trade-offs)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-400" />
                <span>Maintains complete conversation state across 8+ technical turns</span>
              </li>
            </ul>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center font-bold text-white text-xs">
                  AI
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Lead AI Engineer Interviewer</div>
                  <div className="text-[10px] text-slate-400">Evaluating RAG Architecture</div>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20">
                Level 4: Troubleshooting
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-900 text-slate-200 border border-slate-800 leading-relaxed">
                "Good explanation of vector retrieval. Now suppose your vector database returns documents with high semantic similarity, but they don't actually answer the user's healthcare query. How would you diagnose and fix this recall issue?"
              </div>

              <div className="p-3.5 rounded-xl bg-brand-950/40 text-brand-200 border border-brand-500/30 ml-4 leading-relaxed font-mono-code text-[11px]">
                "Candidate: I would introduce BM25 hybrid search to catch exact keyword matches, and add a Cohere Cross-Encoder reranker to filter out irrelevant chunks before passing them to the LLM."
              </div>

              <div className="p-3 rounded-lg bg-emerald-950/30 text-emerald-300 border border-emerald-500/20 text-[11px] flex items-center justify-between">
                <span>Evaluation: Score 92/100 (High Reasoning & Depth)</span>
                <span className="font-semibold">+1 Difficulty Escalate</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel p-10 rounded-3xl border border-brand-500/30 text-center space-y-6 bg-gradient-to-r from-brand-950/50 via-slate-950 to-purple-950/50 relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Ready to Test Your AI Engineering Expertise?
            </h2>
            <p className="text-sm text-slate-300">
              Start your personalized interview session now and receive a comprehensive technical report.
            </p>
          </div>

          <Link
            to="/interview/setup"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-xl shadow-brand-500/30 hover:scale-105 transition-all"
          >
            <Sparkles className="w-5 h-5" />
            <span>Launch AI Technical Interview</span>
          </Link>
        </div>
      </section>

    </div>
  );
};
