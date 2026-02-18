'use client';

import React, { useEffect, useCallback } from 'react';
import { useForm, type FieldValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PillTag } from '@/components/ui/custom/PillTags';
import type { SectionConfig, FieldConfig, BaseItem } from '@/lib/types';

type FormData = FieldValues;

interface BaseEditModalProps<
  T extends BaseItem | Record<string, unknown> = BaseItem,
  TFormData extends Record<string, unknown> = Record<string, unknown>,
> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: SectionConfig;
  item?: T | null;
  onSave: (data: TFormData) => void | Promise<void>;
  loading?: boolean;
}

interface EmploymentLike {
  jobTitle?: string;
  company?: string;
  location?: string;
  primaryIndustrySector?: string;
  isCurrent?: boolean;
  description?: string;
  startDate?: string;
  endDate?: string;
}

interface EducationLike {
  degree?: string;
  institution?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  isCurrent?: boolean;
}

export function BaseEditModal<
  T extends BaseItem | Record<string, unknown> = BaseItem,
  TFormData extends Record<string, unknown> = Record<string, unknown>,
>({
  open,
  onOpenChange,
  config,
  item,
  onSave,
  loading = false,
}: BaseEditModalProps<T, TFormData>) {
  const isEditing = !!item;

  // Transform item data to form data format if editing
  const getDefaultValues = useCallback((): FormData => {
    if (!item) {
      // Return default values for new item
      const defaults: FormData = {};
      config.fields.forEach((field) => {
        const fieldPath = field.name.split('.');
        const setValue = (
          obj: Record<string, unknown>,
          path: string[],
          value: unknown,
        ) => {
          if (path.length === 1) {
            obj[path[0]] = value;
          } else {
            if (!(path[0] in obj)) {
              obj[path[0]] = {};
            }
            setValue(
              obj[path[0]] as Record<string, unknown>,
              path.slice(1),
              value,
            );
          }
        };

        if (field.type === 'switch') {
          setValue(defaults, fieldPath, false);
        } else if (field.type === 'tags' || field.type === 'multiselect') {
          setValue(defaults, fieldPath, []);
        } else if (field.type === 'number') {
          setValue(defaults, fieldPath, 0);
        } else {
          setValue(defaults, fieldPath, '');
        }
      });
      return defaults;
    }

    // Transform existing item for editing
    const transformed: FormData = {};

    // Handle special cases based on section type
    if (config.id === 'employment' && item) {
      const employment = item as EmploymentLike;
      transformed.jobTitle = employment.jobTitle || '';
      transformed.company = employment.company || '';
      transformed.location = employment.location || '';
      transformed.primaryIndustrySector =
        employment.primaryIndustrySector || '';
      transformed.isCurrent = employment.isCurrent || false;
      transformed.description = employment.description || '';

      // Use date values directly (API already provides YYYY-MM-DD format)
      transformed.startDate = employment.startDate || '';
      transformed.endDate = employment.endDate || '';
    } else if (config.id === 'education' && item) {
      const education = item as EducationLike;

      transformed.degree = education.degree || '';
      transformed.institution = education.institution || '';
      // Use nullish coalescing to preserve false values
      transformed.isCurrent = education.isCurrent ?? false;
      transformed.description = education.description || '';
      transformed.startDate = education.startDate || '';
      transformed.endDate = education.endDate || '';
    } else {
      // For other sections, copy fields directly
      Object.assign(transformed, item);
    }

    return transformed;
  }, [item, config]);

  const form = useForm<FormData>({
    // @ts-expect-error - Zod schema uses unknown which is incompatible with resolver types
    resolver: zodResolver(config.validation),
    defaultValues: getDefaultValues(),
  });

  const {
    control,
    formState: { isSubmitting },
    reset,
    watch,
    setValue,
  } = form;

  // Watch all values for conditional fields
  const watchedValues = watch();

  // Reset form when modal opens/closes or item changes
  useEffect(() => {
    if (open) {
      const defaultValues = getDefaultValues();
      reset(defaultValues);
    }
  }, [open, reset, getDefaultValues, config.id]);

  const onSubmit = async (data: FormData): Promise<void> => {
    // Data is validated by Zod schema and matches the expected form data type
    await onSave(data as TFormData);
    // Note: The modal will only close if onSave succeeds
    // The parent component should handle closing via onOpenChange
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  // Render field using shadcn Form components
  const renderFormField = (fieldConfig: FieldConfig) => {
    const {
      name,
      label,
      type,
      placeholder,
      required,
      options,
      showIf,
      helperText,
      rows,
      min,
      max,
    } = fieldConfig;

    // Check if field should be shown
    if (showIf && !showIf(watchedValues)) {
      return null;
    }

    return (
      <FormField
        key={name}
        control={control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              {label}
              {required && <span className='ml-1 text-red-500'>*</span>}
            </FormLabel>
            <FormControl>
              {(() => {
                switch (type) {
                  case 'text':
                    return (
                      <Input
                        {...field}
                        placeholder={placeholder}
                        type={name.includes('Year') ? 'number' : 'text'}
                      />
                    );

                  case 'textarea':
                    return (
                      <Textarea
                        {...field}
                        placeholder={placeholder}
                        rows={rows || 3}
                      />
                    );

                  case 'select':
                    return (
                      <Select
                        value={String(field.value || '')}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue
                            placeholder={placeholder || `Select ${label}`}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {options?.map((option) => {
                            const value =
                              typeof option === 'string'
                                ? option
                                : option.value;
                            const optionLabel =
                              typeof option === 'string'
                                ? option
                                : option.label;
                            return (
                              <SelectItem key={value} value={value}>
                                {optionLabel}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    );

                  case 'switch':
                    return (
                      <div className='flex items-center space-x-2'>
                        <Switch
                          checked={Boolean(field.value)}
                          onCheckedChange={(checked) => {
                            field.onChange(checked);
                            // Clear end date when "current" is checked for employment or education
                            if (
                              (config.id === 'employment' ||
                                config.id === 'education') &&
                              name === 'isCurrent' &&
                              checked
                            ) {
                              setValue('endDate', '');
                            }
                          }}
                        />
                        <span className='text-sm'>{label}</span>
                      </div>
                    );

                  case 'number':
                    return (
                      <Input
                        {...field}
                        type='number'
                        min={min}
                        max={max}
                        placeholder={placeholder}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    );

                  case 'tags':
                    return (
                      <div className='space-y-2'>
                        <div className='flex flex-wrap gap-2'>
                          {(Array.isArray(field.value)
                            ? (field.value as string[])
                            : []
                          ).map((tag: string) => (
                            <PillTag
                              key={tag}
                              text={tag}
                              size='small'
                              variant='secondary'
                              color='purple'
                              onRemove={() => {
                                const currentTags = Array.isArray(field.value)
                                  ? (field.value as string[])
                                  : [];
                                const newTags = currentTags.filter(
                                  (t: string) => t !== tag,
                                );
                                field.onChange(newTags);
                              }}
                              animate
                            />
                          ))}
                        </div>
                        <Input
                          placeholder={
                            placeholder || 'Type and press Enter to add'
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const input = e.currentTarget;
                              const value = input.value.trim();
                              const currentTags = Array.isArray(field.value)
                                ? (field.value as string[])
                                : [];
                              if (value && !currentTags.includes(value)) {
                                field.onChange([...currentTags, value]);
                                input.value = '';
                              }
                            }
                          }}
                        />
                      </div>
                    );

                  case 'multiselect':
                    return (
                      <div className='space-y-3'>
                        <div className='grid max-h-48 grid-cols-2 gap-2 overflow-y-auto rounded-lg border p-3'>
                          {options?.map((option) => {
                            const value =
                              typeof option === 'string'
                                ? option
                                : option.value;
                            const optionLabel =
                              typeof option === 'string'
                                ? option
                                : option.label;
                            const currentValues = Array.isArray(field.value)
                              ? (field.value as string[])
                              : [];
                            const isSelected = currentValues.includes(value);

                            return (
                              <div
                                key={value}
                                className='flex items-center space-x-2'
                              >
                                <Checkbox
                                  id={`${name}-${value}`}
                                  checked={isSelected}
                                  onCheckedChange={(checked) => {
                                    const currentValues = Array.isArray(
                                      field.value,
                                    )
                                      ? (field.value as string[])
                                      : [];
                                    if (checked) {
                                      field.onChange([...currentValues, value]);
                                    } else {
                                      field.onChange(
                                        currentValues.filter(
                                          (v) => v !== value,
                                        ),
                                      );
                                    }
                                  }}
                                />
                                <label
                                  htmlFor={`${name}-${value}`}
                                  className='cursor-pointer text-sm font-normal'
                                >
                                  {optionLabel}
                                </label>
                              </div>
                            );
                          })}
                        </div>
                        <div className='flex flex-wrap gap-2'>
                          {(Array.isArray(field.value)
                            ? (field.value as string[])
                            : []
                          ).map((selectedValue: string) => (
                            <PillTag
                              key={selectedValue}
                              text={selectedValue}
                              size='small'
                              variant='secondary'
                              color='purple'
                              onRemove={() => {
                                const currentValues = Array.isArray(field.value)
                                  ? (field.value as string[])
                                  : [];
                                field.onChange(
                                  currentValues.filter(
                                    (v) => v !== selectedValue,
                                  ),
                                );
                              }}
                              animate
                            />
                          ))}
                        </div>
                      </div>
                    );

                  case 'date':
                    // Special logic for employment, education, and certification date fields
                    const isEmploymentSection = config.id === 'employment';
                    const isEducationSection = config.id === 'education';
                    const isCertificationSection =
                      config.id === 'certifications';
                    const isEndDate = name === 'endDate';
                    const isExpiryDate = name === 'expiryDate';
                    const isCurrent = Boolean(watchedValues.isCurrent);
                    const startDateValue =
                      typeof watchedValues.startDate === 'string'
                        ? watchedValues.startDate
                        : undefined;
                    const issueDateValue =
                      typeof watchedValues.issueDate === 'string'
                        ? watchedValues.issueDate
                        : undefined;

                    // Determine if end date should be disabled
                    const shouldDisableEndDate =
                      (isEmploymentSection || isEducationSection) &&
                      isEndDate &&
                      isCurrent;

                    // Determine placeholder text for current status
                    const getCurrentStatusText = () => {
                      if (isEmploymentSection && isEndDate && isCurrent)
                        return 'Current position';
                      if (isEducationSection && isEndDate && isCurrent)
                        return 'Currently studying';
                      return placeholder || 'Pick a date';
                    };

                    return (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant='outline'
                            className='w-full justify-start text-left font-normal'
                            disabled={shouldDisableEndDate}
                          >
                            <CalendarIcon className='mr-2 size-4' />
                            {field.value &&
                            typeof field.value === 'string' &&
                            !shouldDisableEndDate
                              ? format(new Date(field.value), 'PPP')
                              : getCurrentStatusText()}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className='w-auto p-0' align='start'>
                          <Calendar
                            mode='single'
                            selected={
                              field.value &&
                              typeof field.value === 'string' &&
                              !shouldDisableEndDate
                                ? new Date(field.value)
                                : undefined
                            }
                            onSelect={(date) => {
                              field.onChange(
                                date ? format(date, 'yyyy-MM-dd') : '',
                              );
                            }}
                            captionLayout='dropdown'
                            disabled={(date) => {
                              const now = new Date();
                              const minDate = new Date('1900-01-01');

                              // Basic date range validation
                              if (date > now || date < minDate) {
                                return true;
                              }

                              // Employment/Education: end date validation
                              if (
                                (isEmploymentSection || isEducationSection) &&
                                isEndDate &&
                                startDateValue &&
                                typeof startDateValue === 'string'
                              ) {
                                const startDate = new Date(startDateValue);
                                return date <= startDate;
                              }

                              // Certification: expiry date validation
                              if (
                                isCertificationSection &&
                                isExpiryDate &&
                                issueDateValue &&
                                typeof issueDateValue === 'string'
                              ) {
                                const issueDate = new Date(issueDateValue);
                                return date <= issueDate;
                              }

                              return false;
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                    );

                  default:
                    return <div>Unsupported field type: {type}</div>;
                }
              })()}
            </FormControl>
            <FormMessage />
            {helperText && (
              <p className='text-sm text-gray-500'>{helperText}</p>
            )}
          </FormItem>
        )}
      />
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-[600px]'>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? config.modalTitle.edit : config.modalTitle.add}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={(e) => void form.handleSubmit(onSubmit)(e)}
            className='space-y-4'
          >
            {config.fields.map(renderFormField)}

            <div className='flex justify-end gap-3 pt-4'>
              <Button type='button' variant='outline' onClick={handleClose}>
                Cancel
              </Button>
              <Button type='submit' disabled={isSubmitting || loading}>
                {isSubmitting || loading
                  ? 'Saving...'
                  : isEditing
                    ? 'Save Changes'
                    : 'Add'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
