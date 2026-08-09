import fs from 'fs';
import path from 'path';
import { Candidate } from '../types';
import { getAllDynamicCandidates } from './userService';

let cachedStaticCandidates: Candidate[] | null = null;

export function getStaticCandidates(): Candidate[] {
  if (cachedStaticCandidates) {
    return cachedStaticCandidates;
  }

  const possiblePaths = [
    path.resolve(process.cwd(), '../candidates.json'),
    path.resolve(process.cwd(), 'candidates.json'),
    path.resolve(process.cwd(), 'data/candidates.json'),
    path.resolve(process.cwd(), '../data/candidates.json'),
    'C:/Users/lokes/OneDrive/Pictures/Desktop/vicodathon/candidates.json'
  ];

  for (const filePath of possiblePaths) {
    if (fs.existsSync(filePath)) {
      try {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        cachedStaticCandidates = parsed.candidates || parsed;
        return cachedStaticCandidates!;
      } catch (err) {
        console.error(`Error loading candidates from ${filePath}:`, err);
      }
    }
  }

  return [];
}

export function getAllCandidates(): Candidate[] {
  const staticCands = getStaticCandidates();
  try {
    const dynamicCands = getAllDynamicCandidates();
    // Combine dynamic user candidates first, followed by static candidates
    const dynamicIds = new Set(dynamicCands.map((c) => c.member.id));
    const uniqueStatic = staticCands.filter((c) => !dynamicIds.has(c.member.id));
    return [...dynamicCands, ...uniqueStatic];
  } catch (err) {
    return staticCands;
  }
}

export function getCandidateById(id: string): Candidate | undefined {
  const candidates = getAllCandidates();
  return candidates.find(
    (c) =>
      c.member.id === id ||
      c.member.id.toLowerCase() === id.toLowerCase() ||
      c.member.name.toLowerCase() === id.toLowerCase()
  );
}

export function analyzeCandidateProfile(candidate: Candidate) {
  const missions = candidate.missions || [];
  const completedMissions = missions.filter((m) => m.passed);
  const skippedMissions = missions.filter((m) => m.skipped);
  const firstTryMissions = missions.filter((m) => m.passed && (m.attempts || 1) === 1);

  const strengthTopics: string[] = [];
  const weakTopics: string[] = [];
  const priorityTopics: string[] = [];

  for (const m of completedMissions) {
    if ((m.attempts || 1) === 1) {
      strengthTopics.push(m.title);
    } else if ((m.attempts || 1) >= 3) {
      weakTopics.push(m.title);
    }
  }

  for (const m of skippedMissions) {
    weakTopics.push(m.title + ' (Skipped)');
  }

  const keyAreas = [
    'Retrieval & Matching Engine',
    'Embeddings Explained',
    'Vector Databases Overview',
    'Prompt Engineering Fundamentals',
    'Multi-Agent Orchestration',
    'Model Context Protocol (MCP)',
    'Docker & Kubernetes Deployment',
    'Security, Privacy & Guardrails'
  ];

  keyAreas.forEach((topic) => {
    const foundMission = missions.find((m) => m.title.toLowerCase().includes(topic.toLowerCase()));
    if (foundMission) {
      priorityTopics.push(foundMission.title);
    }
  });

  missions.slice(0, 6).forEach((m) => {
    if (!priorityTopics.includes(m.title)) {
      priorityTopics.push(m.title);
    }
  });

  const totalPossibleMissions = 31;
  const completedCount = candidate.signals?.missionsCompleted ?? completedMissions.length;
  const firstTryCount = candidate.signals?.missionsFirstTry ?? firstTryMissions.length;

  const readinessScore = Math.min(
    98,
    Math.max(40, Math.round((completedCount / totalPossibleMissions) * 60 + (firstTryCount / (completedCount || 1)) * 38))
  );

  return {
    candidateId: candidate.member.id,
    name: candidate.member.name,
    jobRole: candidate.member.jobRole,
    experience: candidate.member.yearsExperience,
    education: candidate.member.education,
    status: candidate.member.status,
    completedCount,
    skippedCount: skippedMissions.length,
    readinessScore,
    strengthTopics: Array.from(new Set(strengthTopics)).slice(0, 5),
    weakTopics: Array.from(new Set(weakTopics)).slice(0, 5),
    priorityTopics: Array.from(new Set(priorityTopics)).slice(0, 6),
    signals: candidate.signals || { commitDays: completedCount, missionsCompleted: completedCount, missionsFirstTry: firstTryCount }
  };
}
