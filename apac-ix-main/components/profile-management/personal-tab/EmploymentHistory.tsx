'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Edit2,
  Calendar,
  X,
  Loader2,
  AlertCircle,
  Briefcase,
} from 'lucide-react';
import { PillTag } from '@/components/ui/custom/PillTags';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { useModal } from '@/components/profile-management/hooks/useModal';
import { BaseEditModal } from '@/components/profile-management/modals/BaseEditModal';
import {
  sectionConfigs,
  type EmploymentFormData,
} from '@/components/profile-management/config/sections.config';
import type { Employment } from '@/components/profile-management/types';
import { referenceDataApi } from '@/lib/api';
import type { SectionConfig } from '@/lib/types';
import { formatMonthYear } from '@/lib/utils/date';

export function EmploymentHistory() {
  const { data, addEmployment, updateEmployment, deleteEmployment } =
    useProfileStore();
  const { isOpen, editingItem, open, close } = useModal<Employment>();
  const [operationLoading, setOperationLoading] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [enhancedConfig, setEnhancedConfig] = useState<SectionConfig>(
    sectionConfigs.employment,
  );

  // Fetch employment industries from API
  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const response = await referenceDataApi.getEmploymentIndustries();
        if (response.success && response.data) {
          // Create enhanced config with API data
          const updatedConfig = {
            ...sectionConfigs.employment,
            fields: sectionConfigs.employment.fields.map((field) =>
              field.name === 'primaryIndustrySector'
                ? { ...field, options: response.data }
                : field,
            ),
          };
          setEnhancedConfig(updatedConfig);
        }
      } catch (error) {
        console.error('Failed to fetch employment industries:', error);
        // Keep the original config if API fails
      }
    };

    void fetchIndustries();
  }, []);

  // Get employment directly from store
  const employment = data.employmentHistory || [];
  const config = enhancedConfig;

  const handleAdd = () => {
    open();
  };

  const handleEdit = (item: Employment) => {
    open(item);
  };

  const handleSave = async (formData: EmploymentFormData) => {
    try {
      setApiError(null);

      // Check for duplicates (same company, job title, and start date)
      const isDuplicate = employment.some(
        (job) =>
          (!editingItem || job.id !== editingItem.id) &&
          job.company.toLowerCase() === formData.company.toLowerCase() &&
          job.jobTitle.toLowerCase() === formData.jobTitle.toLowerCase() &&
          job.startDate === formData.startDate,
      );

      if (isDuplicate) {
        setApiError(
          'This employment record already exists. Please check company, job title, and start date.',
        );
        return;
      }

      if (editingItem) {
        setOperationLoading(`update-${editingItem.id}`);
        const result = await updateEmployment(editingItem.id, formData);

        if (result.success) {
          close();
        } else {
          if (result.isAuthError) {
            setApiError('Session expired. Please log in again.');
          } else {
            setApiError(result.error || 'Failed to update employment');
          }
        }
      } else {
        setOperationLoading('create');
        const result = await addEmployment(formData);

        if (result.success) {
          close();
        } else {
          if (result.isAuthError) {
            setApiError('Session expired. Please log in again.');
          } else {
            setApiError(result.error || 'Failed to add employment');
          }
        }
      }
    } catch (error) {
      console.error('Employment save error:', error);
      setApiError('An unexpected error occurred. Please try again.');
    } finally {
      setOperationLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    setApiError(null);
    setOperationLoading(`delete-${id}`);

    const result = await deleteEmployment(id);

    if (!result.success) {
      setApiError(result.error || 'Failed to delete employment');
    }

    setOperationLoading(null);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className='rounded-lg bg-white p-6 shadow-sm'
      >
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='flex size-8 items-center justify-center rounded-lg bg-purple-100'>
              <Briefcase className='size-4 text-purple-600' />
            </div>
            <h2 className='text-lg font-semibold text-gray-900'>
              Employment History
            </h2>
          </div>
          <Button
            variant='ghost'
            onClick={handleAdd}
            disabled={operationLoading === 'create'}
            className='flex items-center gap-1 text-sm font-medium text-purple-600 transition-colors hover:text-purple-700'
          >
            {operationLoading === 'create' ? (
              <Loader2 className='size-4 animate-spin' />
            ) : (
              <Plus className='size-4' />
            )}
            Add
          </Button>
        </div>

        {/* Error Alert */}
        {apiError && (
          <Alert variant='destructive' className='mb-4'>
            <AlertCircle className='size-4' />
            <AlertDescription>{apiError}</AlertDescription>
          </Alert>
        )}

        <div className='space-y-4'>
          {employment.length === 0 ? (
            <div className='rounded-lg border-2 border-dashed border-gray-200 p-8 text-center'>
              <Briefcase className='mx-auto size-12 text-gray-400' />
              <h3 className='mt-4 text-lg font-medium text-gray-900'>
                No employment history yet
              </h3>
              <p className='mt-2 text-gray-600'>
                Add your work experience to showcase your professional
                background and expertise
              </p>
              <Button
                onClick={handleAdd}
                className='mt-4'
                disabled={operationLoading === 'create'}
              >
                {operationLoading === 'create' ? (
                  <>
                    <Loader2 className='mr-2 size-4 animate-spin' />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className='mr-2 size-4' />
                    Add Employment
                  </>
                )}
              </Button>
            </div>
          ) : (
            <AnimatePresence>
              {employment.map((job, index) => {
                const isDeleting = operationLoading === `delete-${job.id}`;
                const isUpdating = operationLoading === `update-${job.id}`;

                return (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className={`group relative rounded-lg border-l-2 border-gray-200 pb-4 pl-6 transition-colors last:pb-0 hover:bg-gray-50 ${
                      isDeleting || isUpdating ? 'opacity-50' : ''
                    }`}
                  >
                    <div className='absolute left-[-9px] top-0 size-4 rounded-full border-2 border-purple-600 bg-white' />

                    <div className='flex items-start justify-between'>
                      <div className='flex-1'>
                        <div className='mb-1 flex items-center gap-2'>
                          <h3 className='font-semibold text-gray-900'>
                            {job.jobTitle}
                          </h3>
                          {job.isCurrent && (
                            <PillTag
                              text='Current'
                              size='medium'
                              variant='secondary'
                              color='green'
                            />
                          )}
                        </div>

                        <p className='text-sm font-medium text-gray-700'>
                          {job.company}
                        </p>

                        <div className='mt-1 flex items-center gap-4 text-sm text-gray-500'>
                          <div className='flex items-center gap-1'>
                            <Calendar className='size-3' />
                            <span>
                              {formatMonthYear(job.startDate)} -{' '}
                              {job.endDate
                                ? formatMonthYear(job.endDate)
                                : 'Present'}{' '}
                              • {job.location}
                            </span>
                          </div>
                        </div>

                        <p className='mt-2 text-sm leading-relaxed text-gray-600'>
                          {job.description}
                        </p>
                      </div>

                      <div className='flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100'>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => handleEdit(job)}
                          disabled={!!operationLoading}
                          className='bg-transparent p-3 text-gray-400 hover:bg-transparent hover:text-gray-600'
                          aria-label={`Edit ${job.jobTitle} position`}
                        >
                          {isUpdating ? (
                            <Loader2 className='size-4 animate-spin' />
                          ) : (
                            <Edit2 className='size-4' />
                          )}
                        </Button>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => void handleDelete(job.id)}
                          disabled={!!operationLoading}
                          className='bg-transparent p-3 text-gray-400 hover:bg-transparent hover:text-red-600'
                          aria-label={`Remove ${job.jobTitle} position`}
                        >
                          {isDeleting ? (
                            <Loader2 className='size-4 animate-spin' />
                          ) : (
                            <X className='size-4' />
                          )}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {employment.length > 0 && (
          <div className='mt-4 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-4'>
            <p className='text-sm text-gray-700'>
              <strong>Professional Journey:</strong> Your employment history
              showcases your career progression and industry expertise, helping
              potential partners understand your background and experience in
              cross-border collaborations.
            </p>
          </div>
        )}
      </motion.div>

      <BaseEditModal
        open={isOpen}
        onOpenChange={close}
        config={config}
        item={editingItem}
        onSave={(data) =>
          void handleSave(data as unknown as EmploymentFormData)
        }
        loading={
          operationLoading?.startsWith('update') ||
          operationLoading === 'create'
        }
      />
    </>
  );
}
