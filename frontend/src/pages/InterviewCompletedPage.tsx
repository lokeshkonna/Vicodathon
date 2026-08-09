import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { fetchInterviewSessionApi } from '../services/api';
import { Candidate, InterviewState } from '../types';
import { Award, CheckCircle2, ChevronRight, FileText, Sparkles, Trophy } from 'lucide-react';

interface InterviewCompletedPageProps {
  sessionId: string;
  activeCandidate: Candidate | null;
}

export const InterviewCompletedPage: React.FC<InterviewCompletedPageProps> = ({
  sessionId,
  activeCandidate
}) => {
  const [sessionState, setSessionState] = useState<InterviewState | null>(null);

  const candidateName = activeCandidate?.name || activeCandidate?.member?.name || 'Dynamic Candidate';

  useEffect(() => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });

    if (sessionId) {
      fetchInterviewSessionApi(sessionId).then((state) => {
        if (state) setSessionState(state);
      });
    }
  }, [sessionId]);

  const questionsCount = sessionState?.history?.length || 8;
  const topicsCount = sessionState?.coveredTopics?.length || 4;
  const overallScore = sessionState?.feedback?.overallScore || activeCandidate?.readinessScore || 85;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-8">
      
      <div className="relative inline-block">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-brand-600 via-indigo-500 to-emerald-400 p-0.5 shadow-2xl shadow-brand-500/30 mx-auto">
          <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
            <Trophy className="w-10 h-10 text-amber-400 animate-bounce-slow" />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          Evaluation Session Complete
        </span>
        <h1 className="text-4xl font-extrabold text-white">Interview Completed!</h1>
        <p className="text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
          Great job, <span className="text-brand-300 font-bold">{candidateName}</span>! You've completed your adaptive technical evaluation session.
        </p>
      </div>

      {/* SUMMARY STATS GRID */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
        
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[11px] font-semibold text-slate-400 uppercase">Questions Evaluated</div>
          <div className="text-2xl font-extrabold text-white">{questionsCount}</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[11px] font-semibold text-slate-400 uppercase">Curriculum Domains</div>
          <div className="text-2xl font-extrabold text-brand-400">{topicsCount} Topics</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[11px] font-semibold text-slate-400 uppercase">Overall Assessment</div>
          <div className="text-2xl font-extrabold text-emerald-400">{overallScore}/100</div>
        </div>

      </div>

      {/* CTA */}
      <div>
        <Link
          to="/interview/report"
          className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-xl shadow-brand-500/30 hover:scale-105 transition-all"
        >
          <FileText className="w-5 h-5" />
          <span>View Detailed Technical Report</span>
          <ChevronRight className="w-5 h-5" />
        </Link>
      </div>

    </div>
  );
};
