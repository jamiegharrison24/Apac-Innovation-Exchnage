'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Search, Plus, Sparkles, Target, Info } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { referenceDataApi } from '@/lib/api';
import { profileSkillSchema } from '@/components/profile-management/config/sections.config';
import type { UserSkill } from '@/components/profile-management/types';
import type { SkillFormData } from '@/components/profile-management/config/sections.config';
import type { ApiSkill } from '@/lib/types';

interface SkillsEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: SkillFormData) => Promise<void>;
  item?: UserSkill;
  loading?: boolean;
  error?: string;
  existingSkills: UserSkill[];
}

export function SkillsEditModal({
  open,
  onOpenChange,
  onSave,
  item,
  loading = false,
  error,
  existingSkills,
}: SkillsEditModalProps) {
  const [allSkills, setAllSkills] = useState<ApiSkill[]>([]);
  const [skillSearch, setSkillSearch] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string>('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [fetchingSkills, setFetchingSkills] = useState(false);

  const form = useForm<SkillFormData>({
    resolver: zodResolver(profileSkillSchema),
    defaultValues: {
      skillName: '',
      type: 'known',
    },
  });

  // Get current skill counts
  const knownSkills = existingSkills.filter((s) => s.type === 'known');
  const neededSkills = existingSkills.filter((s) => s.type === 'needed');
  const totalSkills = existingSkills.length;

  // Check if we're at limits
  const isAtTotalLimit = totalSkills >= 20;
  const isAtKnownLimit = knownSkills.length >= 10;
  const isAtNeededLimit = neededSkills.length >= 10;

  // Get existing skill names for duplicate check
  const existingSkillNames = useMemo(
    () => new Set(existingSkills.map((s) => s.skill.name.toLowerCase())),
    [existingSkills],
  );

  // Filter available skills
  const filteredSkills = allSkills.filter(
    (skill) =>
      skill.name.toLowerCase().includes(skillSearch.toLowerCase()) &&
      !existingSkillNames.has(skill.name.toLowerCase()),
  );

  // Fetch all skills when modal opens
  useEffect(() => {
    if (open && allSkills.length === 0) {
      const fetchSkills = async () => {
        setFetchingSkills(true);
        try {
          const response = await referenceDataApi.getAllSkills();
          if (response.success) {
            setAllSkills(response.data || []);
          }
        } catch (error) {
          console.error('Failed to fetch skills:', error);
        } finally {
          setFetchingSkills(false);
        }
      };

      void fetchSkills();
    }
  }, [open, allSkills.length]);

  // Reset form when modal opens/closes or item changes
  useEffect(() => {
    if (open) {
      if (item) {
        form.reset({
          skillName: item.skill.name,
          type: item.type,
        });
        setSelectedSkill(item.skill.name);
      } else {
        form.reset({
          skillName: '',
          type: 'known',
        });
        setSelectedSkill('');
      }
      setSkillSearch('');
      setShowDropdown(false);
    }
  }, [open, item, form]);

  const selectSkill = (skillName: string) => {
    setSelectedSkill(skillName);
    form.setValue('skillName', skillName);
    setSkillSearch('');
    setShowDropdown(false);
  };

  const handleSubmit = async (data: SkillFormData) => {
    // Check limits before saving
    if (!item) {
      // Adding new skill
      if (isAtTotalLimit) return;
      if (data.type === 'known' && isAtKnownLimit) return;
      if (data.type === 'needed' && isAtNeededLimit) return;

      // Check for duplicates
      if (existingSkillNames.has(data.skillName.toLowerCase())) {
        form.setError('skillName', {
          message: 'This skill is already in your list',
        });
        return;
      }
    }

    await onSave(data);
  };

  const watchedType = form.watch('type');
  const isTypeDisabled = (type: 'known' | 'needed') => {
    if (item) return false; // Editing existing skill - allow type change
    if (isAtTotalLimit) return true;
    if (type === 'known' && isAtKnownLimit) return true;
    if (type === 'needed' && isAtNeededLimit) return true;
    return false;
  };

  const isSkillInputDisabled =
    isAtTotalLimit ||
    (!!item && existingSkillNames.has(item.skill.name.toLowerCase()));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md'>
        <DialogHeader>
          <DialogTitle>{item ? 'Edit Skill' : 'Add Skill'}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void form.handleSubmit(handleSubmit)(e);
            }}
            className='space-y-4'
          >
            {/* Error Alert */}
            {error && (
              <Alert variant='destructive'>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Limit warning */}
            {(totalSkills >= 16 || isAtKnownLimit || isAtNeededLimit) &&
              !item && (
                <Alert className='border-orange-200 bg-orange-50'>
                  <Info className='size-4 text-orange-600' />
                  <AlertDescription className='text-orange-700'>
                    {isAtTotalLimit
                      ? "You've reached the maximum of 20 skills (10 known + 10 needed)."
                      : isAtKnownLimit && isAtNeededLimit
                        ? "You've reached the limit for both skill types."
                        : isAtKnownLimit
                          ? "You've reached the limit for 'known' skills (10/10). You can still add 'needed' skills."
                          : isAtNeededLimit
                            ? "You've reached the limit for 'needed' skills (10/10). You can still add 'known' skills."
                            : `You can add ${20 - totalSkills} more skills. ${!isAtKnownLimit ? `${10 - knownSkills.length} known, ` : ''}${!isAtNeededLimit ? `${10 - neededSkills.length} needed` : ''}.`}
                  </AlertDescription>
                </Alert>
              )}

            {/* Skill Name Field */}
            <FormField
              control={form.control}
              name='skillName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Skill / Technology Name</FormLabel>
                  <FormControl>
                    <div className='relative'>
                      <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400' />
                      <Input
                        {...field}
                        placeholder={
                          isAtTotalLimit
                            ? 'Maximum skills reached (20/20)'
                            : isSkillInputDisabled
                              ? 'This skill is already selected'
                              : 'Search for a skill or type custom name...'
                        }
                        value={skillSearch || selectedSkill || field.value}
                        onChange={(e) => {
                          const value = e.target.value;
                          setSkillSearch(value);
                          setSelectedSkill('');
                          field.onChange(value);
                          setShowDropdown(true);
                        }}
                        onFocus={() =>
                          !isSkillInputDisabled && setShowDropdown(true)
                        }
                        disabled={isSkillInputDisabled || loading}
                        className='pl-9 disabled:cursor-not-allowed disabled:opacity-50'
                      />

                      {/* Dropdown */}
                      {showDropdown &&
                        !isSkillInputDisabled &&
                        (skillSearch || selectedSkill) &&
                        !fetchingSkills && (
                          <div className='absolute top-full z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg'>
                            {filteredSkills.length > 0
                              ? // Show matching skills from database
                                filteredSkills.slice(0, 10).map((skill) => (
                                  <button
                                    key={skill.id}
                                    type='button'
                                    onClick={() => selectSkill(skill.name)}
                                    className='flex w-full items-start justify-between px-4 py-3 text-left hover:bg-gray-50'
                                  >
                                    <div className='flex-1'>
                                      <div className='text-sm font-medium'>
                                        {skill.name}
                                      </div>
                                    </div>
                                  </button>
                                ))
                              : // Show option to add custom skill when no matches found
                                skillSearch.trim() && (
                                  <button
                                    type='button'
                                    onClick={() =>
                                      selectSkill(skillSearch.trim())
                                    }
                                    className='flex w-full items-center justify-between border-t border-gray-100 px-4 py-2 text-left hover:bg-gray-50'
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
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Skill Type Field */}
            <FormField
              control={form.control}
              name='type'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Skill Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={loading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select skill type' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem
                        value='known'
                        disabled={isTypeDisabled('known')}
                        className={isTypeDisabled('known') ? 'opacity-50' : ''}
                      >
                        <div className='flex items-center gap-2'>
                          <Sparkles className='size-3 text-purple-600' />I have
                          this skill
                          {!item && ` (${knownSkills.length}/10)`}
                        </div>
                      </SelectItem>
                      <SelectItem
                        value='needed'
                        disabled={isTypeDisabled('needed')}
                        className={isTypeDisabled('needed') ? 'opacity-50' : ''}
                      >
                        <div className='flex items-center gap-2'>
                          <Target className='size-3 text-blue-600' />I want to
                          learn this skill
                          {!item && ` (${neededSkills.length}/10)`}
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Form Actions */}
            <div className='flex justify-end gap-3 pt-4'>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type='submit'
                disabled={
                  loading ||
                  isAtTotalLimit ||
                  (!item &&
                    ((watchedType === 'known' && isAtKnownLimit) ||
                      (watchedType === 'needed' && isAtNeededLimit)))
                }
                className='disabled:cursor-not-allowed disabled:opacity-50'
              >
                {loading ? 'Saving...' : item ? 'Save Changes' : 'Add Skill'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
