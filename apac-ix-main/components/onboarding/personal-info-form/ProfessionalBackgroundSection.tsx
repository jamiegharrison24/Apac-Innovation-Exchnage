'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFieldArray } from 'react-hook-form';
import {
  Plus,
  X,
  GraduationCap,
  Briefcase,
  CalendarIcon,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PillTag } from '@/components/ui/custom/PillTags';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { format } from 'date-fns';
import { referenceDataApi } from '@/lib/api';
import type {
  UseFormRegister,
  Control,
  FieldErrors,
  UseFormSetValue,
} from 'react-hook-form';
import type { OnboardingPersonalInfoFormData } from '@/components/onboarding/types';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface ProfessionalBackgroundSectionProps {
  register: UseFormRegister<OnboardingPersonalInfoFormData>;
  control: Control<OnboardingPersonalInfoFormData>;
  errors: FieldErrors<OnboardingPersonalInfoFormData>;
  setValue: UseFormSetValue<OnboardingPersonalInfoFormData>;
  watchedValues: OnboardingPersonalInfoFormData;
}

export function ProfessionalBackgroundSection({
  register,
  control,
  errors,
  setValue,
  watchedValues,
}: ProfessionalBackgroundSectionProps) {
  const [industrySectors, setIndustrySectors] = useState<string[]>([]);
  const [loadingIndustries, setLoadingIndustries] = useState(true);

  // Fetch employment industries from API
  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const response = await referenceDataApi.getEmploymentIndustries();
        if (response.success && response.data) {
          setIndustrySectors(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch industries:', error);
        // Fallback to basic industries if API fails
        setIndustrySectors([
          'Technology',
          'Finance',
          'Healthcare',
          'Education',
          'Manufacturing',
        ]);
      } finally {
        setLoadingIndustries(false);
      }
    };

    void fetchIndustries();
  }, []);

  const {
    fields: educationFields,
    append: appendEducation,
    remove: removeEducation,
  } = useFieldArray({
    control,
    name: 'education',
  });

  const {
    fields: employmentFields,
    append: appendEmployment,
    remove: removeEmployment,
  } = useFieldArray({
    control,
    name: 'employment',
  });

  const addEducation = () => {
    appendEducation({
      degree: '',
      institution: '',
      startDate: '',
      endDate: '',
      description: '',
      isCurrent: false,
    });
  };

  const addEmployment = () => {
    appendEmployment({
      company: '',
      jobTitle: '',
      location: '',
      primaryIndustrySector: '',
      startDate: '',
      endDate: '',
      description: '',
      isCurrent: false,
    });
  };

  return (
    <div className='space-y-8'>
      <Separator className='my-8' />

      <div>
        <h3 className='mb-4 text-lg font-medium text-gray-900'>
          Professional Background (Optional)
        </h3>
        <p className='mb-6 text-sm text-gray-600'>
          Share your education and employment history to help us connect you
          with relevant opportunities
        </p>
        <Alert className='mb-6 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50'>
          <Info className='size-4 text-purple-600' />
          <AlertDescription className='text-gray-700'>
            This section is optional. You can skip it and add your background
            later in your profile.
          </AlertDescription>
        </Alert>
      </div>

      {/* Education Section */}
      <div>
        <div className='mb-6'>
          <h4 className='flex items-center text-lg font-medium text-gray-900'>
            <GraduationCap className='mr-2 size-5' />
            Education
          </h4>
          <p className='text-sm text-gray-600'>
            Add your educational background, degrees, and certifications
          </p>
        </div>

        <div className='space-y-4'>
          <AnimatePresence>
            {educationFields.map((field, index) => (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='rounded-lg border border-gray-200 bg-gray-50 p-4'
              >
                <div className='mb-4 flex items-start justify-between'>
                  <PillTag
                    text={`Education ${index + 1}`}
                    size='medium'
                    variant='secondary'
                    color='purple'
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    onClick={() => removeEducation(index)}
                    className='text-red-600 hover:bg-red-50 hover:text-red-700'
                  >
                    <X className='size-4' />
                  </Button>
                </div>

                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  <div>
                    <Label className='text-sm font-medium text-gray-700'>
                      Degree <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      placeholder='Bachelor of Science, Master of Arts, etc.'
                      {...register(`education.${index}.degree`)}
                      className={`mt-1 ${
                        errors.education?.[index]?.degree
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                          : ''
                      }`}
                    />
                    <AnimatePresence>
                      {errors.education?.[index]?.degree && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className='mt-1 text-sm text-red-500'
                        >
                          {errors.education[index].degree.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <Label className='text-sm font-medium text-gray-700'>
                      Institution <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      placeholder='University or school name'
                      {...register(`education.${index}.institution`)}
                      className={`mt-1 ${
                        errors.education?.[index]?.institution
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                          : ''
                      }`}
                    />
                    <AnimatePresence>
                      {errors.education?.[index]?.institution && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className='mt-1 text-sm text-red-500'
                        >
                          {errors.education[index].institution.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <Label className='text-sm font-medium text-gray-700'>
                      Start Date <span className='text-red-500'>*</span>
                    </Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant='outline'
                          className={`mt-1 w-full justify-start text-left font-normal ${
                            errors.education?.[index]?.startDate
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                              : ''
                          }`}
                        >
                          <CalendarIcon className='mr-2 size-4' />
                          {watchedValues.education?.[index]?.startDate
                            ? format(
                                new Date(
                                  watchedValues.education[index].startDate,
                                ),
                                'PPP',
                              )
                            : 'Pick start date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className='w-auto p-0' align='start'>
                        <Calendar
                          mode='single'
                          selected={
                            watchedValues.education?.[index]?.startDate
                              ? new Date(
                                  watchedValues.education[index].startDate,
                                )
                              : undefined
                          }
                          onSelect={(date) => {
                            const fieldName =
                              `education.${index}.startDate` as const;
                            setValue(
                              fieldName,
                              date ? format(date, 'yyyy-MM-dd') : '',
                            );
                          }}
                          captionLayout='dropdown'
                          disabled={(date) => {
                            const now = new Date();
                            const minDate = new Date('1900-01-01');
                            return date > now || date < minDate;
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                    <AnimatePresence>
                      {errors.education?.[index]?.startDate && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className='mt-1 text-sm text-red-500'
                        >
                          {errors.education[index].startDate.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <Label className='text-sm font-medium text-gray-700'>
                      End Date
                    </Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant='outline'
                          className='mt-1 w-full justify-start text-left font-normal'
                          disabled={Boolean(
                            watchedValues.education?.[index]?.isCurrent,
                          )}
                        >
                          <CalendarIcon className='mr-2 size-4' />
                          {watchedValues.education?.[index]?.endDate &&
                          !watchedValues.education?.[index]?.isCurrent
                            ? format(
                                new Date(
                                  watchedValues.education[index].endDate,
                                ),
                                'PPP',
                              )
                            : watchedValues.education?.[index]?.isCurrent
                              ? 'Currently studying'
                              : 'Pick end date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className='w-auto p-0' align='start'>
                        <Calendar
                          mode='single'
                          selected={
                            watchedValues.education?.[index]?.endDate &&
                            !watchedValues.education?.[index]?.isCurrent
                              ? new Date(watchedValues.education[index].endDate)
                              : undefined
                          }
                          onSelect={(date) => {
                            const fieldName =
                              `education.${index}.endDate` as const;
                            setValue(
                              fieldName,
                              date ? format(date, 'yyyy-MM-dd') : '',
                            );
                          }}
                          captionLayout='dropdown'
                          disabled={(date) => {
                            const now = new Date();
                            const minDate = new Date('1900-01-01');
                            const startDate =
                              watchedValues.education?.[index]?.startDate;
                            if (startDate) {
                              const start = new Date(startDate);
                              return (
                                date > now || date < minDate || date <= start
                              );
                            }
                            return date > now || date < minDate;
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                    <AnimatePresence>
                      {errors.education?.[index]?.endDate && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className='mt-1 text-sm text-red-500'
                        >
                          {errors.education[index].endDate.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className='mt-4'>
                  <div className='flex items-center space-x-2'>
                    <Checkbox
                      id={`current-study-${index}`}
                      checked={Boolean(
                        watchedValues.education?.[index]?.isCurrent,
                      )}
                      onCheckedChange={(checked) => {
                        setValue(`education.${index}.isCurrent`, !!checked);
                        if (checked) {
                          setValue(`education.${index}.endDate`, '');
                        }
                      }}
                    />
                    <Label
                      htmlFor={`current-study-${index}`}
                      className='text-sm text-gray-700'
                    >
                      I am currently studying here
                    </Label>
                  </div>
                </div>

                <div className='mt-4'>
                  <Label className='text-sm font-medium text-gray-700'>
                    Description
                  </Label>
                  <Textarea
                    placeholder='Relevant coursework, achievements, or additional details...'
                    {...register(`education.${index}.description`)}
                    className={`mt-1 min-h-[80px] resize-none ${
                      errors.education?.[index]?.description
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                        : ''
                    }`}
                  />
                  <AnimatePresence>
                    {errors.education?.[index]?.description && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className='mt-1 text-sm text-red-500'
                      >
                        {errors.education[index].description.message}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <Button
            type='button'
            variant='outline'
            onClick={addEducation}
            className='flex w-full items-center gap-2'
          >
            <Plus className='size-4' />
            Add Education
          </Button>
        </div>
      </div>

      {/* Employment Section */}
      <div>
        <div className='mb-6'>
          <h4 className='flex items-center text-lg font-medium text-gray-900'>
            <Briefcase className='mr-2 size-5' />
            Employment History
          </h4>
          <p className='text-sm text-gray-600'>
            Add your work experience and professional background
          </p>
        </div>

        <div className='space-y-4'>
          <AnimatePresence>
            {employmentFields.map((field, index) => (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='rounded-lg border border-gray-200 bg-gray-50 p-4'
              >
                <div className='mb-4 flex items-start justify-between'>
                  <PillTag
                    text={`Job ${index + 1}`}
                    size='medium'
                    variant='secondary'
                    color='purple'
                  />
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    onClick={() => removeEmployment(index)}
                    className='text-red-600 hover:bg-red-50 hover:text-red-700'
                  >
                    <X className='size-4' />
                  </Button>
                </div>

                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  <div>
                    <Label className='text-sm font-medium text-gray-700'>
                      Company <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      placeholder='Company or organization name'
                      {...register(`employment.${index}.company`)}
                      className={`mt-1 ${
                        errors.employment?.[index]?.company
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                          : ''
                      }`}
                    />
                    <AnimatePresence>
                      {errors.employment?.[index]?.company && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className='mt-1 text-sm text-red-500'
                        >
                          {errors.employment[index].company.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <Label className='text-sm font-medium text-gray-700'>
                      Job Title <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      placeholder='Your role or position'
                      {...register(`employment.${index}.jobTitle`)}
                      className={`mt-1 ${
                        errors.employment?.[index]?.jobTitle
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                          : ''
                      }`}
                    />
                    <AnimatePresence>
                      {errors.employment?.[index]?.jobTitle && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className='mt-1 text-sm text-red-500'
                        >
                          {errors.employment[index].jobTitle.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <Label className='text-sm font-medium text-gray-700'>
                      Location
                    </Label>
                    <Input
                      placeholder='City, State/Country'
                      {...register(`employment.${index}.location`)}
                      className='mt-1'
                    />
                  </div>

                  <div>
                    <Label className='text-sm font-medium text-gray-700'>
                      Industry <span className='text-red-500'>*</span>
                    </Label>
                    {loadingIndustries ? (
                      <div className='mt-1 animate-pulse'>
                        <div className='h-10 rounded border bg-gray-200'></div>
                      </div>
                    ) : (
                      <Select
                        value={
                          watchedValues.employment?.[index]
                            ?.primaryIndustrySector || ''
                        }
                        onValueChange={(value) =>
                          setValue(
                            `employment.${index}.primaryIndustrySector`,
                            value,
                          )
                        }
                      >
                        <SelectTrigger
                          className={`mt-1 ${
                            errors.employment?.[index]?.primaryIndustrySector
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                              : ''
                          }`}
                        >
                          <SelectValue placeholder='Select industry' />
                        </SelectTrigger>
                        <SelectContent>
                          {industrySectors.map((industry) => (
                            <SelectItem key={industry} value={industry}>
                              {industry}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    <AnimatePresence>
                      {errors.employment?.[index]?.primaryIndustrySector && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className='mt-1 text-sm text-red-500'
                        >
                          {
                            errors.employment[index].primaryIndustrySector
                              .message
                          }
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <Label className='text-sm font-medium text-gray-700'>
                      Start Date <span className='text-red-500'>*</span>
                    </Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant='outline'
                          className={`mt-1 w-full justify-start text-left font-normal ${
                            errors.employment?.[index]?.startDate
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                              : ''
                          }`}
                        >
                          <CalendarIcon className='mr-2 size-4' />
                          {watchedValues.employment?.[index]?.startDate
                            ? format(
                                new Date(
                                  watchedValues.employment[index].startDate,
                                ),
                                'PPP',
                              )
                            : 'Pick start date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className='w-auto p-0' align='start'>
                        <Calendar
                          mode='single'
                          selected={
                            watchedValues.employment?.[index]?.startDate
                              ? new Date(
                                  watchedValues.employment[index].startDate,
                                )
                              : undefined
                          }
                          onSelect={(date) => {
                            const fieldName =
                              `employment.${index}.startDate` as const;
                            setValue(
                              fieldName,
                              date ? format(date, 'yyyy-MM-dd') : '',
                            );
                          }}
                          captionLayout='dropdown'
                          disabled={(date) => {
                            const now = new Date();
                            const minDate = new Date('1900-01-01');
                            return date > now || date < minDate;
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                    <AnimatePresence>
                      {errors.employment?.[index]?.startDate && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className='mt-1 text-sm text-red-500'
                        >
                          {errors.employment[index].startDate.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <Label className='text-sm font-medium text-gray-700'>
                      End Date
                    </Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant='outline'
                          className='mt-1 w-full justify-start text-left font-normal'
                          disabled={
                            watchedValues.employment?.[index]?.isCurrent
                          }
                        >
                          <CalendarIcon className='mr-2 size-4' />
                          {watchedValues.employment?.[index]?.endDate &&
                          !watchedValues.employment?.[index]?.isCurrent
                            ? format(
                                new Date(
                                  watchedValues.employment[index].endDate,
                                ),
                                'PPP',
                              )
                            : watchedValues.employment?.[index]?.isCurrent
                              ? 'Current position'
                              : 'Pick end date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className='w-auto p-0' align='start'>
                        <Calendar
                          mode='single'
                          selected={
                            watchedValues.employment?.[index]?.endDate &&
                            !watchedValues.employment?.[index]?.isCurrent
                              ? new Date(
                                  watchedValues.employment[index].endDate,
                                )
                              : undefined
                          }
                          onSelect={(date) => {
                            const fieldName =
                              `employment.${index}.endDate` as const;
                            setValue(
                              fieldName,
                              date ? format(date, 'yyyy-MM-dd') : '',
                            );
                          }}
                          captionLayout='dropdown'
                          disabled={(date) => {
                            const now = new Date();
                            const minDate = new Date('1900-01-01');
                            const startDate =
                              watchedValues.employment?.[index]?.startDate;
                            if (startDate) {
                              const start = new Date(startDate);
                              return (
                                date > now || date < minDate || date <= start
                              );
                            }
                            return date > now || date < minDate;
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                    <AnimatePresence>
                      {errors.employment?.[index]?.endDate && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className='mt-1 text-sm text-red-500'
                        >
                          {errors.employment[index].endDate.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className='mt-4'>
                  <div className='flex items-center space-x-2'>
                    <Checkbox
                      id={`current-${index}`}
                      checked={Boolean(
                        watchedValues.employment?.[index]?.isCurrent,
                      )}
                      onCheckedChange={(checked) => {
                        setValue(`employment.${index}.isCurrent`, !!checked);
                        if (checked) {
                          setValue(`employment.${index}.endDate`, '');
                        }
                      }}
                    />
                    <Label
                      htmlFor={`current-${index}`}
                      className='text-sm text-gray-700'
                    >
                      I currently work here
                    </Label>
                  </div>
                </div>

                <div className='mt-4'>
                  <Label className='text-sm font-medium text-gray-700'>
                    Description
                  </Label>
                  <Textarea
                    placeholder='Key responsibilities, achievements, or additional details...'
                    {...register(`employment.${index}.description`)}
                    className={`mt-1 min-h-[80px] resize-none ${
                      errors.employment?.[index]?.description
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                        : ''
                    }`}
                  />
                  <AnimatePresence>
                    {errors.employment?.[index]?.description && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className='mt-1 text-sm text-red-500'
                      >
                        {errors.employment[index].description.message}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <Button
            type='button'
            variant='outline'
            onClick={addEmployment}
            className='flex w-full items-center gap-2'
          >
            <Plus className='size-4' />
            Add Employment
          </Button>
        </div>
      </div>
    </div>
  );
}
