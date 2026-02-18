import type { Metadata } from 'next';
import { ExpertiseInterestForm } from '@/components/onboarding/expertise-interest-form/ExpertiseInterestForm';

export const metadata: Metadata = {
  title: 'Expertise & Interest | APAC Innovation Exchange',
  description:
    'Share your skills and areas of innovation interest to help us connect you with relevant opportunities.',
};

export default function ExpertiseInterestPage() {
  return <ExpertiseInterestForm />;
}
