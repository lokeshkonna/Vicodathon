import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { startInterviewSessionApi } from '../services/api';
import { Candidate } from '../types';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Target
} from 'lucide-react';

interface InterviewSetupPageProps {
  activeCandidate: Candidate | null;
  onSessionStarted: (sessionId: string) => void;
}

export const InterviewSetupPage: React.FC<InterviewSetupPageProps> = ({
  activeCandidate,
  onSessionStarted
}) => {
  const navigate = useNavigate();
  const [isStarting, setIsStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const candidateName = activeCandidate?.name || activeCandidate?.member?.name || 'Sarah Johnson';
  const jobRole = activeCandidate?.jobRole || activeCandidate?.member?.jobRole || 'Senior Data Engineer';

  const topicsToEvaluate = [
    'Retrieval-Augmented Generation (RAG)',
    'Vector Databases & Indexing (Chroma / Pinecone)',
    'Prompt Engineering & Structured Outputs',
    'Agentic AI & Multi-Agent Systems',
    'Model Context Protocol (MCP)',
    'Production Deployment & Security Guardrails'
  ];

  const handleStartInterview = async () => {
    setIsStarting(true);
    setErrorMsg(null);

    const sessionId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    try {
      const res = await startInterviewSessionApi(sessionId, activeCandidate || {
        id: 'CAND-001',
        name: 'Sarah Johnson',
        member: { id: 'CAND-001', name: 'Sarah Johnson', jobRole: 'AI Engineer', yearsExperience: 3, education: 'BS Computer Science', status: 'COMPLETED' }
      });
      if (res && res.data) {
        onSessionStarted(sessionId);
        navigate('/interview');
      } else {
        onSessionStarted(sessionId);
        navigate('/interview');
      }
    } catch (err: any) {
      console.warn('Error launching interview session:', err);
      onSessionStarted(sessionId);
      navigate('/interview');
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-xs font-semibold text-brand-300">
          <Sparkles className="w-3.5 h-3.5 text-brand-400" />
          <span>Technical Assessment Launchpad</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Interview Setup & Rules</h1>
        <p className="text-sm text-slate-300 max-w-xl mx-auto">
          Review your candidate profile and technical domains before initiating your live AI evaluation session.
        </p>
      </div>

      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-8">
        
        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-brand-600 flex items-center justify-center text-white font-extrabold text-lg">
              {candidateName.charAt(0)}
            </div>
            <div>
              <div className="text-sm font-bold text-white">{candidateName}</div>
              <div className="text-xs text-slate-400">{jobRole}</div>
            </div>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Readiness: {activeCandidate?.readinessScore || 88}%
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase">Interview Type</div>
            <div className="text-sm font-bold text-white">AI Technical</div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase">Questions</div>
            <div className="text-sm font-bold text-white">8+ Adaptive</div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase">Difficulty</div>
            <div className="text-sm font-bold text-brand-400">Dynamic (L1-L5)</div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase">Est. Duration</div>
            <div className="text-sm font-bold text-slate-200">15 Minutes</div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Target className="w-4 h-4 text-brand-400" />
            Curriculum Topics Evaluated in Session
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {topicsToEvaluate.map((topic, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0" />
                <span>{topic}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Interview Rules & Guidance
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-brand-400 font-bold">1.</span>
              <span>Answer each question thoroughly with practical engineering trade-offs and architecture decisions.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-brand-400 font-bold">2.</span>
              <span>The AI interviewer generates follow-up questions dynamically based on your specific responses.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-brand-400 font-bold">3.</span>
              <span>Strong responses escalate technical difficulty to Level 4 (Troubleshooting) and Level 5 (System Trade-offs).</span>
            </li>
          </ul>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
            {errorMsg}
          </div>
        )}

        <button
          onClick={handleStartInterview}
          disabled={isStarting}
          className="w-full py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 shadow-xl shadow-brand-500/30 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {isStarting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Initializing Adaptive Session...</span>
            </>
          ) : (
            <>
              <PlayCircle className="w-5 h-5" />
              <span>Start AI Interview Session</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>

      </div>

    </div>
  );
};
