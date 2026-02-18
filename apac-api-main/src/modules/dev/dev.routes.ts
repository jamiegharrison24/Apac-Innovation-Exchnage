import { Router } from 'express';
import { getVerificationToken, getAllVerifications } from './dev.controller';

const router = Router();

// Development-only endpoints
router.get('/verification/:email', getVerificationToken);
router.get('/verifications', getAllVerifications);

export default router;