import { Router, Request, Response } from 'express';
import { registerUser, loginUser, getUserById, updateUserProfile } from '../services/userService';
import { analyzeCandidateProfile } from '../services/candidateService';
import { authMiddleware, AuthenticatedRequest, optionalAuthMiddleware } from '../middleware/authMiddleware';

const router = Router();

/**
 * POST /api/auth/register
 */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, jobRole, yearsOfExperience, education, completedDays, skippedDays, attemptedDays } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Name, email, and password are required.' }
      });
    }

    if (password.length < 4) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Password must be at least 4 characters long.' }
      });
    }

    const { user, token } = await registerUser({
      name,
      email,
      password,
      jobRole: jobRole || 'AI Engineer',
      yearsOfExperience: Number(yearsOfExperience) || 3,
      education: education || 'BS Computer Science',
      completedDays,
      skippedDays,
      attemptedDays
    });

    const analysis = analyzeCandidateProfile(user.candidate);

    return res.status(201).json({
      success: true,
      data: {
        token,
        user,
        candidate: user.candidate,
        analysis
      }
    });
  } catch (err: any) {
    return res.status(400).json({
      success: false,
      error: { code: 'REGISTRATION_FAILED', message: err.message || 'Registration failed.' }
    });
  }
});

/**
 * POST /api/auth/login
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Email and password are required.' }
      });
    }

    const { user, token } = await loginUser(email, password);
    const analysis = analyzeCandidateProfile(user.candidate);

    return res.status(200).json({
      success: true,
      data: {
        token,
        user,
        candidate: user.candidate,
        analysis
      }
    });
  } catch (err: any) {
    return res.status(401).json({
      success: false,
      error: { code: 'AUTH_FAILED', message: err.message || 'Invalid email or password.' }
    });
  }
});

/**
 * GET /api/auth/me
 */
router.get('/me', optionalAuthMiddleware, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || (req.query.userId as string) || (req.headers['x-user-id'] as string);
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication token or userId parameter is required.' }
      });
    }

    const user = getUserById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found.' }
      });
    }

    const analysis = analyzeCandidateProfile(user.candidate);

    return res.status(200).json({
      success: true,
      data: {
        user,
        candidate: user.candidate,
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

/**
 * PUT /api/auth/profile
 */
router.put('/profile', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const updatedUser = await updateUserProfile(userId, req.body);
    const analysis = analyzeCandidateProfile(updatedUser.candidate);

    return res.status(200).json({
      success: true,
      data: {
        user: updatedUser,
        candidate: updatedUser.candidate,
        analysis
      }
    });
  } catch (err: any) {
    return res.status(400).json({
      success: false,
      error: { code: 'UPDATE_FAILED', message: err.message || 'Profile update failed.' }
    });
  }
});

/**
 * POST /api/auth/logout
 */
router.post('/logout', (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    data: { message: 'Logged out successfully.' }
  });
});

export default router;
