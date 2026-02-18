import { Prisma, AvailabilityStatus } from '@prisma/client';
import prisma from '../../../prisma/client';
import {
  ProfileSearchOptions,
  UserSkillWithRelation,
  EmploymentHistoryData,
  SkillExchangeMatches,
  EnhancedDiscoverProfile,
  EnhancedSimilarProfile,
  EnhancedSkillExchangeProfile,
  PaginationMetadata,
  PrivacySettingsPublic
} from '../../../types/profile';
import { buildPaginationMetadata } from '../../../utils/pagination';

// Helper function to check if two users are connected
// TODO: This will be implemented when the connections/relationships feature is added
// For now, this returns false, which means private profiles are effectively inaccessible
// to anyone except the profile owner. When implementing connections:
// 1. Create a Connection/Relationship model in the database
// 2. Query the connection table to check if userId and viewerId are connected
// 3. Return true if a connection exists, false otherwise
const areUsersConnected = async (_userId: string, _viewerId: string): Promise<boolean> => {
  return false;
};

export const getUserProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      displayName: true,
      email: true,
      profileImageUrl: true,
      mobile: true,
      bio: true,
      languagesSpoken: true,
      industryFocus: true,
      geographicPreferences: true,
      profileCompletionPercentage: true,
      createdAt: true,
      skills: {
        select: {
          id: true,
          type: true,
          skill: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      employmentHistory: {
        select: {
          id: true,
          company: true,
          jobTitle: true,
          location: true,
          primaryIndustrySector: true,
          startDate: true,
          endDate: true,
          description: true,
          isCurrent: true,
        },
        orderBy: { startDate: 'desc' },
      },
      education: {
        select: {
          id: true,
          institution: true,
          degree: true,
          startDate: true,
          endDate: true,
          description: true,
          isCurrent: true,
        },
        orderBy: { endDate: 'desc' },
      },
      certifications: {
        select: {
          id: true,
          name: true,
          issuer: true,
          issueDate: true,
          expiryDate: true,
          credentialId: true,
        },
        orderBy: { issueDate: 'desc' },
      },
      innovationAreas: {
        select: {
          innovationAreaId: true,
          innovationArea: {
            select: {
              id: true,
              name: true,
              description: true,
            },
          },
        },
      },
      collaborationInterests: {
        select: {
          collaborationInterestId: true,
          goalDescriptor: true,
          collaborationInterest: {
            select: {
              id: true,
              name: true,
              description: true,
            },
          },
        },
      },
      availability: {
        select: {
          status: true,
          availableForTypes: true,
          timeCommitment: true,
          preferredMeetingTimes: true,
          location: true,
          responseTime: true,
          nextAvailable: true,
        },
      },
      privacySettings: {
        select: {
          profileVisibility: true,
          showInSearch: true,
          appearInSuggestions: true,
          messagingOptions: true,
          newsletter: true,
          recommendedMatches: true,
          industryAlert: true,
          marketingEmails: true,
        },
      },
      socialLinks: {
        select: {
          linkedinUrl: true,
          githubUrl: true,
          twitterUrl: true,
          websiteUrl: true,
        },
      },
    },
  });

  if (user && user.employmentHistory) {
    const currentJob = user.employmentHistory.find((job) => job.isCurrent || !job.endDate);
    if (currentJob) {
      return {
        ...user,
        currentEmployment: {
          company: currentJob.company,
          jobTitle: currentJob.jobTitle,
          primaryIndustrySector: currentJob.primaryIndustrySector,
        },
      };
    }
  }

  return user;
};

export const getPublicProfile = async (userId: string, viewerId?: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      displayName: true,
      email: true,
      profileImageUrl: true,
      mobile: true,
      bio: true,
      languagesSpoken: true,
      industryFocus: true,
      geographicPreferences: true,
      createdAt: true,
      skills: {
        select: {
          id: true,
          type: true,
          skill: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      employmentHistory: {
        select: {
          id: true,
          company: true,
          jobTitle: true,
          location: true,
          primaryIndustrySector: true,
          startDate: true,
          endDate: true,
          description: true,
          isCurrent: true,
        },
        orderBy: { startDate: 'desc' },
      },
      education: {
        select: {
          id: true,
          institution: true,
          degree: true,
          startDate: true,
          endDate: true,
          description: true,
          isCurrent: true,
        },
        orderBy: { endDate: 'desc' },
      },
      certifications: {
        select: {
          id: true,
          name: true,
          issuer: true,
          issueDate: true,
          expiryDate: true,
          credentialId: true,
        },
        orderBy: { issueDate: 'desc' },
      },
      innovationAreas: {
        select: {
          innovationArea: {
            select: {
              id: true,
              name: true,
              description: true,
            },
          },
        },
      },
      collaborationInterests: {
        select: {
          goalDescriptor: true,
          collaborationInterest: {
            select: {
              id: true,
              name: true,
              description: true,
            },
          },
        },
      },
      availability: {
        select: {
          status: true,
          availableForTypes: true,
          timeCommitment: true,
          preferredMeetingTimes: true,
          location: true,
          responseTime: true,
        },
      },
      socialLinks: {
        select: {
          linkedinUrl: true,
          githubUrl: true,
          twitterUrl: true,
          websiteUrl: true,
        },
      },
      privacySettings: {
        select: {
          profileVisibility: true,
          showInSearch: true,
          appearInSuggestions: true,
        },
      },
    },
  });

  if (!user) {
    return null;
  }

  const { privacySettings, ...publicProfile } = user;
  const profileVisibility = privacySettings?.profileVisibility || 'public';
  const fullProfile = {
    ...publicProfile,
    currentEmployment: user.employmentHistory.find((job) => job.isCurrent || !job.endDate) ? {
      company: user.employmentHistory.find((job) => job.isCurrent || !job.endDate)!.company,
      jobTitle: user.employmentHistory.find((job) => job.isCurrent || !job.endDate)!.jobTitle,
      primaryIndustrySector: user.employmentHistory.find((job) => job.isCurrent || !job.endDate)!.primaryIndustrySector,
    } : null,
    privacySettings: {
      profileVisibility: privacySettings?.profileVisibility,
      showInSearch: privacySettings?.showInSearch,
      appearInSuggestions: privacySettings?.appearInSuggestions,
    },
  };

  // If profile is public - allow access to all
  if (profileVisibility === 'public') {
    return fullProfile;
  }

  // If profile is members-only - require authentication
  if (profileVisibility === 'members') {
    if (!viewerId) {
      throw new Error('Authentication required to view this profile');
    }
    // Viewing own profile or authenticated user viewing members-only profile
    if (viewerId === userId) {
      return fullProfile;
    }
    return fullProfile;
  }

  // If profile is private - require connection
  if (profileVisibility === 'private') {
    if (!viewerId) {
      throw new Error('Authentication required to view this profile');
    }

    // Allow users to view their own profile
    if (viewerId === userId) {
      return fullProfile;
    }

    // TODO: This will be implemented when connections feature is added
    // For now, we check if users are connected (currently always returns false)
    const isConnected = await areUsersConnected(userId, viewerId);
    if (!isConnected) {
      throw new Error('This profile is private. Connection required to view.');
    }
    return fullProfile;
  }

  // Default: return full profile (fallback for any other case)
  return fullProfile;
};

export const findProfilesBySkills = async ({
  knownSkills = [],
  neededSkills = [],
  options = {},
}: {
  knownSkills?: string[];
  neededSkills?: string[];
  options?: ProfileSearchOptions;
}): Promise<{ profiles: EnhancedDiscoverProfile[]; pagination: PaginationMetadata }> => {
  const { sort = 'desc', limit = 20, page = 1 } = options;

  const whereClauses: Prisma.UserWhereInput[] = [];

  if (knownSkills.length > 0) {
    whereClauses.push({
      skills: {
        some: {
          type: 'known',
          skill: {
            name: { in: knownSkills, mode: 'insensitive' },
          },
        },
      },
    });
  }

  if (neededSkills.length > 0) {
    whereClauses.push({
      skills: {
        some: {
          type: 'needed',
          skill: {
            name: { in: neededSkills, mode: 'insensitive' },
          },
        },
      },
    });
  }

  // User qualification filters - only show completed, verified profiles
  whereClauses.push({ onboardingCompleted: true });
  whereClauses.push({ emailVerified: true });
  whereClauses.push({ profileCompletionPercentage: { gte: 50 } });

  // Privacy filter: only show profiles with showInSearch enabled
  whereClauses.push({
    OR: [
      {
        privacySettings: {
          showInSearch: true
        }
      },
      {
        privacySettings: null // Show profiles without privacy settings (default behavior)
      }
    ]
  });

  const whereClause = whereClauses.length > 0 ? { AND: whereClauses } : {};

  // Fetch profiles and pagination metadata in parallel
  const [users, pagination] = await Promise.all([
    prisma.user.findMany({
      skip: (page - 1) * limit,
      take: limit,
      where: whereClause,
      orderBy: { createdAt: sort },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        displayName: true,
        profileImageUrl: true,
        bio: true,
        geographicPreferences: true,
        industryFocus: true,
        languagesSpoken: true,
        skills: {
          select: {
            skillId: true,
            type: true,
            skill: { select: { name: true } },
          },
        },
        employmentHistory: {
          where: { isCurrent: true },
          select: {
            company: true,
            jobTitle: true,
            location: true,
          },
          take: 1,
        },
        privacySettings: {
          select: {
            profileVisibility: true,
            showInSearch: true,
          },
        },
        availability: {
          select: {
            status: true,
          },
        },
      },
    }),
    buildPaginationMetadata(page, limit, whereClause)
  ]);

  // Transform and calculate match scores
  const profiles: EnhancedDiscoverProfile[] = users.map(user => {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      displayName: user.displayName,
      profileImageUrl: user.profileImageUrl,
      bio: user.bio,
      geographicPreferences: user.geographicPreferences,
      industryFocus: user.industryFocus,
      languagesSpoken: user.languagesSpoken,
      privacySettings: user.privacySettings as PrivacySettingsPublic | null,
      currentEmployment: user.employmentHistory[0] ? {
        company: user.employmentHistory[0].company,
        jobTitle: user.employmentHistory[0].jobTitle,
        location: user.employmentHistory[0].location,
      } : null,
      skills: user.skills as UserSkillWithRelation[],
      availability: user.availability ? { status: user.availability.status } : null,
    };
  });

  // Sort by match score (best matches first)
  profiles.sort((a, b) => {
    const scoreA = a.skills.filter(s =>
      (s.type === 'known' && knownSkills.includes(s.skill.name)) ||
      (s.type === 'needed' && neededSkills.includes(s.skill.name))
    ).length;
    const scoreB = b.skills.filter(s =>
      (s.type === 'known' && knownSkills.includes(s.skill.name)) ||
      (s.type === 'needed' && neededSkills.includes(s.skill.name))
    ).length;
    return scoreB - scoreA;
  });

  return { profiles, pagination };
};

export const discoverProfilesService = async ({
  sortBy,
  userId,
  viewerId,
  limit,
  page,
  search,
  availability,
  geographies,
  languages,
  knownSkills,
  neededSkills,
  industries,
}: {
  sortBy: 'recent' | 'alphabetical' | 'recommended' | 'skill-exchange';
  userId?: string;
  viewerId?: string;
  limit: number;
  page: number;
  search?: string;
  availability?: string[];
  geographies?: string[];
  languages?: string[];
  knownSkills?: string[];
  neededSkills?: string[];
  industries?: string[];
}): Promise<{ profiles: EnhancedDiscoverProfile[] | EnhancedSimilarProfile[] | EnhancedSkillExchangeProfile[]; pagination: PaginationMetadata }> => {
  // Validate userId requirement for certain sort modes
  if ((sortBy === 'recommended' || sortBy === 'skill-exchange') && !userId) {
    throw new Error(`userId is required when sortBy is ${sortBy}`);
  }

  // Build where clauses array for combining with AND
  const whereClauses: Prisma.UserWhereInput[] = [];

  // User qualification filters (always applied)
  whereClauses.push({ onboardingCompleted: true });
  whereClauses.push({ emailVerified: true });
  whereClauses.push({ profileCompletionPercentage: { gte: 50 } });

  // Exclude the current user from discovery results for all sort modes when userId is provided
  // ensuring logged users don't see their own profile in discovery
  if (userId) {
    whereClauses.push({ id: { not: userId } });
  }

  // Privacy filter based on sort mode and viewer authentication status
  if (sortBy === 'recommended' || sortBy === 'skill-exchange') {
    // For recommendations, use appearInSuggestions
    whereClauses.push({
      OR: [
        {
          privacySettings: {
            appearInSuggestions: true
          }
        },
        {
          privacySettings: null
        }
      ]
    });

    // Visibility filter: exclude private profiles, and members-only if not authenticated
    if (viewerId) {
      // Authenticated users can see public and members-only profiles
      whereClauses.push({
        OR: [
          {
            privacySettings: {
              profileVisibility: { in: ['public', 'members'] }
            }
          },
          {
            privacySettings: null // Default to public
          }
        ]
      });
    } else {
      // Unauthenticated users can only see public profiles
      whereClauses.push({
        OR: [
          {
            privacySettings: {
              profileVisibility: 'public'
            }
          },
          {
            privacySettings: null // Default to public
          }
        ]
      });
    }
  } else {
    // For recent and alphabetical, use showInSearch
    whereClauses.push({
      OR: [
        {
          privacySettings: {
            showInSearch: true
          }
        },
        {
          privacySettings: null
        }
      ]
    });

    // Visibility filter: exclude private profiles, and members-only if not authenticated
    if (viewerId) {
      // Authenticated users can see public and members-only profiles
      whereClauses.push({
        OR: [
          {
            privacySettings: {
              profileVisibility: { in: ['public', 'members'] }
            }
          },
          {
            privacySettings: null // Default to public
          }
        ]
      });
    } else {
      // Unauthenticated users can only see public profiles
      whereClauses.push({
        OR: [
          {
            privacySettings: {
              profileVisibility: 'public'
            }
          },
          {
            privacySettings: null // Default to public
          }
        ]
      });
    }
  }

  // Text Search filter
  if (search && search.trim().length > 0) {
    const searchTerms = search.toLowerCase().trim().split(/\s+/); // Split into individual words

    // Create conditions for matching each search term in name fields (full name search)
    const nameConditions: Prisma.UserWhereInput[] = searchTerms.map(term => ({
      OR: [
        { displayName: { contains: term, mode: 'insensitive' } },
        { firstName: { contains: term, mode: 'insensitive' } },
        { lastName: { contains: term, mode: 'insensitive' } },
      ]
    }));

    // Build the search condition with explicit typing
    const searchCondition: Prisma.UserWhereInput = {
      OR: [
        // For name fields, ALL search terms must match
        ...(nameConditions.length > 0 ? [{ AND: nameConditions }] : []),
        // For other fields, search as whole phrase
        {
          OR: [
            { bio: { contains: search, mode: 'insensitive' } },
            {
              employmentHistory: {
                some: {
                  OR: [
                    { company: { contains: search, mode: 'insensitive' } },
                    { jobTitle: { contains: search, mode: 'insensitive' } }
                  ]
                }
              }
            },
            {
              skills: {
                some: {
                  skill: {
                    name: { contains: search, mode: 'insensitive' }
                  }
                }
              }
            }
          ]
        }
      ]
    };

    whereClauses.push(searchCondition);
  }

  // Availability filter
  if (availability && availability.length > 0) {
    whereClauses.push({
      availability: {
        status: { in: availability as AvailabilityStatus[] }
      }
    });
  }

  // Geographic preferences filter
  if (geographies && geographies.length > 0) {
    whereClauses.push({
      geographicPreferences: { hasSome: geographies }
    });
  }

  // Languages filter
  if (languages && languages.length > 0) {
    whereClauses.push({
      languagesSpoken: { hasSome: languages }
    });
  }

  // Known skills filter
  if (knownSkills && knownSkills.length > 0) {
    whereClauses.push({
      skills: {
        some: {
          type: 'known',
          skill: {
            name: { in: knownSkills, mode: 'insensitive' }
          }
        }
      }
    });
  }

  // Needed skills filter
  if (neededSkills && neededSkills.length > 0) {
    whereClauses.push({
      skills: {
        some: {
          type: 'needed',
          skill: {
            name: { in: neededSkills, mode: 'insensitive' }
          }
        }
      }
    });
  }

  // Industry focus filter - matches user's industryFocus array only
  // This respects the user's collaboration targeting preferences rather than employment history
  if (industries && industries.length > 0) {
    whereClauses.push({
      industryFocus: { hasSome: industries }
    });
  }

  // Combine all where clauses with AND
  const whereClause: Prisma.UserWhereInput = {
    AND: whereClauses
  };

  // Branch based on sortBy mode
  switch (sortBy) {
    case 'recent': {
      // Fetch profiles ordered by creation date (descending)
      const [users, pagination] = await Promise.all([
        prisma.user.findMany({
          skip: (page - 1) * limit,
          take: limit,
          where: whereClause,
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            displayName: true,
            profileImageUrl: true,
            bio: true,
            geographicPreferences: true,
            industryFocus: true,
            languagesSpoken: true,
            skills: {
              select: {
                skillId: true,
                type: true,
                skill: {
                  select: {
                    name: true,
                  },
                },
              },
            },
            employmentHistory: {
              where: { isCurrent: true },
              select: {
                company: true,
                jobTitle: true,
                location: true,
              },
              take: 1,
            },
            privacySettings: {
              select: {
                profileVisibility: true,
                showInSearch: true,
              },
            },
            availability: {
              select: {
                status: true,
              },
            },
          },
        }),
        buildPaginationMetadata(page, limit, whereClause)
      ]);

      const profiles: EnhancedDiscoverProfile[] = users.map((user) => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        displayName: user.displayName,
        profileImageUrl: user.profileImageUrl,
        bio: user.bio,
        geographicPreferences: user.geographicPreferences,
        industryFocus: user.industryFocus,
        languagesSpoken: user.languagesSpoken,
        privacySettings: user.privacySettings as PrivacySettingsPublic | null,
        currentEmployment: user.employmentHistory[0] ? {
          company: user.employmentHistory[0].company,
          jobTitle: user.employmentHistory[0].jobTitle,
          location: user.employmentHistory[0].location,
        } : null,
        skills: user.skills as UserSkillWithRelation[],
        availability: user.availability ? { status: user.availability.status } : null,
      }));

      return { profiles, pagination };
    }

    case 'alphabetical': {
      // Fetch profiles ordered alphabetically by firstName + lastName
      const [users, pagination] = await Promise.all([
        prisma.user.findMany({
          skip: (page - 1) * limit,
          take: limit,
          where: whereClause,
          orderBy: [
            { firstName: { sort: 'asc', nulls: 'last' } },
            { lastName: { sort: 'asc', nulls: 'last' } }
          ],
          select: {
            id: true,
            firstName: true,
            lastName: true,
            displayName: true,
            profileImageUrl: true,
            bio: true,
            geographicPreferences: true,
            industryFocus: true,
            languagesSpoken: true,
            skills: {
              select: {
                skillId: true,
                type: true,
                skill: {
                  select: {
                    name: true,
                  },
                },
              },
            },
            employmentHistory: {
              where: { isCurrent: true },
              select: {
                company: true,
                jobTitle: true,
                location: true,
              },
              take: 1,
            },
            privacySettings: {
              select: {
                profileVisibility: true,
                showInSearch: true,
              },
            },
            availability: {
              select: {
                status: true,
              },
            },
          },
        }),
        buildPaginationMetadata(page, limit, whereClause)
      ]);

      const profiles: EnhancedDiscoverProfile[] = users.map((user) => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        displayName: user.displayName,
        profileImageUrl: user.profileImageUrl,
        bio: user.bio,
        geographicPreferences: user.geographicPreferences,
        industryFocus: user.industryFocus,
        languagesSpoken: user.languagesSpoken,
        privacySettings: user.privacySettings as PrivacySettingsPublic | null,
        currentEmployment: user.employmentHistory[0] ? {
          company: user.employmentHistory[0].company,
          jobTitle: user.employmentHistory[0].jobTitle,
          location: user.employmentHistory[0].location,
        } : null,
        skills: user.skills as UserSkillWithRelation[],
        availability: user.availability ? { status: user.availability.status } : null,
      }));

      return { profiles, pagination };
    }

    case 'recommended': {
      // Fetch current user's data for match scoring
      const currentUser = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          skills: {
            select: {
              skillId: true,
              type: true,
            },
          },
          industryFocus: true,
          employmentHistory: {
            select: {
              primaryIndustrySector: true,
            },
            where: {
              isCurrent: true,
            },
          },
        },
      });

      if (!currentUser) {
        return {
          profiles: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          }
        };
      }

      const userSkillIds = currentUser.skills.map(s => s.skillId);
      const userIndustries = [
        ...currentUser.industryFocus,
        ...currentUser.employmentHistory.map(e => e.primaryIndustrySector).filter(Boolean)
      ].filter(Boolean) as string[];

      // Add skill/industry matching to where clause for better filtering
      if (userSkillIds.length > 0 || userIndustries.length > 0) {
        whereClauses.push({
          OR: [
            ...(userSkillIds.length > 0 ? [{
              skills: {
                some: {
                  skillId: { in: userSkillIds },
                },
              },
            }] : []),
            ...(userIndustries.length > 0 ? [{
              industryFocus: { hasSome: userIndustries }
            }] : []),
          ],
        });
      }

      const updatedWhereClause: Prisma.UserWhereInput = {
        AND: whereClauses
      };

      // Fetch more profiles than needed for scoring/sorting
      const [users, pagination] = await Promise.all([
        prisma.user.findMany({
          skip: (page - 1) * limit,
          take: limit * 2,
          where: updatedWhereClause,
          select: {
            id: true,
            firstName: true,
            lastName: true,
            displayName: true,
            profileImageUrl: true,
            bio: true,
            geographicPreferences: true,
            industryFocus: true,
            languagesSpoken: true,
            skills: {
              select: {
                skillId: true,
                type: true,
                skill: {
                  select: {
                    name: true,
                  },
                },
              },
            },
            employmentHistory: {
              where: { isCurrent: true },
              select: {
                company: true,
                jobTitle: true,
                location: true,
                primaryIndustrySector: true,
              },
            },
            privacySettings: {
              select: {
                profileVisibility: true,
                showInSearch: true,
              },
            },
          },
        }),
        buildPaginationMetadata(page, limit, updatedWhereClause)
      ]);

      // Score and transform profiles
      const scoredProfiles = users.map(user => {
        const sharedSkills = user.skills.filter((s: UserSkillWithRelation) => userSkillIds.includes(s.skillId));

        // Calculate normalized match score (0-100)
        const normalizedScore = calculateNormalizedMatchScore(currentUser, user, userIndustries);

        // Calculate shared industries
        const userIndustriesFromProfile = [
          ...user.industryFocus,
          ...user.employmentHistory.map(e => e.primaryIndustrySector).filter((sector): sector is string => Boolean(sector))
        ];

        const sharedIndustries = userIndustriesFromProfile.filter(ind => userIndustries.includes(ind));

        // Remove duplicates from sharedIndustries
        const uniqueSharedIndustries = [...new Set(sharedIndustries)];

        return {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          displayName: user.displayName,
          profileImageUrl: user.profileImageUrl,
          bio: user.bio,
          geographicPreferences: user.geographicPreferences,
          industryFocus: user.industryFocus,
          languagesSpoken: user.languagesSpoken,
          privacySettings: user.privacySettings as PrivacySettingsPublic | null,
          skills: user.skills as UserSkillWithRelation[],
          employmentHistory: user.employmentHistory as EmploymentHistoryData[],
          currentEmployment: user.employmentHistory[0] ? {
            company: user.employmentHistory[0].company,
            jobTitle: user.employmentHistory[0].jobTitle,
            location: user.employmentHistory[0].location,
            primaryIndustrySector: user.employmentHistory[0].primaryIndustrySector,
          } : null,
          matchScore: normalizedScore / 100, // Store as decimal (0.0 to 1.0) for consistency
          sharedSkills: sharedSkills.map(s => s.skill.name),
          sharedIndustries: uniqueSharedIndustries,
        };
      });

      // Sort by match score descending
      scoredProfiles.sort((a, b) => b.matchScore - a.matchScore);

      // Slice to limit
      const profiles = scoredProfiles.slice(0, limit);

      return { profiles, pagination };
    }

    case 'skill-exchange': {
      // Fetch current user's skills
      const currentUser = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          skills: {
            select: {
              skillId: true,
              type: true,
              skill: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      });

      if (!currentUser) {
        return {
          profiles: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          }
        };
      }

      const userKnownSkillIds = currentUser.skills
        .filter(s => s.type === 'known')
        .map(s => s.skillId);

      const userNeededSkillIds = currentUser.skills
        .filter(s => s.type === 'needed')
        .map(s => s.skillId);

      // Add skill exchange specific filters to whereClause
      const skillExchangeWhereClauses = [...whereClauses];
      if (userKnownSkillIds.length > 0 || userNeededSkillIds.length > 0) {
        const exchangeConditions: Prisma.UserWhereInput[] = [];

        if (userKnownSkillIds.length > 0) {
          exchangeConditions.push({
            skills: {
              some: {
                skillId: { in: userKnownSkillIds },
                type: 'needed' as const,
              },
            },
          });
        }

        if (userNeededSkillIds.length > 0) {
          exchangeConditions.push({
            skills: {
              some: {
                skillId: { in: userNeededSkillIds },
                type: 'known' as const,
              },
            },
          });
        }

        skillExchangeWhereClauses.push({
          OR: exchangeConditions,
        });
      }

      const skillExchangeWhereClause: Prisma.UserWhereInput = {
        AND: skillExchangeWhereClauses
      };

      // Fetch both types of matches in parallel
      const [peopleWhoNeedYourSkills, peopleWhoHaveSkillsYouNeed, pagination] = await Promise.all([
        userKnownSkillIds.length > 0 ? prisma.user.findMany({
          where: {
            AND: [
              ...whereClauses,
              {
                skills: {
                  some: {
                    skillId: { in: userKnownSkillIds },
                    type: 'needed' as const,
                  },
                },
              },
            ],
          },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            displayName: true,
            profileImageUrl: true,
            bio: true,
            geographicPreferences: true,
            industryFocus: true,
            languagesSpoken: true,
            skills: {
              where: {
                OR: [
                  { skillId: { in: userKnownSkillIds }, type: 'needed' },
                  { type: 'known' },
                ],
              },
              select: {
                skillId: true,
                type: true,
                skill: {
                  select: {
                    name: true,
                  },
                },
              },
            },
            employmentHistory: {
              where: { isCurrent: true },
              select: {
                company: true,
                jobTitle: true,
                location: true,
                primaryIndustrySector: true,
              },
              take: 1,
            },
            privacySettings: {
              select: {
                profileVisibility: true,
                showInSearch: true,
              },
            },
            availability: {
              select: {
                status: true,
              },
            },
          },
          take: limit * 2,
        }) : Promise.resolve([]),
        userNeededSkillIds.length > 0 ? prisma.user.findMany({
          where: {
            AND: [
              ...whereClauses,
              {
                skills: {
                  some: {
                    skillId: { in: userNeededSkillIds },
                    type: 'known' as const,
                  },
                },
              },
            ],
          },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            displayName: true,
            profileImageUrl: true,
            bio: true,
            geographicPreferences: true,
            industryFocus: true,
            languagesSpoken: true,
            skills: {
              where: {
                OR: [
                  { skillId: { in: userNeededSkillIds }, type: 'known' },
                  { type: 'needed' },
                ],
              },
              select: {
                skillId: true,
                type: true,
                skill: {
                  select: {
                    name: true,
                  },
                },
              },
            },
            employmentHistory: {
              where: { isCurrent: true },
              select: {
                company: true,
                jobTitle: true,
                location: true,
                primaryIndustrySector: true,
              },
              take: 1,
            },
            privacySettings: {
              select: {
                profileVisibility: true,
                showInSearch: true,
              },
            },
            availability: {
              select: {
                status: true,
              },
            },
          },
          take: limit * 2,
        }) : Promise.resolve([]),
        buildPaginationMetadata(page, limit, skillExchangeWhereClause)
      ]);

      interface SkillExchangeUser {
        id: string;
        firstName: string | null;
        lastName: string | null;
        displayName: string | null;
        profileImageUrl: string | null;
        bio: string | null;
        geographicPreferences: string[];
        industryFocus: string[];
        languagesSpoken: string[];
        skills: UserSkillWithRelation[];
        employmentHistory: {
          company: string;
          jobTitle: string;
          location: string | null;
          primaryIndustrySector: string | null;
        }[];
        privacySettings: {
          profileVisibility: 'public' | 'members' | 'private';
          showInSearch: boolean;
        } | null;
        availability: {
          status: 'Available' | 'Busy' | 'Away';
        } | null;
      }

      const formatUsers = (users: SkillExchangeUser[], matchingSkillIds: string[], matchType: 'known' | 'needed'): EnhancedSkillExchangeProfile[] => {
        return users.map(user => {
          const matchingSkills = user.skills
            .filter((s: UserSkillWithRelation) => matchingSkillIds.includes(s.skillId) && s.type === matchType)
            .map((s: UserSkillWithRelation) => s.skill.name);

          const otherSkills = user.skills
            .filter((s: UserSkillWithRelation) => s.type === (matchType === 'known' ? 'needed' : 'known'))
            .map((s: UserSkillWithRelation) => s.skill.name)
            .slice(0, 3);

          return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            displayName: user.displayName,
            profileImageUrl: user.profileImageUrl,
            bio: user.bio,
            geographicPreferences: user.geographicPreferences,
            industryFocus: user.industryFocus,
            languagesSpoken: user.languagesSpoken,
            privacySettings: user.privacySettings as PrivacySettingsPublic | null,
            currentEmployment: user.employmentHistory[0] ? {
              company: user.employmentHistory[0].company,
              jobTitle: user.employmentHistory[0].jobTitle,
              location: user.employmentHistory[0].location,
              primaryIndustrySector: user.employmentHistory[0].primaryIndustrySector,
            } : null,
            skills: user.skills as UserSkillWithRelation[],
            availability: user.availability,
            matchingSkills,
            otherSkills,
          };
        });
      };

      // Combine and deduplicate profiles
      const allMatchesMap = new Map<string, EnhancedSkillExchangeProfile>();

      formatUsers(peopleWhoNeedYourSkills, userKnownSkillIds, 'needed').forEach(profile => {
        allMatchesMap.set(profile.id, profile);
      });

      formatUsers(peopleWhoHaveSkillsYouNeed, userNeededSkillIds, 'known').forEach(profile => {
        if (!allMatchesMap.has(profile.id)) {
          allMatchesMap.set(profile.id, profile);
        }
      });

      // Convert to array and slice to limit
      const profiles = Array.from(allMatchesMap.values()).slice(0, limit);

      return { profiles, pagination };
    }

    default:
      throw new Error(`Invalid sortBy value: ${sortBy}`);
  }
};

/**
 * Calculate normalized match score between two users using a weighted category approach.
 *
 * Scoring System (0-100):
 * - Shared Skills (40% weight): Skills both users have marked as "known"
 *   - Cap: 10 shared skills = 100% of this category (40 points)
 *   - Formula: min(sharedSkillCount / 10, 1) * 40
 *
 * - Complementary Skills (30% weight): Bidirectional skill exchange opportunity
 *   - User needs a skill that the match has (and vice versa)
 *   - Cap: 5 complementary = 100% of this category (30 points)
 *   - Formula: min(complementarySkillCount / 5, 1) * 30
 *
 * - Industry Overlap (20% weight): Shared industries between users
 *   - Includes both industryFocus and employment history sectors
 *   - Cap: 3 shared industries = 100% of this category (20 points)
 *   - Formula: min(sharedIndustryCount / 3, 1) * 20
 *
 * - Other Factors (10% weight): Employment sector match and other minor factors
 *   - Binary or small bonuses that add up to max 10 points
 *
 * @param currentUser - The user to compare from
 * @param targetUser - The user to compare to
 * @param currentUserIndustries - Pre-computed array of current user's industries
 * @returns Score from 0-100
 */
const calculateNormalizedMatchScore = (
  currentUser: {
    skills: { skillId: string; type: string }[];
    industryFocus: string[];
    employmentHistory: { primaryIndustrySector: string | null }[];
  },
  targetUser: {
    skills: UserSkillWithRelation[];
    industryFocus: string[];
    employmentHistory: EmploymentHistoryData[];
  },
  currentUserIndustries: string[]
): number => {
  let totalScore = 0;

  // 1. Shared Skills Component (40% weight, cap at 10 skills)
  const currentUserKnownSkillIds = currentUser.skills
    .filter(s => s.type === 'known')
    .map(s => s.skillId);

  const sharedSkillCount = targetUser.skills.filter(
    (s: UserSkillWithRelation) =>
      s.type === 'known' && currentUserKnownSkillIds.includes(s.skillId)
  ).length;

  const sharedSkillScore = Math.min(sharedSkillCount / 10, 1) * 40;
  totalScore += sharedSkillScore;

  // 2. Complementary Skills Component (30% weight, cap at 5 complementary)
  // Count bidirectional complementary skills
  const currentUserNeededSkillIds = currentUser.skills
    .filter(s => s.type === 'needed')
    .map(s => s.skillId);

  const targetUserKnownSkillIds = targetUser.skills
    .filter((s: UserSkillWithRelation) => s.type === 'known')
    .map((s: UserSkillWithRelation) => s.skillId);

  const targetUserNeededSkillIds = targetUser.skills
    .filter((s: UserSkillWithRelation) => s.type === 'needed')
    .map((s: UserSkillWithRelation) => s.skillId);

  // Skills current user needs that target has
  const currentNeedsTargetHas = currentUserNeededSkillIds.filter(
    id => targetUserKnownSkillIds.includes(id)
  ).length;

  // Skills target user needs that current user has
  const targetNeedsCurrentHas = targetUserNeededSkillIds.filter(
    id => currentUserKnownSkillIds.includes(id)
  ).length;

  const complementarySkillCount = currentNeedsTargetHas + targetNeedsCurrentHas;
  const complementarySkillScore = Math.min(complementarySkillCount / 5, 1) * 30;
  totalScore += complementarySkillScore;

  // 3. Industry Overlap Component (20% weight, cap at 3 industries)
  const targetUserIndustries = [
    ...targetUser.industryFocus,
    ...targetUser.employmentHistory
      .map(e => e.primaryIndustrySector)
      .filter(Boolean)
  ].filter(Boolean) as string[];

  const sharedIndustryCount = currentUserIndustries.filter(
    ind => targetUserIndustries.includes(ind)
  ).length;

  const industryScore = Math.min(sharedIndustryCount / 3, 1) * 20;
  totalScore += industryScore;

  // 4. Other Factors Component (10% weight)
  let otherFactorsScore = 0;

  // Employment sector match (up to 10 points)
  const currentUserCurrentSector = currentUser.employmentHistory
    .find(e => e.primaryIndustrySector)?.primaryIndustrySector;

  const targetUserCurrentSector = targetUser.employmentHistory
    .find((e: EmploymentHistoryData) => e.primaryIndustrySector)?.primaryIndustrySector;

  if (currentUserCurrentSector && targetUserCurrentSector &&
      currentUserCurrentSector === targetUserCurrentSector) {
    otherFactorsScore += 10;
  }

  totalScore += otherFactorsScore;

  // Return rounded score (0-100)
  return Math.round(totalScore);
};

export const getSimilarProfiles = async (
  userId: string,
  limit: number = 8,
  page: number = 1
): Promise<{ profiles: EnhancedSimilarProfile[]; pagination: PaginationMetadata }> => {
  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      skills: {
        select: {
          skillId: true,
          type: true,
        },
      },
      industryFocus: true,
      employmentHistory: {
        select: {
          primaryIndustrySector: true,
        },
        where: {
          isCurrent: true,
        },
      },
    },
  });

  if (!currentUser) {
    return {
      profiles: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      }
    };
  }

  const userSkillIds = currentUser.skills.map(s => s.skillId);
  const userIndustries = [
    ...currentUser.industryFocus,
    ...currentUser.employmentHistory.map(e => e.primaryIndustrySector).filter(Boolean)
  ].filter(Boolean) as string[];

  const whereClause: Prisma.UserWhereInput = {
    AND: [
      { id: { not: userId } },
      // User qualification filters
      { onboardingCompleted: true },
      { emailVerified: true },
      { profileCompletionPercentage: { gte: 50 } },
      {
        OR: [
          {
            skills: {
              some: {
                skillId: { in: userSkillIds },
              },
            },
          },
          ...(userIndustries.length > 0 ? [{
            industryFocus: { hasSome: userIndustries }
          }] : []),
        ],
      },
      {
        OR: [
          {
            privacySettings: {
              profileVisibility: { not: 'private' }
            }
          },
          {
            privacySettings: null
          }
        ]
      },
      {
        // Privacy filter: only show profiles with appearInSuggestions enabled
        OR: [
          {
            privacySettings: {
              appearInSuggestions: true
            }
          },
          {
            privacySettings: null // Show profiles without privacy settings (default behavior)
          }
        ]
      },
    ],
  };

  // Fetch users and pagination metadata
  const [similarUsers, pagination] = await Promise.all([
    prisma.user.findMany({
      skip: (page - 1) * limit,
      take: limit * 2, // Fetch extra for scoring/sorting
      where: whereClause,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        displayName: true,
        profileImageUrl: true,
        bio: true,
        geographicPreferences: true,
        languagesSpoken: true,
        skills: {
          select: {
            skillId: true,
            type: true,
            skill: {
              select: {
                name: true,
              },
            },
          },
        },
        employmentHistory: {
          where: { isCurrent: true },
          select: {
            company: true,
            jobTitle: true,
            location: true,
            primaryIndustrySector: true,
          },
        },
        industryFocus: true,
        privacySettings: {
          select: {
            profileVisibility: true,
            showInSearch: true,
          },
        },
      },
    }),
    buildPaginationMetadata(page, limit, whereClause)
  ]);

  // Score and transform profiles
  const scoredProfiles = similarUsers.map(user => {
    const sharedSkills = user.skills.filter((s: UserSkillWithRelation) => userSkillIds.includes(s.skillId));

    // Calculate normalized match score (0-100)
    const normalizedScore = calculateNormalizedMatchScore(currentUser, user, userIndustries);

    // Calculate shared industries
    const userIndustriesFromProfile = [
      ...user.industryFocus,
      ...user.employmentHistory.map(e => e.primaryIndustrySector).filter((sector): sector is string => Boolean(sector))
    ];

    const sharedIndustries = userIndustriesFromProfile.filter(ind => userIndustries.includes(ind));

    // Remove duplicates from sharedIndustries
    const uniqueSharedIndustries = [...new Set(sharedIndustries)];

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      displayName: user.displayName,
      profileImageUrl: user.profileImageUrl,
      bio: user.bio,
      geographicPreferences: user.geographicPreferences,
      industryFocus: user.industryFocus,
      languagesSpoken: user.languagesSpoken,
      privacySettings: user.privacySettings as PrivacySettingsPublic | null,
      skills: user.skills as UserSkillWithRelation[],
      employmentHistory: user.employmentHistory as EmploymentHistoryData[],
      currentEmployment: user.employmentHistory[0] ? {
        company: user.employmentHistory[0].company,
        jobTitle: user.employmentHistory[0].jobTitle,
        location: user.employmentHistory[0].location,
        primaryIndustrySector: user.employmentHistory[0].primaryIndustrySector,
      } : null,
      matchScore: normalizedScore / 100, // Store as decimal (0.0 to 1.0) for consistency with frontend
      sharedSkills: sharedSkills.map(s => s.skill.name),
      sharedIndustries: uniqueSharedIndustries,
    };
  });

  scoredProfiles.sort((a, b) => b.matchScore - a.matchScore);

  const profiles = scoredProfiles.slice(0, limit);

  return { profiles, pagination };
};

export const getSkillExchangeMatches = async (userId: string, limit: number = 6): Promise<SkillExchangeMatches> => {
  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      skills: {
        select: {
          skillId: true,
          type: true,
          skill: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  if (!currentUser) {
    return {
      peopleWhoNeedYourSkills: [],
      peopleWhoHaveSkillsYouNeed: [],
    };
  }

  const userKnownSkillIds = currentUser.skills
    .filter(s => s.type === 'known')
    .map(s => s.skillId);
  
  const userNeededSkillIds = currentUser.skills
    .filter(s => s.type === 'needed')
    .map(s => s.skillId);

  const [peopleWhoNeedYourSkills, peopleWhoHaveSkillsYouNeed] = await Promise.all([
    prisma.user.findMany({
      where: {
        AND: [
          { id: { not: userId } },
          // User qualification filters
          { onboardingCompleted: true },
          { emailVerified: true },
          { profileCompletionPercentage: { gte: 50 } },
          {
            skills: {
              some: {
                AND: [
                  { skillId: { in: userKnownSkillIds } },
                  { type: 'needed' },
                ],
              },
            },
          },
          {
            OR: [
              {
                privacySettings: {
                  profileVisibility: { not: 'private' }
                }
              },
              {
                privacySettings: null
              }
            ]
          },
          {
            // Privacy filter: only show profiles with appearInSuggestions enabled
            OR: [
              {
                privacySettings: {
                  appearInSuggestions: true
                }
              },
              {
                privacySettings: null // Show profiles without privacy settings (default behavior)
              }
            ]
          },
        ],
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        displayName: true,
        profileImageUrl: true,
        bio: true,
        geographicPreferences: true,
        industryFocus: true,
        languagesSpoken: true,
        skills: {
          where: {
            OR: [
              { skillId: { in: userKnownSkillIds }, type: 'needed' },
              { type: 'known' },
            ],
          },
          select: {
            skillId: true,
            type: true,
            skill: {
              select: {
                name: true,
              },
            },
          },
        },
        employmentHistory: {
          where: { isCurrent: true },
          select: {
            company: true,
            jobTitle: true,
            location: true,
            primaryIndustrySector: true,
          },
          take: 1,
        },
        privacySettings: {
          select: {
            profileVisibility: true,
            showInSearch: true,
          },
        },
        availability: {
          select: {
            status: true,
          },
        },
      },
      take: limit,
    }),
    prisma.user.findMany({
      where: {
        AND: [
          { id: { not: userId } },
          // User qualification filters
          { onboardingCompleted: true },
          { emailVerified: true },
          { profileCompletionPercentage: { gte: 50 } },
          {
            skills: {
              some: {
                AND: [
                  { skillId: { in: userNeededSkillIds } },
                  { type: 'known' },
                ],
              },
            },
          },
          {
            OR: [
              {
                privacySettings: {
                  profileVisibility: { not: 'private' }
                }
              },
              {
                privacySettings: null
              }
            ]
          },
          {
            // Privacy filter: only show profiles with appearInSuggestions enabled
            OR: [
              {
                privacySettings: {
                  appearInSuggestions: true
                }
              },
              {
                privacySettings: null // Show profiles without privacy settings (default behavior)
              }
            ]
          },
        ],
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        displayName: true,
        profileImageUrl: true,
        bio: true,
        geographicPreferences: true,
        industryFocus: true,
        languagesSpoken: true,
        skills: {
          where: {
            OR: [
              { skillId: { in: userNeededSkillIds }, type: 'known' },
              { type: 'needed' },
            ],
          },
          select: {
            skillId: true,
            type: true,
            skill: {
              select: {
                name: true,
              },
            },
          },
        },
        employmentHistory: {
          where: { isCurrent: true },
          select: {
            company: true,
            jobTitle: true,
            location: true,
            primaryIndustrySector: true,
          },
          take: 1,
        },
        privacySettings: {
          select: {
            profileVisibility: true,
            showInSearch: true,
          },
        },
        availability: {
          select: {
            status: true,
          },
        },
      },
      take: limit,
    }),
  ]);

  interface SkillExchangeUser {
    id: string;
    firstName: string | null;
    lastName: string | null;
    displayName: string | null;
    profileImageUrl: string | null;
    bio: string | null;
    geographicPreferences: string[];
    industryFocus: string[];
    languagesSpoken: string[];
    skills: UserSkillWithRelation[];
    employmentHistory: {
      company: string;
      jobTitle: string;
      location: string | null;
      primaryIndustrySector: string | null;
    }[];
    privacySettings: {
      profileVisibility: 'public' | 'members' | 'private';
      showInSearch: boolean;
    } | null;
    availability: {
      status: 'Available' | 'Busy' | 'Away';
    } | null;
  }

  const formatUsers = (users: SkillExchangeUser[], matchingSkillIds: string[], matchType: 'known' | 'needed'): EnhancedSkillExchangeProfile[] => {
    return users.map(user => {
      const matchingSkills = user.skills
        .filter((s: UserSkillWithRelation) => matchingSkillIds.includes(s.skillId) && s.type === matchType)
        .map((s: UserSkillWithRelation) => s.skill.name);

      const otherSkills = user.skills
        .filter((s: UserSkillWithRelation) => s.type === (matchType === 'known' ? 'needed' : 'known'))
        .map((s: UserSkillWithRelation) => s.skill.name)
        .slice(0, 3);

      return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        displayName: user.displayName,
        profileImageUrl: user.profileImageUrl,
        bio: user.bio,
        geographicPreferences: user.geographicPreferences,
        industryFocus: user.industryFocus,
        languagesSpoken: user.languagesSpoken,
        privacySettings: user.privacySettings as PrivacySettingsPublic | null,
        currentEmployment: user.employmentHistory[0] ? {
          company: user.employmentHistory[0].company,
          jobTitle: user.employmentHistory[0].jobTitle,
          location: user.employmentHistory[0].location,
          primaryIndustrySector: user.employmentHistory[0].primaryIndustrySector,
        } : null,
        skills: user.skills as UserSkillWithRelation[],
        availability: user.availability,
        matchingSkills,
        otherSkills,
      };
    });
  };

  return {
    peopleWhoNeedYourSkills: formatUsers(peopleWhoNeedYourSkills, userKnownSkillIds, 'needed'),
    peopleWhoHaveSkillsYouNeed: formatUsers(peopleWhoHaveSkillsYouNeed, userNeededSkillIds, 'known'),
  };
};