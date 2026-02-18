import type { ApiUserProfile } from '@/lib/types';
import type { PublicProfile } from '@/lib/types/profile';
import { getDisplayName } from '@/lib/utils/profile-display';

/**
 * Build a `PublicProfile` view model from the raw API payload.
 */
export function createPublicProfile(apiProfile: ApiUserProfile): PublicProfile {
  const fullName = getDisplayName({
    displayName: apiProfile.displayName,
    firstName: apiProfile.firstName,
    lastName: apiProfile.lastName,
    email: apiProfile.email,
  });

  const profileImageWithFallback = apiProfile.profileImageUrl || '';

  return {
    ...apiProfile,
    fullName,
    profileImageWithFallback,
  };
}
