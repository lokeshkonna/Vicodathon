"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const aiEngine_1 = require("../services/aiEngine");
const router = (0, express_1.Router)();
router.post('/', async (req, res) => {
    try {
        const { sessionId, candidate, message } = req.body;
        if (!sessionId) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'sessionId is required in request body.'
                }
            });
        }
        if (candidate || message === undefined) {
            const response = await (0, aiEngine_1.startInterviewSession)(sessionId, candidate);
            return res.status(200).json(response);
        }
        if (typeof message !== 'string') {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'message must be a string.'
                }
            });
        }
        const response = await (0, aiEngine_1.processAnswerTurn)(sessionId, message);
        return res.status(200).json(response);
    }
    catch (err) {
        console.error('Error handling /api/interview:', err);
        return res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: err.message || 'An unexpected error occurred during interview processing.'
            }
        });
    }
});
router.get('/:id', (req, res) => {
    const sessionId = req.params.id;
    const state = (0, aiEngine_1.getSessionState)(sessionId);
    if (!state) {
        return res.status(404).json({
            success: false,
            error: {
                code: 'SESSION_NOT_FOUND',
                message: `No interview session found with ID '${sessionId}'.`
            }
        });
    }
    return res.status(200).json({
        success: true,
        data: state
    });
});
router.get('/:id/report', (req, res) => {
    const sessionId = req.params.id;
    const state = (0, aiEngine_1.getSessionState)(sessionId);
    if (!state || !state.feedback) {
        return res.status(404).json({
            success: false,
            error: {
                code: 'REPORT_NOT_FOUND',
                message: `No completed report found for session ID '${sessionId}'.`
            }
        });
    }
    return res.status(200).json({
        success: true,
        data: state.feedback
    });
});
exports.default = router;
