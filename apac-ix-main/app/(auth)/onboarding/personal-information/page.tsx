import type { Metadata } from 'next';
import { PersonalInformationForm } from '@/components/onboarding/personal-info-form/PersonalInformationForm';

export const metadata: Metadata = {
  title: 'Personal Information | APAC Innovation Exchange',
  description:
    'Complete your personal information to join the APAC Innovation Exchange community.',
};

export default function PersonalInformationPage() {
  return <PersonalInformationForm />;
}
