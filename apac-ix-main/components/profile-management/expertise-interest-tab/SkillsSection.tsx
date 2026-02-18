'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Code, X, Loader2, AlertCircle } from 'lucide-react';
import { PillTag } from '@/components/ui/custom/PillTags';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { SkillsEditModal } from '@/components/profile-management/modals/SkillsEditModal';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { useModal } from '@/components/profile-management/hooks/useModal';
import { type SkillFormData } from '@/components/profile-management/config/sections.config';
import type { UserSkill } from '@/components/profile-management/types';

export function SkillsSection() {
  const { data, addSkill, updateSkill, deleteSkill } = useProfileStore();
  const { isOpen, editingItem, open, close } = useModal<UserSkill>();
  const [operationLoading, setOperationLoading] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Provide default empty array if skills is undefined
  const skills = data.skills || [];

  const handleAdd = () => {
    setApiError(null);
    open();
  };

  const handleEdit = (item: UserSkill) => {
    setApiError(null);
    open(item);
  };

  const handleSave = async (formData: SkillFormData) => {
    setApiError(null);
    setOperationLoading(editingItem ? `update-${editingItem.id}` : 'create');

    const result = editingItem
      ? await updateSkill(editingItem.id, formData)
      : await addSkill(formData);

    if (result.success) {
      close();
    } else {
      setApiError(result.error || 'Failed to save skill');
    }

    setOperationLoading(null);
  };

  const handleDelete = async (id: string) => {
    setApiError(null);
    setOperationLoading(`delete-${id}`);

    const result = await deleteSkill(id);

    if (!result.success) {
      setApiError(result.error || 'Failed to delete skill');
    }

    setOperationLoading(null);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className='rounded-lg bg-white p-6 shadow-sm'
      >
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='flex size-8 items-center justify-center rounded-lg bg-purple-100'>
              <Code className='size-4 text-purple-600' />
            </div>
            <h2 className='text-lg font-semibold text-gray-900'>
              Skills & Technologies
            </h2>
          </div>
          <Button
            variant='ghost'
            onClick={handleAdd}
            disabled={operationLoading === 'create' || skills.length >= 20}
            className='flex items-center gap-1 text-sm font-medium text-purple-600 transition-colors hover:text-purple-700 disabled:cursor-not-allowed disabled:opacity-50'
          >
            {operationLoading === 'create' ? (
              <Loader2 className='size-4 animate-spin' />
            ) : (
              <Plus className='size-4' />
            )}
            Add Skill{' '}
            {skills.length >= 20 ? '(20/20)' : `(${skills.length}/20)`}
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
          {skills.length === 0 ? (
            <div className='rounded-lg border-2 border-dashed border-gray-200 p-8 text-center'>
              <Code className='mx-auto size-12 text-gray-400' />
              <h3 className='mt-4 text-lg font-medium text-gray-900'>
                No skills added yet
              </h3>
              <p className='mt-2 text-gray-600'>
                Add your technical skills and expertise areas (up to 20 skills)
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
                    Add Your First Skill
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className='grid gap-3'>
              <AnimatePresence>
                {skills.map((skill, index) => {
                  const isDeleting = operationLoading === `delete-${skill.id}`;
                  const isUpdating = operationLoading === `update-${skill.id}`;

                  return (
                    <motion.div
                      key={skill.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, scale: 0.95 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`group flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50 ${
                        isDeleting || isUpdating ? 'opacity-50' : ''
                      }`}
                    >
                      <div className='flex items-center gap-3'>
                        <div className='flex-1'>
                          <div className='flex items-center gap-2'>
                            <h3 className='font-medium text-gray-900'>
                              {skill.skill.name}
                            </h3>
                            <PillTag
                              text={
                                skill.type === 'known'
                                  ? 'I have this skill'
                                  : 'I want to learn'
                              }
                              size='medium'
                              variant='secondary'
                              color={skill.type === 'known' ? 'green' : 'blue'}
                            />
                          </div>
                        </div>
                      </div>

                      <div className='flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100'>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => handleEdit(skill)}
                          disabled={!!operationLoading}
                          className='bg-transparent p-3 text-gray-400 hover:bg-transparent hover:text-gray-600'
                          aria-label={`Edit ${skill.skill.name}`}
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
                          onClick={() => void handleDelete(skill.id)}
                          disabled={!!operationLoading}
                          className='bg-transparent p-3 text-gray-400 hover:bg-transparent hover:text-red-600'
                          aria-label={`Remove ${skill.skill.name}`}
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
            </div>
          )}
        </div>

        {skills.length > 0 && (
          <div className='mt-4 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-4'>
            <p className='text-sm text-gray-700'>
              <strong>Skill Matching ({skills.length}/20):</strong> Add skills
              that are relevant to cross-border collaboration between Australia
              and China.
              {skills.length >= 16 && (
                <span className='ml-2 font-medium text-orange-600'>
                  {skills.length >= 20
                    ? 'Maximum reached!'
                    : `${20 - skills.length} skills remaining.`}
                </span>
              )}
            </p>
          </div>
        )}
      </motion.div>

      <SkillsEditModal
        open={isOpen}
        onOpenChange={close}
        onSave={handleSave}
        item={editingItem || undefined}
        loading={
          operationLoading?.startsWith('update') ||
          operationLoading === 'create'
        }
        error={apiError || undefined}
        existingSkills={skills}
      />
    </>
  );
}
