"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const interviewRoutes_1 = __importDefault(require("./routes/interviewRoutes"));
const candidateRoutes_1 = __importDefault(require("./routes/candidateRoutes"));
const curriculumRoutes_1 = __importDefault(require("./routes/curriculumRoutes"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middlewares
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Request logger
app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});
// API Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/interview', interviewRoutes_1.default);
app.use('/api/candidates', candidateRoutes_1.default);
app.use('/api/candidate', candidateRoutes_1.default);
app.use('/api/curriculum', curriculumRoutes_1.default);
// Health check
app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'AI Interviewer API' });
});
app.listen(PORT, () => {
    console.log(`🚀 AI Interviewer Backend running on http://localhost:${PORT}`);
});
