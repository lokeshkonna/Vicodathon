import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import interviewRoutes from './routes/interviewRoutes';
import candidateRoutes from './routes/candidateRoutes';
import curriculumRoutes from './routes/curriculumRoutes';
import authRoutes from './routes/authRoutes';

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/candidate', candidateRoutes);
app.use('/api/curriculum', curriculumRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'AI Interviewer API'
  });
});

// Only start a local HTTP server when running outside Vercel
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(
      `🚀 AI Interviewer Backend running on http://localhost:${PORT}`
    );
  });
}

export default app;