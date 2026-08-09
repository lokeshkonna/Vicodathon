import { Router, Request, Response } from 'express';
import { getCurriculum } from '../services/curriculumService';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  try {
    const curriculum = getCurriculum();
    return res.status(200).json({
      success: true,
      data: curriculum
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: err.message }
    });
  }
});

export default router;
