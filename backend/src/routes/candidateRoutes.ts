import { Router, Request, Response } from 'express';
import {
  getAllCandidates,
  getCandidateById,
  analyzeCandidateProfile,
  getDashboardDataForCandidate
} from '../services/candidateService';

const router = Router();

// GET /api/candidate/dashboard
router.get('/dashboard', (req: Request, res: Response) => {
  try {
    const candidateId = (req.query.candidateId as string) || (req.query.id as string);
    const dashboardData = getDashboardDataForCandidate(candidateId);
    return res.status(200).json({
      success: true,
      data: dashboardData
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: err.message }
    });
  }
});

router.get('/', (_req: Request, res: Response) => {
  try {
    const candidates = getAllCandidates();
    const summarized = candidates.map((c) => {
      const analysis = analyzeCandidateProfile(c);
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
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: err.message }
    });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const candidate = getCandidateById(req.params.id);
    if (!candidate) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Candidate not found.' }
      });
    }

    const analysis = analyzeCandidateProfile(candidate);
    return res.status(200).json({
      success: true,
      data: {
        raw: candidate,
        analysis
      }
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: err.message }
    });
  }
});

router.get('/:id/learning-journey', (req: Request, res: Response) => {
  try {
    const candidate = getCandidateById(req.params.id);
    if (!candidate) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Candidate not found.' }
      });
    }

    const analysis = analyzeCandidateProfile(candidate);
    return res.status(200).json({
      success: true,
      data: {
        candidate: candidate.member,
        missions: candidate.missions,
        signals: candidate.signals,
        analysis
      }
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: err.message }
    });
  }
});

export default router;
