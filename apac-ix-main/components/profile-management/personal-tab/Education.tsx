'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Edit2,
  GraduationCap,
  Calendar,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BaseEditModal } from '@/components/profile-management/modals/BaseEditModal';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { useModal } from '@/components/profile-management/hooks/useModal';
import {
  sectionConfigs,
  type EducationFormData,
} from '@/components/profile-management/config/sections.config';
import type { Education } from '@/components/profile-management/types';
import { formatMonthYear } from '@/lib/utils/date';

export function Education() {
  const { data, addEducation, updateEducation, deleteEducation } =
    useProfileStore();
  const { isOpen, editingItem, open, close } = useModal<Education>();
  const [operationLoading, setOperationLoading] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Get education directly from store
  const education = data.education || [];
  const config = sectionConfigs.education;

  const handleAdd = () => {
    open();
  };

  const handleEdit = (item: Education) => {
    open(item);
  };

  const handleSave = async (formData: EducationFormData) => {
    try {
      setApiError(null);

      // Check for duplicates (same degree, institution, and start date)
      const isDuplicate = education.some(
        (edu) =>
          (!editingItem || edu.id !== editingItem.id) &&
          edu.degree.toLowerCase() === formData.degree.toLowerCase() &&
          edu.institution.toLowerCase() ===
            formData.institution.toLowerCase() &&
          edu.startDate === formData.startDate,
      );

      if (isDuplicate) {
        setApiError(
          'This education record already exists. Please check degree, institution, and start date.',
        );
        return;
      }

      if (editingItem) {
        setOperationLoading(`update-${editingItem.id}`);
        const result = await updateEducation(editingItem.id, formData);

        if (result.success) {
          close();
        } else {
          if (result.isAuthError) {
            setApiError('Session expired. Please log in again.');
          } else {
            setApiError(result.error || 'Failed to update education');
          }
        }
      } else {
        setOperationLoading('create');
        const result = await addEducation(formData);

        if (result.success) {
          close();
        } else {
          if (result.isAuthError) {
            setApiError('Session expired. Please log in again.');
          } else {
            setApiError(result.error || 'Failed to add education');
          }
        }
      }
    } catch (error) {
      console.error('Education save error:', error);
      setApiError('An unexpected error occurred. Please try again.');
    } finally {
      setOperationLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    setApiError(null);
    setOperationLoading(`delete-${id}`);

    const result = await deleteEducation(id);

    if (!result.success) {
      setApiError(result.error || 'Failed to delete education');
    }

    setOperationLoading(null);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className='rounded-lg bg-white p-6 shadow-sm'
      >
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='flex size-8 items-center justify-center rounded-lg bg-purple-100'>
              <GraduationCap className='size-4 text-purple-600' />
            </div>
            <h2 className='text-lg font-semibold text-gray-900'>Education</h2>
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
          {education.length === 0 ? (
            <div className='rounded-lg border-2 border-dashed border-gray-200 p-8 text-center'>
              <GraduationCap className='mx-auto size-12 text-gray-400' />
              <h3 className='mt-4 text-lg font-medium text-gray-900'>
                No education records yet
              </h3>
              <p className='mt-2 text-gray-600'>
                Add your educational background to showcase your academic
                achievements and qualifications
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
                    Add Education
                  </>
                )}
              </Button>
            </div>
          ) : (
            <AnimatePresence>
              {education.map((item, index) => {
                const isDeleting = operationLoading === `delete-${item.id}`;
                const isUpdating = operationLoading === `update-${item.id}`;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className={`group flex items-start justify-between rounded-lg bg-gray-50 p-4 transition-colors hover:bg-gray-100 ${
                      isDeleting || isUpdating ? 'opacity-50' : ''
                    }`}
                  >
                    <div className='flex-1'>
                      <h3 className='font-semibold text-gray-900'>
                        {item.degree}
                      </h3>
                      <p className='mt-1 text-sm text-gray-700'>
                        {item.institution}
                      </p>
                      <div className='mt-2 flex items-center gap-4 text-sm text-gray-500'>
                        <div className='flex items-center gap-1'>
                          <Calendar className='size-3' />
                          <span>
                            {formatMonthYear(item.startDate)} -{' '}
                            {item.endDate
                              ? formatMonthYear(item.endDate)
                              : 'Present'}
                          </span>
                        </div>
                      </div>
                      {item.description && (
                        <p className='mt-2 text-sm leading-relaxed text-gray-600'>
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className='flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100'>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => handleEdit(item)}
                        disabled={!!operationLoading}
                        className='bg-transparent p-3 text-gray-400 hover:bg-transparent hover:text-gray-600'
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
                        onClick={() => void handleDelete(item.id)}
                        disabled={!!operationLoading}
                        className='bg-transparent p-3 text-gray-400 hover:bg-transparent hover:text-red-600'
                        aria-label={`Remove ${item.degree} from ${item.institution}`}
                      >
                        {isDeleting ? (
                          <Loader2 className='size-4 animate-spin' />
                        ) : (
                          <X className='size-4' />
                        )}
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {education.length > 0 && (
          <div className='mt-4 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-4'>
            <p className='text-sm text-gray-700'>
              <strong>Academic Foundation:</strong> Your educational background
              demonstrates your knowledge base and academic achievements,
              providing credibility for international collaborations and
              research partnerships.
            </p>
          </div>
        )}
      </motion.div>

      <BaseEditModal
        open={isOpen}
        onOpenChange={close}
        config={config}
        item={editingItem}
        onSave={(data) => void handleSave(data as unknown as EducationFormData)}
        loading={
          operationLoading?.startsWith('update') ||
          operationLoading === 'create'
        }
      />
    </>
  );
}
