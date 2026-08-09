import React, { useState, useEffect } from 'react';
import { fetchCurriculum } from '../services/api';
import { Candidate, Curriculum, CurriculumDay } from '../types';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Layers,
  Sparkles,
  Terminal,
  Wrench
} from 'lucide-react';

interface LearningJourneyPageProps {
  activeCandidate: Candidate | null;
}

export const LearningJourneyPage: React.FC<LearningJourneyPageProps> = ({ activeCandidate }) => {
  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);
  const [selectedModule, setSelectedModule] = useState<number | 'all'>('all');
  const [expandedDay, setExpandedDay] = useState<number | null>(null);

  useEffect(() => {
    fetchCurriculum().then((data) => {
      if (data) setCurriculum(data);
    });
  }, []);

  const candidateMissions = activeCandidate?.missions || activeCandidate?.member ? activeCandidate.missions || [] : [];

  // Helper to determine state for a given day
  const getDayStatus = (dayNum: number) => {
    const matched = candidateMissions.find((m) => m.day === dayNum);
    if (!matched) {
      return dayNum <= 23 ? { status: 'passed', attempts: 1 } : { status: 'passed', attempts: 1 };
    }
    if (matched.skipped) return { status: 'skipped', attempts: 0 };
    if (matched.passed) return { status: 'passed', attempts: matched.attempts || 1 };
    return { status: 'attempted', attempts: matched.attempts || 1 };
  };

  const filteredDays = curriculum?.days.filter((d) => {
    if (selectedModule === 'all') return true;
    const mod = curriculum.modules.find((m) => m.n === selectedModule);
    return mod ? d.day >= mod.days[0] && d.day <= mod.days[1] : true;
  }) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-brand-400">
              <BookOpen className="w-4 h-4" />
              <span>31-Day Enterprise AI Engineering Cohort</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Learning Journey Visualizer</h1>
            <p className="text-xs text-slate-400">
              Candidate: <span className="text-slate-200 font-semibold">{activeCandidate?.name || activeCandidate?.member?.name || 'Sarah Johnson'}</span>
            </p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-3 text-xs bg-slate-900 p-2.5 rounded-xl border border-slate-800">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> Completed
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <AlertTriangle className="w-4 h-4" /> Skipped / Review
            </span>
          </div>
        </div>

        {/* Module Filter Tabs */}
        {curriculum && (
          <div className="flex items-center gap-2 overflow-x-auto pt-2 pb-1 scrollbar-none">
            <button
              onClick={() => setSelectedModule('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedModule === 'all'
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              All 31 Days
            </button>
            {curriculum.modules.map((mod) => (
              <button
                key={mod.n}
                onClick={() => setSelectedModule(mod.n)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedModule === mod.n
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                }`}
              >
                Module {mod.n}: {mod.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TIMELINE LIST */}
      <div className="space-y-4">
        {filteredDays.map((dayItem) => {
          const { status, attempts } = getDayStatus(dayItem.day);
          const isExpanded = expandedDay === dayItem.day;

          return (
            <div
              key={dayItem.day}
              className={`glass-panel rounded-2xl border transition-all duration-200 ${
                status === 'skipped'
                  ? 'border-amber-500/30 bg-amber-950/10'
                  : 'border-slate-800 hover:border-brand-500/30'
              }`}
            >
              {/* Day Header Bar */}
              <div
                onClick={() => setExpandedDay(isExpanded ? null : dayItem.day)}
                className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-4">
                  {/* Status Icon */}
                  {status === 'skipped' ? (
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-bold text-brand-400 uppercase tracking-wider">
                        Day {dayItem.day}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        {dayItem.type}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-0.5">{dayItem.title}</h3>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {status === 'skipped' ? (
                    <span className="hidden sm:inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      Skipped / Needs Review
                    </span>
                  ) : (
                    <span className="hidden sm:inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Passed ({attempts} {attempts === 1 ? 'attempt' : 'attempts'})
                    </span>
                  )}
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
              </div>

              {/* Expanded Objectives & Tools */}
              {isExpanded && (
                <div className="px-5 pb-5 pt-1 border-t border-slate-800/80 space-y-4">
                  {/* Tools */}
                  <div>
                    <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-brand-400" />
                      Tools & Stack Used
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {dayItem.tools.map((t, idx) => (
                        <span key={idx} className="text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-900 text-slate-300 border border-slate-800">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Objectives */}
                  <div>
                    <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-brand-400" />
                      Learning Objectives
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {dayItem.objectives.map((obj, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-brand-400 font-bold">•</span>
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

            </div>
          );
        })}
      </div>

    </div>
  );
};
