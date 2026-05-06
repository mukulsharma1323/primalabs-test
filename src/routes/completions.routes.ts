import { Router } from 'express';
import { createCompletion } from '../controllers/completions.controller';
import { requireBearerToken } from '../middleware/auth.middleware';

const router = Router();

router.post('/:deployment_id/completions', requireBearerToken, createCompletion);

export default router;
