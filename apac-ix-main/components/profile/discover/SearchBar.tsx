'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { profileApi } from '@/lib/api';
import { DiscoverProfile } from '@/lib/types/profile';
import { getDisplayName, getInitials } from '@/lib/utils/profile-display';
import { useAuth } from '@/components/auth/AuthContext';

interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export default function SearchBar({
  searchQuery,
  setSearchQuery,
}: SearchBarProps) {
  const router = useRouter();
  const { isAuthenticated, getUserStatus } = useAuth();
  const [searchResults, setSearchResults] = useState<DiscoverProfile[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Get current user ID when authenticated
  useEffect(() => {
    async function fetchUserId() {
      if (isAuthenticated) {
        try {
          const status = await getUserStatus();
          if (status?.id) {
            setCurrentUserId(status.id);
          }
        } catch (error) {
          console.error('Error fetching user ID:', error);
        }
      } else {
        setCurrentUserId(null);
      }
    }

    void fetchUserId();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Debounced search effect
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    const timer = setTimeout(() => {
      void (async () => {
        setIsSearching(true);
        try {
          // Fetch profiles from the discover API with search query
          // Pass userId to exclude current user from search results
          const response = await profileApi.getDiscoverProfiles({
            search: searchQuery.trim(),
            limit: 8, // Limit to 8 results
            userId: currentUserId || undefined, // Exclude current user from results
          });

          if (response.success && response.data) {
            // Backend now handles filtering, so we just use the results directly
            setSearchResults(response.data);
            setShowResults(true);
          }
        } catch (error) {
          console.error('Search error:', error);
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      })();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, currentUserId]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setShowResults(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelectProfile = (profile: DiscoverProfile) => {
    setShowResults(false);
    router.push(`/profile/${profile.id}`);
  };

  return (
    <div className='relative' ref={searchRef}>
      <Search className='absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
      <Input
        className='h-11 rounded-full pl-11 pr-4'
        placeholder='Search profiles by name, company, or skills..'
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      {/* Search Results Dropdown */}
      {showResults && (
        <div className='absolute inset-x-0 top-full z-50 mt-2 max-h-[400px] overflow-y-auto rounded-2xl border bg-background shadow-lg'>
          {isSearching ? (
            <div className='flex items-center justify-center p-8'>
              <Loader2 className='size-6 animate-spin text-muted-foreground' />
              <span className='ml-2 text-sm text-muted-foreground'>
                Searching...
              </span>
            </div>
          ) : searchResults.length > 0 ? (
            <div className='py-2'>
              {searchResults.map((profile) => (
                <button
                  key={profile.id}
                  onClick={() => handleSelectProfile(profile)}
                  className='flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent'
                >
                  <Avatar className='size-10'>
                    <AvatarImage
                      src={profile.profileImageUrl || undefined}
                      alt={getDisplayName(profile)}
                    />
                    <AvatarFallback className='bg-primary/10 text-sm font-medium text-primary'>
                      {getInitials(profile)}
                    </AvatarFallback>
                  </Avatar>
                  <div className='flex-1 overflow-hidden'>
                    <div className='truncate font-medium'>
                      {getDisplayName(profile)}
                    </div>
                    {profile.currentEmployment && (
                      <div className='truncate text-sm text-muted-foreground'>
                        {profile.currentEmployment.jobTitle} at{' '}
                        {profile.currentEmployment.company}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className='p-8 text-center'>
              <p className='text-sm text-muted-foreground'>No results found</p>
              <p className='mt-1 text-xs text-muted-foreground'>
                Try adjusting your search query
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
