'use client';

import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

export interface SelectedSkill {
  name: string;
  type: 'known' | 'needed';
}

interface ActiveFilterChipsProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedSkills: SelectedSkill[];
  setSelectedSkills: (skills: SelectedSkill[]) => void;
  selectedGeographies: string[];
  setSelectedGeographies: (geographies: string[]) => void;
  selectedLanguages: string[];
  setSelectedLanguages: (languages: string[]) => void;
  selectedIndustries: string[];
  setSelectedIndustries: (industries: string[]) => void;
  availability: string;
  setAvailability: (availability: string) => void;
}

export default function ActiveFilterChips({
  searchQuery,
  setSearchQuery,
  selectedSkills,
  setSelectedSkills,
  selectedGeographies,
  setSelectedGeographies,
  selectedLanguages,
  setSelectedLanguages,
  selectedIndustries,
  setSelectedIndustries,
  availability,
  setAvailability,
}: ActiveFilterChipsProps) {
  const handleRemoveSkill = (skillName: string) => {
    setSelectedSkills(selectedSkills.filter((s) => s.name !== skillName));
  };

  const handleRemoveGeography = (geography: string) => {
    setSelectedGeographies(selectedGeographies.filter((g) => g !== geography));
  };

  const handleRemoveLanguage = (language: string) => {
    setSelectedLanguages(selectedLanguages.filter((l) => l !== language));
  };

  const handleRemoveIndustry = (industry: string) => {
    setSelectedIndustries(selectedIndustries.filter((i) => i !== industry));
  };

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <span className='text-sm text-muted-foreground'>Active filters:</span>

      {/* Search Query Chip */}
      {searchQuery.trim() && (
        <Badge
          variant='secondary'
          className='flex items-center gap-1 border border-blue-300 bg-blue-100 text-blue-800'
        >
          <span>Search: &quot;{searchQuery}&quot;</span>
          <X
            className='ml-1 size-3 cursor-pointer hover:text-blue-900'
            onClick={() => setSearchQuery('')}
          />
        </Badge>
      )}

      {/* Skill Chips */}
      {selectedSkills.map((skill, index) => (
        <Badge
          key={index}
          variant='secondary'
          className={
            skill.type === 'known'
              ? 'flex items-center gap-1 border border-green-300 bg-green-100 text-green-800'
              : 'flex items-center gap-1 border border-indigo-300 bg-indigo-100 text-indigo-800'
          }
        >
          <span>
            {skill.type === 'known' ? 'Known' : 'Needed'}: {skill.name}
          </span>
          <X
            className={
              skill.type === 'known'
                ? 'ml-1 size-3 cursor-pointer hover:text-green-900'
                : 'ml-1 size-3 cursor-pointer hover:text-indigo-900'
            }
            onClick={() => handleRemoveSkill(skill.name)}
          />
        </Badge>
      ))}

      {/* Geography Chips */}
      {selectedGeographies.map((geography, index) => (
        <Badge
          key={index}
          variant='secondary'
          className='flex items-center gap-1 border border-blue-300 bg-blue-100 text-blue-800'
        >
          <span>Location: {geography}</span>
          <X
            className='ml-1 size-3 cursor-pointer hover:text-blue-900'
            onClick={() => handleRemoveGeography(geography)}
          />
        </Badge>
      ))}

      {/* Language Chips */}
      {selectedLanguages.map((language, index) => (
        <Badge
          key={index}
          variant='secondary'
          className='flex items-center gap-1 border border-purple-300 bg-purple-100 text-purple-800'
        >
          <span>Language: {language}</span>
          <X
            className='ml-1 size-3 cursor-pointer hover:text-purple-900'
            onClick={() => handleRemoveLanguage(language)}
          />
        </Badge>
      ))}

      {/* Industry Chips */}
      {selectedIndustries.map((industry, index) => (
        <Badge
          key={index}
          variant='secondary'
          className='flex items-center gap-1 border border-amber-300 bg-amber-100 text-amber-800'
        >
          <span>Industry: {industry}</span>
          <X
            className='ml-1 size-3 cursor-pointer hover:text-amber-900'
            onClick={() => handleRemoveIndustry(industry)}
          />
        </Badge>
      ))}

      {/* Availability Chip */}
      {availability !== 'all' && (
        <Badge
          variant='secondary'
          className={
            availability === 'available'
              ? 'flex items-center gap-1 border border-green-300 bg-green-100 text-green-800'
              : availability === 'limited'
                ? 'flex items-center gap-1 border border-amber-300 bg-amber-100 text-amber-800'
                : 'flex items-center gap-1 border border-red-300 bg-red-100 text-red-800'
          }
        >
          <span>
            {availability === 'available'
              ? 'Available'
              : availability === 'limited'
                ? 'Limited'
                : 'Away'}
          </span>
          <X
            className={
              availability === 'available'
                ? 'ml-1 size-3 cursor-pointer hover:text-green-900'
                : availability === 'limited'
                  ? 'ml-1 size-3 cursor-pointer hover:text-amber-900'
                  : 'ml-1 size-3 cursor-pointer hover:text-red-900'
            }
            onClick={() => setAvailability('all')}
          />
        </Badge>
      )}
    </div>
  );
}
