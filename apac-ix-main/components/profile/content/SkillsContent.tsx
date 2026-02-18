'use client';

import { ApiUserSkill } from '@/lib/types/api.types';
import {
  PillTagList,
  stringArrayToItems,
} from '@/components/ui/custom/PillTags';

interface SkillsContentProps {
  skills: ApiUserSkill[];
}

export function SkillsContent({ skills }: SkillsContentProps) {
  if (!skills || skills.length === 0) {
    return null;
  }

  const knownSkills = skills.filter((s) => s.type === 'known');
  const neededSkills = skills.filter((s) => s.type === 'needed');

  // Convert skills to string arrays for PillTagList
  const knownSkillNames = knownSkills.map((s) => s.skill.name);
  const neededSkillNames = neededSkills.map((s) => s.skill.name);

  return (
    <>
      <div className='space-y-6'>
        <h2 className='text-sm font-semibold uppercase tracking-wider text-gray-600'>
          SKILLS
        </h2>

        {/* Known Skills */}
        {knownSkills.length > 0 && (
          <div className='space-y-3'>
            <h3 className='text-sm font-medium text-gray-700'>Known Skills</h3>
            <PillTagList
              items={stringArrayToItems(knownSkillNames)}
              size='medium'
              variant='secondary'
              color='blue'
              animate={true}
            />
          </div>
        )}

        {/* Needed Skills */}
        {neededSkills.length > 0 && (
          <div className='space-y-3'>
            <h3 className='text-sm font-medium text-gray-700'>Needed Skills</h3>
            <PillTagList
              items={stringArrayToItems(neededSkillNames)}
              size='medium'
              variant='secondary'
              color='orange'
              animate={true}
            />
          </div>
        )}
      </div>

      {/* Divider */}
      <div className='h-px bg-gray-200'></div>
    </>
  );
}
