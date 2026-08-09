"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userService_1 = require("../services/userService");
const candidateService_1 = require("../services/candidateService");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
/**
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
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
        const { user, token } = await (0, userService_1.registerUser)({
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
        const analysis = (0, candidateService_1.analyzeCandidateProfile)(user.candidate);
        return res.status(201).json({
            success: true,
            data: {
                token,
                user,
                candidate: user.candidate,
                analysis
            }
        });
    }
    catch (err) {
        return res.status(400).json({
            success: false,
            error: { code: 'REGISTRATION_FAILED', message: err.message || 'Registration failed.' }
        });
    }
});
/**
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: { code: 'VALIDATION_ERROR', message: 'Email and password are required.' }
            });
        }
        const { user, token } = await (0, userService_1.loginUser)(email, password);
        const analysis = (0, candidateService_1.analyzeCandidateProfile)(user.candidate);
        return res.status(200).json({
            success: true,
            data: {
                token,
                user,
                candidate: user.candidate,
                analysis
            }
        });
    }
    catch (err) {
        return res.status(401).json({
            success: false,
            error: { code: 'AUTH_FAILED', message: err.message || 'Invalid email or password.' }
        });
    }
});
/**
 * GET /api/auth/me
 */
router.get('/me', authMiddleware_1.optionalAuthMiddleware, (req, res) => {
    try {
        const userId = req.user?.userId || req.query.userId || req.headers['x-user-id'];
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: { code: 'UNAUTHORIZED', message: 'Authentication token or userId parameter is required.' }
            });
        }
        const user = (0, userService_1.getUserById)(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                error: { code: 'NOT_FOUND', message: 'User not found.' }
            });
        }
        const analysis = (0, candidateService_1.analyzeCandidateProfile)(user.candidate);
        return res.status(200).json({
            success: true,
            data: {
                user,
                candidate: user.candidate,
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
/**
 * PUT /api/auth/profile
 */
router.put('/profile', authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const updatedUser = await (0, userService_1.updateUserProfile)(userId, req.body);
        const analysis = (0, candidateService_1.analyzeCandidateProfile)(updatedUser.candidate);
        return res.status(200).json({
            success: true,
            data: {
                user: updatedUser,
                candidate: updatedUser.candidate,
                analysis
            }
        });
    }
    catch (err) {
        return res.status(400).json({
            success: false,
            error: { code: 'UPDATE_FAILED', message: err.message || 'Profile update failed.' }
        });
    }
});
/**
 * POST /api/auth/logout
 */
router.post('/logout', (_req, res) => {
    return res.status(200).json({
        success: true,
        data: { message: 'Logged out successfully.' }
    });
});
exports.default = router;
