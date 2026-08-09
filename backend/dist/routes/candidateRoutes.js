"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const candidateService_1 = require("../services/candidateService");
const router = (0, express_1.Router)();
// GET /api/candidate/dashboard
router.get('/dashboard', (req, res) => {
    try {
        const candidateId = req.query.candidateId || req.query.id;
        const dashboardData = (0, candidateService_1.getDashboardDataForCandidate)(candidateId);
        return res.status(200).json({
            success: true,
            data: dashboardData
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            error: { code: 'SERVER_ERROR', message: err.message }
        });
    }
});
router.get('/', (_req, res) => {
    try {
        const candidates = (0, candidateService_1.getAllCandidates)();
        const summarized = candidates.map((c) => {
            const analysis = (0, candidateService_1.analyzeCandidateProfile)(c);
            return {
                id: c.member.id,
                name: c.member.name,
                jobRole: c.member.jobRole,
                experience: c.member.yearsExperience,
                education: c.member.education,
                readinessScore: analysis.readinessScore,
                completedCount: analysis.completedCount,
                skippedCount: analysis.skippedCount,
                strengthTopics: analysis.strengthTopics,
                weakTopics: analysis.weakTopics
            };
        });
        return res.status(200).json({
            success: true,
            data: summarized
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            error: { code: 'SERVER_ERROR', message: err.message }
        });
    }
});
router.get('/:id', (req, res) => {
    try {
        const candidate = (0, candidateService_1.getCandidateById)(req.params.id);
        if (!candidate) {
            return res.status(404).json({
                success: false,
                error: { code: 'NOT_FOUND', message: 'Candidate not found.' }
            });
        }
        const analysis = (0, candidateService_1.analyzeCandidateProfile)(candidate);
        return res.status(200).json({
            success: true,
            data: {
                raw: candidate,
                analysis
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            error: { code: 'SERVER_ERROR', message: err.message }
        });
    }
});
router.get('/:id/learning-journey', (req, res) => {
    try {
        const candidate = (0, candidateService_1.getCandidateById)(req.params.id);
        if (!candidate) {
            return res.status(404).json({
                success: false,
                error: { code: 'NOT_FOUND', message: 'Candidate not found.' }
            });
        }
        const analysis = (0, candidateService_1.analyzeCandidateProfile)(candidate);
        return res.status(200).json({
            success: true,
            data: {
                candidate: candidate.member,
                missions: candidate.missions,
                signals: candidate.signals,
                analysis
            }
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            error: { code: 'SERVER_ERROR', message: err.message }
        });
    }
});
exports.default = router;
