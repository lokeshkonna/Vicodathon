"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const curriculumService_1 = require("../services/curriculumService");
const router = (0, express_1.Router)();
router.get('/', (_req, res) => {
    try {
        const curriculum = (0, curriculumService_1.getCurriculum)();
        return res.status(200).json({
            success: true,
            data: curriculum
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
