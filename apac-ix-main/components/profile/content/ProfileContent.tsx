'use client';

import { PublicProfile } from '@/lib/types/profile';
import { Card, CardContent } from '@/components/ui/card';
import { AboutSection } from './AboutSection';
import { SkillsContent } from './SkillsContent';
import { LanguagesSection } from './LanguagesSection';
import { WorkExperienceSection } from './WorkExperienceSection';
import { EducationSection } from './EducationSection';
import { CertificationsSection } from './CertificationsSection';

interface ProfileContentProps {
  profile: PublicProfile;
}

export function ProfileContent({ profile }: ProfileContentProps) {
  const hasContentData =
    profile.bio ||
    (profile.skills && profile.skills.length > 0) ||
    (profile.languagesSpoken && profile.languagesSpoken.length > 0) ||
    (profile.employmentHistory && profile.employmentHistory.length > 0) ||
    (profile.education && profile.education.length > 0) ||
    (profile.certifications && profile.certifications.length > 0);

  if (!hasContentData) {
    return null;
  }

  return (
    <Card className='w-full border border-gray-100 bg-white shadow-sm'>
      <CardContent className='space-y-8 p-8'>
        {/* About Section */}
        {profile.bio && <AboutSection bio={profile.bio} />}

        {/* Skills Section */}
        {profile.skills && profile.skills.length > 0 && (
          <SkillsContent skills={profile.skills} />
        )}

        {/* Languages Section */}
        {profile.languagesSpoken && profile.languagesSpoken.length > 0 && (
          <LanguagesSection languages={profile.languagesSpoken} />
        )}

        {/* Work Experience Section */}
        {profile.employmentHistory && profile.employmentHistory.length > 0 && (
          <WorkExperienceSection
            employmentHistory={profile.employmentHistory}
          />
        )}

        {/* Education Section */}
        {profile.education && profile.education.length > 0 && (
          <EducationSection education={profile.education} />
        )}

        {/* Certifications Section */}
        {profile.certifications && profile.certifications.length > 0 && (
          <CertificationsSection certifications={profile.certifications} />
        )}
      </CardContent>
    </Card>
  );
}
