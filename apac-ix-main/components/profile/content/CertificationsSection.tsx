'use client';

import { Award } from 'lucide-react';
import { ApiCertification } from '@/lib/types/api.types';

interface CertificationsSectionProps {
  certifications: ApiCertification[];
}

export function CertificationsSection({
  certifications,
}: CertificationsSectionProps) {
  if (!certifications || certifications.length === 0) {
    return null;
  }

  return (
    <div className='space-y-6'>
      <h2 className='text-sm font-semibold uppercase tracking-wider text-gray-600'>
        CERTIFICATIONS
      </h2>
      <div className='grid gap-6 sm:grid-cols-2'>
        {certifications.map((certification, index) => (
          <div
            key={index}
            className='group flex gap-4 rounded-lg border border-gray-100 p-4 transition-colors hover:border-purple-200 hover:bg-purple-50/50'
          >
            {/* Award icon */}
            <div className='flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-purple-200 bg-white transition-colors group-hover:border-purple-400'>
              <Award className='size-5 text-purple-600' />
            </div>

            {/* Certification content */}
            <div className='min-w-0 flex-1'>
              <h3 className='mb-1 text-base font-semibold leading-tight text-gray-900'>
                {certification.name}
              </h3>
              <div className='flex flex-wrap items-center gap-2 text-sm'>
                <span className='font-medium text-purple-600'>
                  {certification.issuer}
                </span>
                <span className='text-gray-400'>•</span>
                <span className='text-gray-500'>
                  {new Date(certification.issueDate).getFullYear()}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
