'use client';

interface AboutSectionProps {
  bio: string;
}

export function AboutSection({ bio }: AboutSectionProps) {
  if (!bio) {
    return null;
  }

  return (
    <>
      <div className='space-y-4'>
        <h2 className='text-sm font-semibold uppercase tracking-wider text-gray-600'>
          ABOUT
        </h2>
        <p className='text-base leading-relaxed text-gray-700'>{bio}</p>
      </div>

      {/* Divider */}
      <div className='h-px bg-gray-200'></div>
    </>
  );
}
