import { Response } from 'express';
import { completeOnboarding, getOnboardingProgress } from './onboarding.service';
import { AuthRequest } from '../../types/auth';

export const completeUserOnboarding = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ 
        success: false, 
        message: 'Unauthorized' 
      });
      return;
    }

    const onboardingData = req.body;
    
    const result = await completeOnboarding(userId, onboardingData);

    res.status(201).json({
      success: true,
      message: 'Onboarding completed successfully',
      data: result
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to complete onboarding';
    res.status(500).json({ 
      success: false, 
      message: errorMessage 
    });
  }
};

export const getUserOnboardingProgress = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ 
        success: false, 
        message: 'Unauthorized' 
      });
      return;
    }

    const progress = await getOnboardingProgress(userId);

    res.json({
      success: true,
      data: progress
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get onboarding progress';
    res.status(500).json({ 
      success: false, 
      message: errorMessage 
    });
  }
};