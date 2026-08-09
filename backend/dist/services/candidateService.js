"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStaticCandidates = getStaticCandidates;
exports.getAllCandidates = getAllCandidates;
exports.getCandidateById = getCandidateById;
exports.analyzeCandidateProfile = analyzeCandidateProfile;
exports.getDashboardDataForCandidate = getDashboardDataForCandidate;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const userService_1 = require("./userService");
let cachedStaticCandidates = null;
function getStaticCandidates() {
    if (cachedStaticCandidates) {
        return cachedStaticCandidates;
    }
    const possiblePaths = [
        path_1.default.resolve(process.cwd(), '../candidates.json'),
        path_1.default.resolve(process.cwd(), 'candidates.json'),
        path_1.default.resolve(process.cwd(), 'data/candidates.json'),
        path_1.default.resolve(process.cwd(), '../data/candidates.json'),
        'C:/Users/lokes/OneDrive/Pictures/Desktop/vicodathon/candidates.json'
    ];
    for (const filePath of possiblePaths) {
        if (fs_1.default.existsSync(filePath)) {
            try {
                const raw = fs_1.default.readFileSync(filePath, 'utf-8');
                const parsed = JSON.parse(raw);
                cachedStaticCandidates = parsed.candidates || parsed;
                return cachedStaticCandidates;
            }
            catch (err) {
                console.error(`Error loading candidates from ${filePath}:`, err);
            }
        }
    }
    return [];
}
function getAllCandidates() {
    const staticCands = getStaticCandidates();
    try {
        const dynamicCands = (0, userService_1.getAllDynamicCandidates)();
        const dynamicIds = new Set(dynamicCands.map((c) => c.member.id));
        const uniqueStatic = staticCands.filter((c) => !dynamicIds.has(c.member.id));
        return [...dynamicCands, ...uniqueStatic];
    }
    catch (err) {
        return staticCands;
    }
}
function getCandidateById(id) {
    const candidates = getAllCandidates();
    return candidates.find((c) => c.member.id === id ||
        c.member.id.toLowerCase() === id.toLowerCase() ||
        c.member.name.toLowerCase() === id.toLowerCase());
}
function analyzeCandidateProfile(candidate) {
    const missions = candidate.missions || [];
    const completedMissions = missions.filter((m) => m.passed);
    const skippedMissions = missions.filter((m) => m.skipped);
    const firstTryMissions = missions.filter((m) => m.passed && (m.attempts || 1) === 1);
    const strengthTopics = [];
    const weakTopics = [];
    const priorityTopics = [];
    for (const m of completedMissions) {
        if ((m.attempts || 1) === 1) {
            strengthTopics.push(m.title);
        }
        else if ((m.attempts || 1) >= 3) {
            weakTopics.push(m.title);
        }
    }
    for (const m of skippedMissions) {
        weakTopics.push(m.title + ' (Skipped)');
    }
    const keyAreas = [
        'Retrieval-Augmented Generation (RAG)',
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
    const completedRatio = completedCount / totalPossibleMissions;
    const firstTryRatio = firstTryCount / (completedCount || 1);
    const readinessScore = Math.min(99, Math.max(40, Math.round(completedRatio * 60 + firstTryRatio * 40)));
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
function getDashboardDataForCandidate(candidateId) {
    const candidate = candidateId ? (getCandidateById(candidateId) || getAllCandidates()[0]) : getAllCandidates()[0];
    if (!candidate) {
        throw new Error('Candidate not found');
    }
    const analysis = analyzeCandidateProfile(candidate);
    const totalDays = 31;
    const completedDays = analysis.completedCount;
    const completionPercentage = Math.round((completedDays / totalDays) * 100);
    const level = analysis.readinessScore >= 80 ? 'High' : analysis.readinessScore >= 65 ? 'Medium' : 'Needs Review';
    // Dynamic Strengths
    const strengths = (analysis.strengthTopics.length > 0 ? analysis.strengthTopics : [
        'Retrieval-Augmented Generation (RAG)',
        'Vector Databases Overview',
        'Prompt Engineering Fundamentals'
    ]).slice(0, 3).map((topic, i) => ({
        topic,
        averageScore: Math.min(96, 92 - i * 3),
        attempts: 1,
        status: 'Mastered'
    }));
    // Dynamic Needs Attention
    const needsAttention = (analysis.weakTopics.length > 0 ? analysis.weakTopics : [
        'Model Context Protocol (MCP)',
        'Docker & Kubernetes Deployment',
        'Agent Memory Systems'
    ]).slice(0, 3).map((topic, i) => ({
        topic,
        reason: i === 0 ? 'Missions skipped' : i === 1 ? 'Multiple attempts needed' : 'Review recommended',
        status: 'Review Recommended'
    }));
    // Dynamic Learning Signals
    const firstTryPassRate = Math.round(((candidate.signals?.missionsFirstTry || 18) / (completedDays || 1)) * 100);
    const learningSignals = [
        { label: 'Cohort Commit Consistency', value: `${Math.min(99, completionPercentage + 15)}%` },
        { label: 'First-Attempt Pass Rate', value: `${Math.min(98, firstTryPassRate)}%` },
        { label: 'Mission Velocity', value: completionPercentage >= 70 ? 'Optimal' : 'Moderate' }
    ];
    return {
        candidate: {
            id: candidate.member.id,
            name: candidate.member.name,
            jobRole: candidate.member.jobRole,
            experience: candidate.member.yearsExperience,
            education: candidate.member.education
        },
        cohort: {
            completedDays,
            totalDays,
            completionPercentage
        },
        readiness: {
            score: analysis.readinessScore,
            level
        },
        strengths,
        needsAttention,
        learningSignals
    };
}
