import { Request, Response } from 'express';
import { register, login, getAuthUserStatusService } from './auth.service';
import { AuthRequest } from '../../types/auth';
import { validateRegisterInput, validateLoginInput } from './auth.validator';
import { devVerificationStore } from '../dev/verification.store';
import prisma from '../../prisma/client';

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  const { error } = validateRegisterInput(req.body);
  if (error) {
    res.status(400).json({ message: error });
    return;
  }

  try {
    const result = await register(req.body);
    res.status(201).json(result);
  } catch (err: unknown) {
    const error = err as Error & { status?: number };
    res.status(error.status || 500).json({ message: error.message || 'An error occurred' });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  const { error } = validateLoginInput(req.body);
  if (error) {
    res.status(400).json({ message: error });
    return;
  }

  try {
    const token = await login(req.body);
    res.status(200).json({ token });
  } catch (err: unknown) {
    const error = err as Error & { status?: number };
    res.status(error.status || 500).json({ message: error.message || 'An error occurred' });
  }
};

export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
  const { token } = req.query;

  if (!token || typeof token !== 'string') {
    res.status(400).json({ message: 'Invalid token' });
    return;
  }

  try {
    // First get the user to find their email for dev store cleanup
    const userToVerify = await prisma.user.findFirst({
      where: { verificationToken: token },
      select: { email: true }
    });

    const user = await prisma.user.updateMany({
      where: { verificationToken: token },
      data: {
        emailVerified: true,
        verificationToken: null,
      },
    });

    if (user.count === 0) {
      res.status(400).json({ message: 'Token not valid or already used' });
      return;
    }

    // Remove from dev verification store if in development mode
    if (process.env.NODE_ENV === 'development' && userToVerify?.email) {
      const removed = devVerificationStore.removeVerification(userToVerify.email);
      if (removed) {
        console.log(`[DEV] Verification token removed for ${userToVerify.email}`);
      }
    }

    res.status(200).json({ message: 'Email verified successfully' });
  } catch (_error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAuthUserStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Invalid or expired token' });
      return;
    }

    const userStatus = await getAuthUserStatusService(userId);
    
    if (!userStatus) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: userStatus
    });
  } catch (err: unknown) {
    const error = err as Error & { status?: number };
    res.status(error.status || 500).json({ 
      success: false, 
      message: error.message || 'An error occurred' 
    });
  }
};