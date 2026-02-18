'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Sparkles, Target, Shuffle, Info } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { PillTag } from '@/components/ui/custom/PillTags';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { ApiSkill, ApiSkillRequest } from '@/lib/types';
import type {
  UseFormSetValue,
  UseFormRegister,
  FieldErrors,
} from 'react-hook-form';
import { OnboardingExpertiseInterestFormData } from '@/components/onboarding/types';

interface SkillsSectionProps {
  skills: ApiSkillRequest[];
  allSkills: ApiSkill[];
  register: UseFormRegister<OnboardingExpertiseInterestFormData>;
  setValue: UseFormSetValue<OnboardingExpertiseInterestFormData>;
  errors: FieldErrors<OnboardingExpertiseInterestFormData>;
}

export function SkillsSection({
  skills,
  allSkills,
  register,
  setValue,
  errors,
}: SkillsSectionProps) {
  const [skillSearch, setSkillSearch] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string>('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [randomSeed, setRandomSeed] = useState(0); // For randomizing popular skills

  // Get randomized "popular" skills from all available skills
  const popularSkills = useMemo(() => {
    if (allSkills.length === 0) return [];

    // Create a seeded random function for consistent but randomized results
    const shuffled = [...allSkills].sort(
      () => 0.5 - Math.random() + randomSeed * 0.001,
    );

    // Take first 8-12 skills as "popular" and filter out already selected ones
    return shuffled
      .slice(0, 12)
      .filter((skill) => !skills.some((s) => s.skillName === skill.name))
      .slice(0, 8); // Show max 8 popular skills
  }, [allSkills, skills, randomSeed]);

  // Filter skills based on search
  const filteredSkills = allSkills.filter(
    (skill) =>
      skill.name.toLowerCase().includes(skillSearch.toLowerCase()) &&
      !skills.some((s) => s.skillName === skill.name),
  );

  const selectSkill = (skillName: string) => {
    setSelectedSkill(skillName);
    setSkillSearch('');
    setShowDropdown(false);
  };

  const addSkillWithType = (type: 'known' | 'needed') => {
    if (selectedSkill && !skills.some((s) => s.skillName === selectedSkill)) {
      // Check limits before adding
      const currentKnown = skills.filter((s) => s.type === 'known').length;
      const currentNeeded = skills.filter((s) => s.type === 'needed').length;

      if (type === 'known' && currentKnown >= 10) return;
      if (type === 'needed' && currentNeeded >= 10) return;
      if (skills.length >= 20) return;

      const updated = [...skills, { skillName: selectedSkill, type }];
      setValue('skills', updated);
      setSelectedSkill('');
    }
  };

  const quickAddSkill = (skillName: string, type: 'known' | 'needed') => {
    if (!skills.some((s) => s.skillName === skillName)) {
      // Check limits before adding
      const currentKnown = skills.filter((s) => s.type === 'known').length;
      const currentNeeded = skills.filter((s) => s.type === 'needed').length;

      if (type === 'known' && currentKnown >= 10) return;
      if (type === 'needed' && currentNeeded >= 10) return;
      if (skills.length >= 20) return;

      const updated = [...skills, { skillName, type }];
      setValue('skills', updated);
    }
  };

  const removeSkill = (skillName: string) => {
    const updated = skills.filter((s) => s.skillName !== skillName);
    setValue('skills', updated);
  };

  const shufflePopularSkills = () => {
    setRandomSeed((prev) => prev + 1);
  };

  // Group skills by type for display
  const knownSkills = skills.filter((s) => s.type === 'known');
  const neededSkills = skills.filter((s) => s.type === 'needed');

  return (
    <div className='space-y-6'>
      {/* Hidden field for form registration */}
      <input
        type='hidden'
        {...register('skills')}
        value={JSON.stringify(skills)}
      />

      <div>
        <h3 className='mb-4 text-lg font-medium text-gray-900'>
          Skills & Expertise
        </h3>
        <p className='mb-6 text-sm text-gray-600'>
          Add skills you have (known) or skills you&apos;re looking for in
          collaborators (needed)
        </p>

        {/* Form validation errors */}
        {errors.skills && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className='mb-4 rounded-md border border-red-200 bg-red-50 p-3'
          >
            <p className='text-sm text-red-600'>
              {errors.skills.message || 'Please check your skills selection'}
            </p>
          </motion.div>
        )}

        {/* Limit warning */}
        {skills.length >= 16 && (
          <Alert className='border-orange-200 bg-orange-50'>
            <Info className='size-4 text-orange-600' />
            <AlertDescription className='text-orange-700'>
              {skills.length >= 20
                ? "You've reached the maximum of 20 skills (10 known, 10 needed)."
                : `You can add ${20 - skills.length} more skills. ${10 - knownSkills.length > 0 ? `${10 - knownSkills.length} known, ` : ''}${10 - neededSkills.length > 0 ? `${10 - neededSkills.length} needed` : ''}.`}
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Skill Search and Selection */}
      <div className='space-y-4'>
        <Label className='text-sm font-medium text-gray-700'>
          Search and add skills
        </Label>

        <div className='flex gap-2'>
          <div className='relative flex-1'>
            <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400' />
            <Input
              type='text'
              placeholder={
                skills.length >= 20
                  ? 'Maximum skills reached (20/20)'
                  : 'Search for a skill...'
              }
              value={skillSearch || selectedSkill}
              onChange={(e) => {
                setSkillSearch(e.target.value);
                setSelectedSkill('');
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              disabled={skills.length >= 20}
              className='pl-9 disabled:cursor-not-allowed disabled:opacity-50'
            />

            {/* Dropdown */}
            {showDropdown && (skillSearch || selectedSkill) && (
              <div className='absolute top-full z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg'>
                {filteredSkills.length > 0
                  ? // Show matching skills from database
                    filteredSkills.slice(0, 10).map((skill) => (
                      <button
                        key={skill.id}
                        type='button'
                        onClick={() => selectSkill(skill.name)}
                        disabled={skills.length >= 20}
                        className='flex w-full items-center justify-between px-4 py-2 text-left hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50'
                      >
                        <span className='text-sm'>{skill.name}</span>
                      </button>
                    ))
                  : // Show option to add custom skill when no matches found
                    skillSearch.trim() && (
                      <button
                        type='button'
                        onClick={() => selectSkill(skillSearch.trim())}
                        disabled={skills.length >= 20}
                        className='flex w-full items-center justify-between border-t border-gray-100 px-4 py-2 text-left hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50'
                      >
                        <span className='text-sm'>
                          Add &ldquo;
                          <span className='font-medium'>
                            {skillSearch.trim()}
                          </span>
                          &rdquo; as custom skill
                        </span>
                        <Plus className='size-3 text-gray-400' />
                      </button>
                    )}
              </div>
            )}
          </div>

          {/* Add buttons */}
          {selectedSkill && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className='flex gap-2'
            >
              {/* Smart button logic: show available actions based on limits */}
              {knownSkills.length < 10 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type='button'
                        variant='outline'
                        size='sm'
                        onClick={() => addSkillWithType('known')}
                        className='flex items-center gap-1'
                      >
                        <Sparkles className='size-3' />I have this
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        Add as a skill you possess ({knownSkills.length}/10)
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              {neededSkills.length < 10 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type='button'
                        variant='outline'
                        size='sm'
                        onClick={() => addSkillWithType('needed')}
                        className='flex items-center gap-1'
                      >
                        <Target className='size-3' />I need this
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        Add as a skill you&apos;re looking for in collaborators
                        ({neededSkills.length}/10)
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Popular Skills Quick Selection */}
      {popularSkills.length > 0 && skills.length < 20 && (
        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <Label className='text-sm font-medium text-gray-700'>
              Popular skills - quick add
            </Label>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={shufflePopularSkills}
              className='flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700'
            >
              <Shuffle className='size-3' />
              Show different
            </Button>
          </div>
          <div className='grid grid-cols-1 gap-2 md:grid-cols-2'>
            {popularSkills.map((skill) => (
              <div key={skill.id} className='flex gap-1'>
                {/* Show "Have" button only if known skills not at limit */}
                {knownSkills.length < 10 && (
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => quickAddSkill(skill.name, 'known')}
                    className='h-8 flex-1 justify-start px-3 text-xs hover:border-purple-300 hover:bg-purple-50'
                  >
                    <Plus className='mr-1 size-3' />
                    {skill.name} (Have)
                  </Button>
                )}
                {/* Show "Need" button only if needed skills not at limit */}
                {neededSkills.length < 10 && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() => quickAddSkill(skill.name, 'needed')}
                          className={`h-8 px-2 text-xs hover:border-blue-300 hover:bg-blue-50 ${knownSkills.length >= 10 ? 'flex-1 justify-start px-3' : ''}`}
                        >
                          <Target className='size-3' />
                          {knownSkills.length >= 10 && ` ${skill.name} (Need)`}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Add as skill you&apos;re looking for</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Skills Display */}
      {skills.length > 0 && (
        <div className='space-y-4'>
          <Separator />

          {/* Known Skills */}
          {knownSkills.length > 0 && (
            <div>
              <div className='mb-2 flex items-center gap-2'>
                <Sparkles className='size-4 text-purple-600' />
                <span className='text-sm font-medium text-gray-700'>
                  Skills I have ({knownSkills.length}/10)
                </span>
              </div>
              <div className='flex flex-wrap gap-2'>
                <AnimatePresence>
                  {knownSkills.map((skill) => (
                    <motion.div
                      key={skill.skillName}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                    >
                      <PillTag
                        text={skill.skillName}
                        size='medium'
                        variant='secondary'
                        color='purple'
                        onRemove={() => removeSkill(skill.skillName)}
                        animate
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* Needed Skills */}
          {neededSkills.length > 0 && (
            <div>
              <div className='mb-2 flex items-center gap-2'>
                <Target className='size-4 text-blue-600' />
                <span className='text-sm font-medium text-gray-700'>
                  Skills I&apos;m looking for ({neededSkills.length}/10)
                </span>
              </div>
              <div className='flex flex-wrap gap-2'>
                <AnimatePresence>
                  {neededSkills.map((skill) => (
                    <motion.div
                      key={skill.skillName}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                    >
                      <PillTag
                        text={skill.skillName}
                        size='medium'
                        variant='secondary'
                        color='blue'
                        onRemove={() => removeSkill(skill.skillName)}
                        animate
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Helper text */}
      {skills.length === 0 && (
        <p className='text-center text-sm italic text-gray-500'>
          No skills added yet. Search above or use quick add buttons to get
          started. (0/20 skills)
        </p>
      )}
    </div>
  );
}
