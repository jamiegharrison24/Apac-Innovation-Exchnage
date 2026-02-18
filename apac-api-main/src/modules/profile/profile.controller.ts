import { Request, Response } from 'express';
import * as ProfileService from './profile.service';
import { AuthRequest } from '../../types/auth';

export const getMyProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const userProfile = await ProfileService.getUserProfile(userId);

    if (!userProfile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    res.json({ success: true, data: userProfile });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get profile';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.userId;
    if (!userId) {
      res.status(400).json({ success: false, message: 'User ID is required' });
      return;
    }

    // Get viewerId from authenticated user if available, otherwise undefined for public viewing
    const viewerId = (req as AuthRequest).user?.userId;

    const userProfile = await ProfileService.getPublicProfile(userId, viewerId);

    if (!userProfile) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    res.json({
      success: true,
      data: userProfile
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get profile';

    // Handle privacy-related errors with proper status codes
    if (errorMessage.includes('Authentication required')) {
      res.status(401).json({ success: false, message: errorMessage });
      return;
    }

    if (errorMessage.includes('Connection required') || errorMessage.includes('private')) {
      res.status(403).json({ success: false, message: errorMessage });
      return;
    }

    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const searchProfilesBySkills = async (req: Request, res: Response): Promise<void> => {
  try {
    const knownSkillsQuery = req.query.knownSkills as string | undefined;
    const neededSkillsQuery = req.query.neededSkills as string | undefined;
    const sort = (req.query.sort as 'asc' | 'desc') || 'desc';
    const limit = parseInt(req.query.limit as string) || 20;
    const page = parseInt(req.query.page as string) || 1;

    const knownSkillNames = knownSkillsQuery
      ? knownSkillsQuery.split(',').map((s) => s.trim()).filter(s => s.length > 0)
      : [];
    const neededSkillNames = neededSkillsQuery
      ? neededSkillsQuery.split(',').map((s) => s.trim()).filter(s => s.length > 0)
      : [];

    const result = await ProfileService.findProfilesBySkills({
      knownSkills: knownSkillNames,
      neededSkills: neededSkillNames,
      options: {
        sort,
        limit,
        page,
      },
    });

    res.json({
      success: true,
      data: result.profiles,
      pagination: result.pagination
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to search profiles';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const discoverProfiles = async (req: Request, res: Response): Promise<void> => {
  try {
    const sortBy = (req.query.sortBy as 'recent' | 'alphabetical' | 'recommended' | 'skill-exchange') || 'recent';
    const userId = req.query.userId as string | undefined;
    const limit = parseInt(req.query.limit as string) || 20;
    const page = parseInt(req.query.page as string) || 1;

    // Get viewerId from authenticated user if available (for privacy filtering)
    const viewerId = (req as AuthRequest).user?.userId;

    // Validate that userId is provided for modes that require it
    if ((sortBy === 'recommended' || sortBy === 'skill-exchange') && !userId) {
      res.status(400).json({
        success: false,
        message: `userId is required when sortBy is ${sortBy}`
      });
      return;
    }

    // Parse filter parameters
    const searchQuery = req.query.search as string | undefined;
    const availabilityQuery = req.query.availability as string | undefined;
    const geographiesQuery = req.query.geographies as string | undefined;
    const languagesQuery = req.query.languages as string | undefined;
    const knownSkillsQuery = req.query.knownSkills as string | undefined;
    const neededSkillsQuery = req.query.neededSkills as string | undefined;
    const industriesQuery = req.query.industries as string | undefined;

    // Convert comma-separated strings to arrays
    const availability = availabilityQuery
      ? availabilityQuery.split(',').map((s) => s.trim()).filter(s => s.length > 0)
      : undefined;
    const geographies = geographiesQuery
      ? geographiesQuery.split(',').map((s) => s.trim()).filter(s => s.length > 0)
      : undefined;
    const languages = languagesQuery
      ? languagesQuery.split(',').map((s) => s.trim()).filter(s => s.length > 0)
      : undefined;
    const knownSkills = knownSkillsQuery
      ? knownSkillsQuery.split(',').map((s) => s.trim()).filter(s => s.length > 0)
      : undefined;
    const neededSkills = neededSkillsQuery
      ? neededSkillsQuery.split(',').map((s) => s.trim()).filter(s => s.length > 0)
      : undefined;
    const industries = industriesQuery
      ? industriesQuery.split(',').map((s) => s.trim()).filter(s => s.length > 0)
      : undefined;

    const result = await ProfileService.discoverProfilesService({
      sortBy,
      userId,
      viewerId,
      limit,
      page,
      search: searchQuery,
      availability,
      geographies,
      languages,
      knownSkills,
      neededSkills,
      industries
    });

    res.json({
      success: true,
      data: result.profiles,
      pagination: result.pagination
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to discover profiles';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// Update personal information
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const updatedProfile = await ProfileService.updatePersonalInfo(userId, req.body);
    res.json({ success: true, data: updatedProfile });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update profile';
    res.status(500).json({ message: errorMessage });
  }
};

// Employment CRUD
export const addEmployment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const employment = await ProfileService.createEmployment(userId, req.body);
    res.status(201).json({ success: true, data: employment });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to add employment';
    
    // Handle duplicate employment error with specific status code
    if (errorMessage.includes('already exists')) {
      res.status(409).json({ 
        success: false, 
        message: errorMessage 
      });
      return;
    }
    
    res.status(500).json({ 
      success: false, 
      message: errorMessage 
    });
  }
};

export const modifyEmployment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const employmentId = req.params.id;
    
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const employment = await ProfileService.updateEmployment(employmentId, userId, req.body);
    res.json({ success: true, data: employment });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update employment';
    
    // Handle duplicate employment error with specific status code
    if (errorMessage.includes('already exists')) {
      res.status(409).json({ 
        success: false, 
        message: errorMessage 
      });
      return;
    }
    
    // Handle not found error
    if (errorMessage.includes('not found')) {
      res.status(404).json({ 
        success: false, 
        message: errorMessage 
      });
      return;
    }
    
    res.status(500).json({ 
      success: false, 
      message: errorMessage 
    });
  }
};

export const removeEmployment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const employmentId = req.params.id;
    
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    await ProfileService.deleteEmployment(employmentId, userId);
    res.json({ success: true, message: 'Employment deleted successfully' });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to delete employment';
    res.status(500).json({ message: errorMessage });
  }
};

export const listEmployment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.params.userId || req.query.userId as string || req.user?.userId;
    if (!userId) {
      res.status(400).json({ message: 'User ID required' });
      return;
    }

    const employment = await ProfileService.getEmploymentHistory(userId);
    res.json({ success: true, data: employment });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get employment history';
    res.status(500).json({ message: errorMessage });
  }
};

// Skills CRUD
export const addSkill = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const skill = await ProfileService.createUserSkill(userId, req.body);
    res.status(201).json({ success: true, data: skill });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to add skill';
    res.status(500).json({ message: errorMessage });
  }
};

export const modifySkill = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const skillId = req.params.id;
    
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const skill = await ProfileService.updateUserSkill(skillId, userId, req.body);
    res.json({ success: true, data: skill });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update skill';
    res.status(500).json({ message: errorMessage });
  }
};

export const removeSkill = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const skillId = req.params.id;
    
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    await ProfileService.deleteUserSkill(skillId, userId);
    res.json({ success: true, message: 'Skill deleted successfully' });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to delete skill';
    res.status(500).json({ message: errorMessage });
  }
};

export const listSkills = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.params.userId || req.query.userId as string || req.user?.userId;
    if (!userId) {
      res.status(400).json({ message: 'User ID required' });
      return;
    }

    const skills = await ProfileService.getUserSkills(userId);
    res.json({ success: true, data: skills });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get skills';
    res.status(500).json({ message: errorMessage });
  }
};

// Avatar management
export const uploadAvatar = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    // For now, we'll just accept a URL. Later we can add file upload with multer
    const { imageUrl } = req.body;
    if (!imageUrl) {
      res.status(400).json({ message: 'Image URL required' });
      return;
    }

    const result = await ProfileService.updateProfileImage(userId, imageUrl);
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to upload avatar';
    res.status(500).json({ message: errorMessage });
  }
};

export const removeAvatar = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const result = await ProfileService.deleteProfileImage(userId);
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to remove avatar';
    res.status(500).json({ message: errorMessage });
  }
};

// Education controllers
export const listEducation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId || req.params.userId;
    if (!userId) {
      res.status(400).json({ success: false, message: 'User ID is required' });
      return;
    }

    const education = await ProfileService.getEducationHistory(userId);
    res.json({ success: true, data: education });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get education history';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const addEducation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const education = await ProfileService.createEducation(userId, req.body);
    res.status(201).json({ success: true, data: education });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to add education';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const modifyEducation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const educationId = req.params.id;

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (!educationId) {
      res.status(400).json({ success: false, message: 'Education ID is required' });
      return;
    }

    const education = await ProfileService.updateEducation(educationId, userId, req.body);
    res.json({ success: true, data: education });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update education';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const removeEducation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const educationId = req.params.id;

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (!educationId) {
      res.status(400).json({ success: false, message: 'Education ID is required' });
      return;
    }

    await ProfileService.deleteEducation(educationId, userId);
    res.json({ success: true, message: 'Education deleted successfully' });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to delete education';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// Certification controllers
export const listCertifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId || req.params.userId;
    if (!userId) {
      res.status(400).json({ success: false, message: 'User ID is required' });
      return;
    }

    const certifications = await ProfileService.getCertifications(userId);
    res.json({ success: true, data: certifications });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get certifications';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const addCertification = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const certification = await ProfileService.createCertification(userId, req.body);
    res.status(201).json({ success: true, data: certification });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to add certification';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const modifyCertification = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const certificationId = req.params.id;

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (!certificationId) {
      res.status(400).json({ success: false, message: 'Certification ID is required' });
      return;
    }

    const certification = await ProfileService.updateCertification(certificationId, userId, req.body);
    res.json({ success: true, data: certification });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update certification';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const removeCertification = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const certificationId = req.params.id;

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (!certificationId) {
      res.status(400).json({ success: false, message: 'Certification ID is required' });
      return;
    }

    await ProfileService.deleteCertification(certificationId, userId);
    res.json({ success: true, message: 'Certification deleted successfully' });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to delete certification';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// Social Links controllers
export const getUserSocialLinks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const socialLinks = await ProfileService.getSocialLinks(userId);
    res.json({ success: true, data: socialLinks });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get social links';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const updateSocialLinks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const socialLinks = await ProfileService.upsertSocialLinks(userId, req.body);
    res.json({ success: true, data: socialLinks });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update social links';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// Innovation Areas controllers
export const listAllInnovationAreas = async (_req: Request, res: Response): Promise<void> => {
  try {
    const areas = await ProfileService.getInnovationAreas();
    res.json({ success: true, data: areas });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get innovation areas';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const listUserInnovationAreas = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const areas = await ProfileService.getUserInnovationAreas(userId);
    res.json({ success: true, data: areas });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get user innovation areas';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const updateInnovationAreas = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { innovationAreaIds } = req.body;
    const areas = await ProfileService.updateUserInnovationAreas(userId, innovationAreaIds);
    res.json({ success: true, data: areas });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update innovation areas';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// Collaboration Interests controllers
export const listAllCollaborationInterests = async (_req: Request, res: Response): Promise<void> => {
  try {
    const interests = await ProfileService.getCollaborationInterests();
    res.json({ success: true, data: interests });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get collaboration interests';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const listUserCollaborationInterests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const interests = await ProfileService.getUserCollaborationInterests(userId);
    res.json({ success: true, data: interests });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get user collaboration interests';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const updateCollaborationInterests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    // Support both old format (array of IDs) and new format (array of objects)
    const { collaborationInterestIds, collaborationInterests } = req.body;
    
    let collaborationData;
    if (collaborationInterests) {
      // New format with goal descriptors
      collaborationData = collaborationInterests;
    } else if (collaborationInterestIds) {
      // Legacy format - convert to new format
      collaborationData = collaborationInterestIds.map((id: string) => ({
        collaborationInterestId: id,
        goalDescriptor: undefined,
      }));
    } else {
      res.status(400).json({ 
        success: false, 
        message: 'Either collaborationInterestIds or collaborationInterests is required' 
      });
      return;
    }

    const interests = await ProfileService.updateUserCollaborationInterests(userId, collaborationData);
    res.json({ success: true, data: interests });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update collaboration interests';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// Availability controllers
export const getUserAvailability = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const availability = await ProfileService.getAvailability(userId);
    res.json({ success: true, data: availability });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get availability';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const updateUserAvailability = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const availability = await ProfileService.upsertAvailability(userId, req.body);
    res.json({ success: true, data: availability });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update availability';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const listAllSkills = async (_req: Request, res: Response): Promise<void> => {
  try {
    const skills = await ProfileService.getAllSkills();
    res.json({ success: true, data: skills });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get skills';
    res.status(500).json({ success: false, message: errorMessage });
  }
};


// Privacy Settings controllers
export const getUserPrivacySettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const settings = await ProfileService.getPrivacySettings(userId);
    res.json({ success: true, data: settings });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get privacy settings';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const updateUserPrivacySettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const settings = await ProfileService.upsertPrivacySettings(userId, req.body);
    res.json({ success: true, data: settings });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update privacy settings';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// Collaboration Targeting controllers
export const getCollaborationTargeting = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const preferences = await ProfileService.getCollaborationTargetingPreferences(userId);
    res.json({
      success: true,
      data: preferences,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get collaboration targeting preferences';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const updateCollaborationTargeting = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { industryFocus, geographicPreferences } = req.body;
    const updated = await ProfileService.updateCollaborationTargetingPreferences(userId, {
      industryFocus,
      geographicPreferences,
    });

    res.json({
      success: true,
      data: updated,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to update collaboration targeting preferences';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const getProfileSimilar = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.userId;
    const limit = parseInt(req.query.limit as string) || 8;
    const page = parseInt(req.query.page as string) || 1;

    if (!userId) {
      res.status(400).json({ success: false, message: 'User ID is required' });
      return;
    }

    const result = await ProfileService.getSimilarProfiles(userId, limit, page);

    res.json({
      success: true,
      data: result.profiles,
      pagination: result.pagination
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get similar profiles';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

export const getProfileSkillExchange = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.params.userId;
    const limit = parseInt(req.query.limit as string) || 6;
    
    if (!userId) {
      res.status(400).json({ success: false, message: 'User ID is required' });
      return;
    }

    const skillExchangeMatches = await ProfileService.getSkillExchangeMatches(userId, limit);

    res.json({ 
      success: true, 
      data: skillExchangeMatches,
      meta: {
        peopleWhoNeedYourSkillsCount: skillExchangeMatches.peopleWhoNeedYourSkills.length,
        peopleWhoHaveSkillsYouNeedCount: skillExchangeMatches.peopleWhoHaveSkillsYouNeed.length
      }
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to get skill exchange matches';
    res.status(500).json({ success: false, message: errorMessage });
  }
};
