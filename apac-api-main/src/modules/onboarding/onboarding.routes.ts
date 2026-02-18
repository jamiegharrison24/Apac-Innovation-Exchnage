import { Router } from 'express';
import { completeUserOnboarding, getUserOnboardingProgress } from './onboarding.controller';
import { authenticateToken } from '../../middleware/auth.middleware';
import { validateBody, completeOnboardingSchema } from './onboarding.validator';

const router = Router();

// All onboarding routes require authentication
router.use(authenticateToken);

// Complete onboarding with comprehensive profile data
router.post('/complete', validateBody(completeOnboardingSchema), completeUserOnboarding);

// Get current onboarding progress and recommendations
router.get('/progress', getUserOnboardingProgress);

export default router;