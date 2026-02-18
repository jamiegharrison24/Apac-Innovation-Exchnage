import { Request, Response } from 'express';
import { devVerificationStore } from './verification.store';

export const getVerificationToken = (req: Request, res: Response): void => {
  if (process.env.NODE_ENV !== 'development') {
    res.status(403).json({ error: 'This endpoint is only available in development' });
    return;
  }

  const { email } = req.params;
  
  if (!email) {
    res.status(400).json({ error: 'Email parameter is required' });
    return;
  }

  const verification = devVerificationStore.getVerification(email);
  
  if (!verification) {
    res.status(404).json({ error: 'No verification token found for this email' });
    return;
  }

  res.json({
    email: verification.email,
    token: verification.token,
    createdAt: verification.createdAt,
    verificationUrl: `/api/auth/verify-email?token=${verification.token}`
  });
};

export const getAllVerifications = (req: Request, res: Response): void => {
  if (process.env.NODE_ENV !== 'development') {
    res.status(403).json({ error: 'This endpoint is only available in development' });
    return;
  }

  const verifications = devVerificationStore.getAllVerifications();
  
  res.json({
    count: verifications.length,
    verifications: verifications.map(v => ({
      email: v.email,
      token: v.token,
      createdAt: v.createdAt,
      verificationUrl: `/api/auth/verify-email?token=${v.token}`
    }))
  });
};