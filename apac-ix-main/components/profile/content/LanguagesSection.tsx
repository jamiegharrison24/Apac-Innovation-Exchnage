'use client';

import {
  PillTagList,
  stringArrayToItems,
} from '@/components/ui/custom/PillTags';

interface LanguagesSectionProps {
  languages: string[];
}

export function LanguagesSection({ languages }: LanguagesSectionProps) {
  if (!languages || languages.length === 0) {
    return null;
  }

  return (
    <>
      <div className='space-y-4'>
        <h2 className='text-sm font-semibold uppercase tracking-wider text-gray-600'>
          LANGUAGES
        </h2>
        <PillTagList
          items={stringArrayToItems(languages)}
          size='medium'
          variant='secondary'
          color='purple'
          animate={false}
        />
      </div>

      {/* Divider */}
      <div className='h-px bg-gray-200'></div>
    </>
  );
}
