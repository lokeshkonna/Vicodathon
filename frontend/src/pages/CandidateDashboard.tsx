import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  GraduationCap,
  PlayCircle,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { Candidate } from '../types';

interface CandidateDashboardProps {
  activeCandidate: Candidate | null;
  allCandidates: Candidate[];
  onSelectCandidate: (c: Candidate) => void;
}

export const CandidateDashboard: React.FC<CandidateDashboardProps> = ({
  activeCandidate,
  allCandidates,
  onSelectCandidate
}) => {
  const candidateName = activeCandidate?.name || activeCandidate?.member?.name || 'Sarah Johnson';
  const jobRole = activeCandidate?.jobRole || activeCandidate?.member?.jobRole || 'Senior Data Engineer';
  const experience = activeCandidate?.experience ?? activeCandidate?.member?.yearsExperience ?? 9;
  const education = activeCandidate?.education || activeCandidate?.member?.education || 'MS Computer Science';
  const readiness = activeCandidate?.readinessScore ?? 88;
  const completedDays = activeCandidate?.completedCount ?? 23;
  const totalDays = 31;

  const strengthTopics = activeCandidate?.strengthTopics || ['Retrieval-Augmented Generation (RAG)', 'Vector Databases', 'Prompt Engineering'];
  const weakTopics = activeCandidate?.weakTopics || ['Model Context Protocol (MCP)', 'Production AI & Observability', 'Agent Memory Systems'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-purple-600 flex items-center justify-center font-extrabold text-white text-xl shadow-lg shadow-brand-500/20 shrink-0">
            {candidateName.charAt(0)}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{candidateName}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Cohort Member
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><Code2 className="w-3.5 h-3.5 text-brand-400" /> {jobRole}</span>
              <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-brand-400" /> {experience} Years Exp</span>
              <span className="flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5 text-brand-400" /> {education}</span>
            </div>
          </div>
        </div>

        {/* Candidate Switcher Dropdown */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 hidden sm:inline">Profile:</span>
            <select
              value={activeCandidate?.id || activeCandidate?.member?.id}
              onChange={(e) => {
                const found = allCandidates.find((c) => (c.id || c.member?.id) === e.target.value);
                if (found) onSelectCandidate(found);
              }}
              className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-medium rounded-xl px-3 py-2 focus:outline-none focus:border-brand-500"
            >
              {allCandidates.map((c) => (
                <option key={c.id || c.member?.id} value={c.id || c.member?.id}>
                  {c.name || c.member?.name} ({c.jobRole || c.member?.jobRole})
                </option>
              ))}
            </select>
          </div>

          <Link
            to="/interview/setup"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-lg shadow-brand-500/25 transition-all"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Start Interview</span>
          </Link>
        </div>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Cohort Progress */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Cohort Progress</span>
            <BookOpen className="w-4 h-4 text-brand-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{completedDays}</span>
            <span className="text-xs font-semibold text-slate-400">/ {totalDays} Days</span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-brand-500 to-indigo-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.round((completedDays / totalDays) * 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            {Math.round((completedDays / totalDays) * 100)}% of cohort missions completed
          </p>
        </div>

        {/* Interview Readiness */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Interview Readiness</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-400">{readiness}%</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              High
            </span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${readiness}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">Based on mission scores & attempts</p>
        </div>

        {/* Strong Topics Count */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Demonstrated Strengths</span>
            <Award className="w-4 h-4 text-brand-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{strengthTopics.length}</div>
          <p className="text-[11px] text-slate-400">First-try mission passes in core topics</p>
        </div>

        {/* Needs Practice */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Needs Attention</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400">{weakTopics.length}</div>
          <p className="text-[11px] text-slate-400">Skipped or multiple attempt missions</p>
        </div>

      </div>

      {/* STRENGTHS & WEAKNESSES COLUMNS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Strong Areas Card */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-base border-b border-slate-800 pb-3">
            <CheckCircle2 className="w-5 h-5" />
            <span>Learning Strengths & Mastery</span>
          </div>

          <div className="space-y-3">
            {strengthTopics.map((topic, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">{topic}</span>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Mastered
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Topics Needing Attention */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-base border-b border-slate-800 pb-3">
            <ShieldAlert className="w-5 h-5" />
            <span>Topics Needing Practice</span>
          </div>

          <div className="space-y-3">
            {weakTopics.map((topic, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">{topic}</span>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Review Recommended
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* QUICK LAUNCH BANNER */}
      <div className="glass-panel p-8 rounded-3xl border border-brand-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-gradient-to-r from-brand-950/40 via-slate-950 to-indigo-950/40">
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-400" />
            Ready for your technical evaluation, {candidateName}?
          </h3>
          <p className="text-xs text-slate-300">
            The AI Interviewer will evaluate your RAG, Vector DB, Agent, and MCP knowledge across 8+ dynamic questions.
          </p>
        </div>

        <Link
          to="/interview/setup"
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-xl shadow-brand-500/30 shrink-0"
        >
          <span>Start Technical Interview</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

    </div>
  );
};
