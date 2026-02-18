'use client';

import { useState, useEffect } from 'react';
import { Lock, Info, ArrowDownUp } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export interface SortOption {
  id: string;
  label: string;
  subtitle?: string;
  requiresAuth: boolean;
}

interface UserSkill {
  name: string;
  type: 'known' | 'needed';
}

export default function SortControls({
  isAuthenticated,
  sortBy,
  setSortBy,
  userSkills,
}: {
  isAuthenticated: boolean;
  sortBy: string;
  setSortBy: (sortBy: string) => void;
  userSkills?: UserSkill[];
}) {
  const [prevAuth, setPrevAuth] = useState(isAuthenticated);

  const sortOptions: SortOption[] = [
    { id: 'recent', label: 'Most Recent', requiresAuth: false },
    { id: 'alphabetical', label: 'Alphabetical (A-Z)', requiresAuth: false },
    {
      id: 'recommended',
      label: 'Recommended',
      requiresAuth: true,
    },
    { id: 'skill-match', label: 'Skill Exchange', requiresAuth: true },
  ];

  // Update sortBy ONLY when auth state changes
  useEffect(() => {
    // Only run if auth state actually changed
    if (prevAuth !== isAuthenticated) {
      if (!isAuthenticated && ['recommended', 'skill-match'].includes(sortBy)) {
        // User logged out while on auth-required sort -> switch to recent
        setSortBy('recent');
      } else if (isAuthenticated && !prevAuth) {
        // User just logged in -> switch to recommended
        setSortBy('recommended');
      }
      setPrevAuth(isAuthenticated);
    }
  }, [isAuthenticated, sortBy, prevAuth, setSortBy]);

  // Get the label for the currently selected option (without subtitle)
  const selectedOption = sortOptions.find((opt) => opt.id === sortBy);
  const selectedLabel = selectedOption?.label || 'Select...';

  // Get popover content for each sort type
  const getSortDescription = () => {
    switch (sortBy) {
      case 'recent':
        return (
          <div className='space-y-2'>
            <h4 className='font-semibold'>Most Recent</h4>
            <p className='text-sm text-muted-foreground'>
              Profiles are sorted by join date, showing the newest members
              first.
            </p>
          </div>
        );
      case 'alphabetical':
        return (
          <div className='space-y-2'>
            <h4 className='font-semibold'>Alphabetical (A-Z)</h4>
            <p className='text-sm text-muted-foreground'>
              Profiles are sorted alphabetically by display name or first name.
            </p>
          </div>
        );
      case 'recommended':
        return (
          <div className='space-y-2'>
            <h4 className='font-semibold'>
              Why are these profiles recommended?
            </h4>
            <p className='text-sm text-muted-foreground'>
              Profiles are ranked using a normalized match score (0-100%) based
              on:
            </p>
            <ul className='list-inside list-disc space-y-1 text-sm text-muted-foreground'>
              <li>
                <span className='font-medium'>Shared Skills (40%)</span> -
                Skills both of you have marked as &ldquo;known&rdquo;
              </li>
              <li>
                <span className='font-medium'>Complementary Skills (30%)</span>{' '}
                - Mutual skill exchange opportunities
              </li>
              <li>
                <span className='font-medium'>Industry Overlap (20%)</span> -
                Shared industries and sectors
              </li>
              <li>
                <span className='font-medium'>Employment Match (10%)</span> -
                Similar current job sectors
              </li>
            </ul>
            <p className='mt-2 text-xs italic text-muted-foreground'>
              Each component is capped to ensure balanced scoring across all
              factors.
            </p>
          </div>
        );
      case 'skill-match':
        return (
          <div className='space-y-2'>
            <h4 className='font-semibold'>Skill Exchange Matches</h4>
            <p className='text-sm text-muted-foreground'>
              Showing profiles for mutual skill exchange opportunities.
            </p>
            {userSkills && userSkills.length > 0 ? (
              <>
                <div className='mt-3 space-y-2'>
                  <p className='text-xs font-medium text-green-700'>
                    Your Known Skills (that others need):
                  </p>
                  <div className='flex flex-wrap gap-1'>
                    {userSkills
                      .filter((s) => s.type === 'known')
                      .slice(0, 5)
                      .map((skill, idx) => (
                        <span
                          key={idx}
                          className='rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700'
                        >
                          {skill.name}
                        </span>
                      ))}
                    {userSkills.filter((s) => s.type === 'known').length >
                      5 && (
                      <span className='text-xs text-muted-foreground'>
                        +
                        {userSkills.filter((s) => s.type === 'known').length -
                          5}{' '}
                        more
                      </span>
                    )}
                  </div>
                </div>
                <div className='mt-3 space-y-2'>
                  <p className='text-xs font-medium text-indigo-700'>
                    Skills You Need (that others have):
                  </p>
                  <div className='flex flex-wrap gap-1'>
                    {userSkills
                      .filter((s) => s.type === 'needed')
                      .slice(0, 5)
                      .map((skill, idx) => (
                        <span
                          key={idx}
                          className='rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700'
                        >
                          {skill.name}
                        </span>
                      ))}
                    {userSkills.filter((s) => s.type === 'needed').length >
                      5 && (
                      <span className='text-xs text-muted-foreground'>
                        +
                        {userSkills.filter((s) => s.type === 'needed').length -
                          5}{' '}
                        more
                      </span>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <p className='mt-3 text-sm italic text-muted-foreground'>
                No skills data available. Please update your profile.
              </p>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className='flex items-center gap-2'>
      <Select value={sortBy} onValueChange={setSortBy}>
        <SelectTrigger className='w-[180px] gap-2'>
          <ArrowDownUp className='size-4' />
          <SelectValue placeholder={selectedLabel}>{selectedLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {sortOptions.map((option) => {
            const isDisabled = option.requiresAuth && !isAuthenticated;

            return (
              <TooltipProvider key={option.id}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>
                      <SelectItem value={option.id} disabled={isDisabled}>
                        <div className='flex items-center gap-2'>
                          {isDisabled && (
                            <Lock className='inline size-3 text-muted-foreground' />
                          )}
                          <div className='flex flex-col'>
                            <span
                              className={
                                isDisabled ? 'text-muted-foreground' : ''
                              }
                            >
                              {option.label}
                            </span>
                            {option.subtitle && (
                              <span className='text-xs text-muted-foreground'>
                                {option.subtitle}
                              </span>
                            )}
                          </div>
                        </div>
                      </SelectItem>
                    </div>
                  </TooltipTrigger>
                  {isDisabled && (
                    <TooltipContent>
                      <p>Sign in to unlock personalized recommendations</p>
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
            );
          })}
        </SelectContent>
      </Select>

      {/* Info Button - show for all sorts */}
      <TooltipProvider>
        <Tooltip>
          <Popover>
            <PopoverTrigger asChild>
              <TooltipTrigger asChild>
                <button
                  className='flex items-center justify-center rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground'
                  aria-label='Sort information'
                >
                  <Info className='size-4' />
                </button>
              </TooltipTrigger>
            </PopoverTrigger>
            <PopoverContent className='w-80'>
              {getSortDescription()}
            </PopoverContent>
          </Popover>
          <TooltipContent>
            <p>Learn more about this sort</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
