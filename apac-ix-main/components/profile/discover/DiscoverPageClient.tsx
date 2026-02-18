'use client';

import { useState, useEffect } from 'react';
import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';
import { DiscoveryPagination } from '@/components/profile/discover/DiscoveryPagination';
import { ProfileDiscoveryGrid } from '@/components/profile/discover/ProfileDiscoveryGrid';
import SearchBar from '@/components/profile/discover/SearchBar';
import SortControls from '@/components/profile/discover/SortControls';
import FilterSheet, {
  SelectedSkill,
} from '@/components/profile/discover/FilterSheet';
import ActiveFilterChips from '@/components/profile/discover/ActiveFilterChips';
import { profileApi } from '@/lib/api';
import { DiscoverProfile } from '@/lib/types/profile';
import { useNavigation } from '@/components/navigation/NavigationContext';
import { useAuth } from '@/components/auth/AuthContext';

interface UserSkill {
  name: string;
  type: 'known' | 'needed';
}

export default function DiscoverPageClient() {
  const { isAuthenticated } = useNavigation();
  const { getUserStatus } = useAuth();
  const [profiles, setProfiles] = useState<DiscoverProfile[]>([]);
  const [userSkills, setUserSkills] = useState<UserSkill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const profilesPerPage = 12;

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<SelectedSkill[]>([]);
  const [availability, setAvailability] = useState('all');
  const [selectedGeographies, setSelectedGeographies] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState(
    isAuthenticated ? 'recommended' : 'recent',
  );

  // Get current user ID when authenticated
  useEffect(() => {
    async function fetchCurrentUser() {
      if (isAuthenticated) {
        try {
          const status = await getUserStatus();
          if (status?.id) {
            setCurrentUserId(status.id);
          }
        } catch (error) {
          console.error('Error fetching user status:', error);
        }
      } else {
        setCurrentUserId(null);
        setUserSkills([]);
      }
    }

    void fetchCurrentUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Fetch current user's skills for the info button
  useEffect(() => {
    async function fetchUserSkills() {
      if (isAuthenticated && currentUserId) {
        try {
          const response = await profileApi.getPublicProfile(currentUserId);
          if (response.success && response.data && response.data.skills) {
            const skills: UserSkill[] = response.data.skills.map((skill) => ({
              name: skill.skill.name,
              type: skill.type,
            }));
            setUserSkills(skills);
          }
        } catch (error) {
          console.error('Error fetching user skills:', error);
        }
      }
    }

    void fetchUserSkills();
  }, [isAuthenticated, currentUserId]);

  // Debounce the search query to prevent API calls on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [searchQuery]);

  // Fetch profiles based on current page and sort option
  useEffect(() => {
    async function fetchProfiles() {
      // Guard: Don't fetch if we need userId but don't have it yet for specific sort modes
      if (
        (sortBy === 'recommended' || sortBy === 'skill-match') &&
        isAuthenticated &&
        !currentUserId
      ) {
        return; // Wait for currentUserId to be available
      }

      setIsLoading(true);
      try {
        // Convert selectedSkills to arrays for API
        const knownSkills = selectedSkills
          .filter((s) => s.type === 'known')
          .map((s) => s.name);
        const neededSkills = selectedSkills
          .filter((s) => s.type === 'needed')
          .map((s) => s.name);

        // Map availability values to backend enum format
        const availabilityMap: Record<string, string> = {
          available: 'Available',
          limited: 'Busy',
          away: 'Away',
        };
        const availabilityFilter =
          availability !== 'all' && availabilityMap[availability]
            ? [availabilityMap[availability]]
            : undefined;

        // Map frontend sortBy to backend sortBy
        // 'skill-match' -> 'skill-exchange'
        const backendSortBy:
          | 'recent'
          | 'alphabetical'
          | 'recommended'
          | 'skill-exchange'
          | undefined =
          sortBy === 'skill-match'
            ? 'skill-exchange'
            : (sortBy as 'recent' | 'alphabetical' | 'recommended');

        // Use unified discover endpoint for all sort modes
        const response = await profileApi.getDiscoverProfiles({
          sortBy: backendSortBy,
          // Always pass userId for authenticated users to exclude their own profile from results
          userId: currentUserId || undefined,
          limit: profilesPerPage,
          page: currentPage,
          search: debouncedSearchQuery.trim() || undefined,
          availability: availabilityFilter,
          geographies:
            selectedGeographies.length > 0 ? selectedGeographies : undefined,
          languages:
            selectedLanguages.length > 0 ? selectedLanguages : undefined,
          industries:
            selectedIndustries.length > 0 ? selectedIndustries : undefined,
          knownSkills: knownSkills.length > 0 ? knownSkills : undefined,
          neededSkills: neededSkills.length > 0 ? neededSkills : undefined,
        });

        if (response.success && response.data) {
          setProfiles(response.data);
          // Set pagination from response
          if (response.pagination) {
            setTotalPages(response.pagination.totalPages);
            setTotalResults(response.pagination.total);
          }
        }
      } catch (error) {
        console.error('Error fetching profiles:', error);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchProfiles();
  }, [
    isAuthenticated,
    currentUserId,
    currentPage,
    sortBy,
    profilesPerPage,
    debouncedSearchQuery,
    selectedSkills,
    availability,
    selectedGeographies,
    selectedLanguages,
    selectedIndustries,
  ]);

  // Reset to page 1 when filters or sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedSkills,
    availability,
    sortBy,
    selectedGeographies,
    selectedLanguages,
    selectedIndustries,
  ]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main>
      <div className='min-h-screen dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900'>
        <div className='container mx-auto px-4'>
          <header className='mb-6 py-6 text-left md:mb-8'>
            <DynamicBreadcrumb currentLabel='Profile Discovery' />

            <h1 className='pt-5 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl'>
              Profile Discovery
            </h1>
            <p className='mt-1.5 pb-5 text-base text-muted-foreground sm:text-lg md:text-xl lg:text-2xl'>
              Find and connect with members across the APAC exchange network.
            </p>
          </header>

          {/* Search Bar, Filters, and Sort Controls */}
          <div className='mt-8'>
            <div className='flex items-center gap-3'>
              <div className='flex-1'>
                <SearchBar
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                />
              </div>
              <FilterSheet
                selectedSkills={selectedSkills}
                setSelectedSkills={setSelectedSkills}
                selectedGeographies={selectedGeographies}
                setSelectedGeographies={setSelectedGeographies}
                selectedLanguages={selectedLanguages}
                setSelectedLanguages={setSelectedLanguages}
                selectedIndustries={selectedIndustries}
                setSelectedIndustries={setSelectedIndustries}
                availability={availability}
                setAvailability={setAvailability}
              />
              <SortControls
                isAuthenticated={isAuthenticated}
                sortBy={sortBy}
                setSortBy={setSortBy}
                userSkills={userSkills}
              />
            </div>

            {/* Active Filters Display */}
            {(searchQuery.trim() !== '' ||
              selectedSkills.length > 0 ||
              availability !== 'all' ||
              selectedGeographies.length > 0 ||
              selectedLanguages.length > 0 ||
              selectedIndustries.length > 0) && (
              <div className='mt-4'>
                <ActiveFilterChips
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  selectedSkills={selectedSkills}
                  setSelectedSkills={setSelectedSkills}
                  selectedGeographies={selectedGeographies}
                  setSelectedGeographies={setSelectedGeographies}
                  selectedLanguages={selectedLanguages}
                  setSelectedLanguages={setSelectedLanguages}
                  selectedIndustries={selectedIndustries}
                  setSelectedIndustries={setSelectedIndustries}
                  availability={availability}
                  setAvailability={setAvailability}
                />
              </div>
            )}
          </div>

          {/* Results Count */}
          <div className='mt-4 flex items-center justify-end'>
            <span className='text-sm text-muted-foreground'>
              {!isLoading &&
                totalResults > 0 &&
                `${totalResults} profile${totalResults === 1 ? '' : 's'} found`}
            </span>
          </div>

          {/* Profile Grid */}
          <div className='mt-8'>
            <ProfileDiscoveryGrid
              profiles={profiles}
              loading={isLoading}
              isAuthenticated={isAuthenticated}
              sortBy={sortBy}
            />

            {/* Pagination */}
            {!isLoading && totalPages > 1 && (
              <DiscoveryPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalResults={totalResults}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
