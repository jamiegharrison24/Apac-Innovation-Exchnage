'use client';

import { ApiEmployment } from '@/lib/types/api.types';

interface WorkExperienceSectionProps {
  employmentHistory: ApiEmployment[];
}

export function WorkExperienceSection({
  employmentHistory,
}: WorkExperienceSectionProps) {
  if (!employmentHistory || employmentHistory.length === 0) {
    return null;
  }

  return (
    <>
      <div className='space-y-6'>
        <h2 className='text-sm font-semibold uppercase tracking-wider text-gray-600'>
          WORK EXPERIENCE
        </h2>
        <div className='space-y-8'>
          {employmentHistory.map((experience, index) => (
            <div key={index} className='group relative'>
              {/* Timeline line - only show if not the last item */}
              {index < employmentHistory.length - 1 && (
                <div className='absolute left-3 top-8 h-full w-px bg-gray-200'></div>
              )}

              <div className='flex gap-4'>
                {/* Timeline dot */}
                <div className='mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-purple-200 bg-white transition-colors group-hover:border-purple-400'>
                  <div className='size-2 rounded-full bg-purple-600'></div>
                </div>

                {/* Experience content */}
                <div className='min-w-0 flex-1 pb-6'>
                  <div className='mb-2'>
                    <h3 className='text-lg font-semibold text-gray-900'>
                      {experience.jobTitle}
                    </h3>
                    <div className='mt-1 flex flex-wrap items-center gap-2'>
                      <span className='font-medium text-purple-600'>
                        {experience.company}
                      </span>
                      <span className='text-gray-400'>•</span>
                      <span className='text-sm text-gray-500'>
                        {experience.location}
                      </span>
                      <span className='text-gray-400'>•</span>
                      <span className='text-sm text-gray-500'>
                        {new Date(experience.startDate).getFullYear()} -{' '}
                        {experience.endDate
                          ? new Date(experience.endDate).getFullYear()
                          : 'Present'}
                      </span>
                    </div>
                  </div>
                  <p className='text-base leading-relaxed text-gray-700'>
                    {experience.description || ''}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className='h-px bg-gray-200'></div>
    </>
  );
}
