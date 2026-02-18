import { Router } from 'express';
import { registerUser, loginUser, verifyEmail, getAuthUserStatus } from './auth.controller';
import { authenticateToken } from '../../middleware/auth.middleware';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/verify-email', verifyEmail);
router.get('/user/status', authenticateToken, getAuthUserStatus);

export default router;