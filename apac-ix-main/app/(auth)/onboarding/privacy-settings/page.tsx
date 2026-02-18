import type { Metadata } from 'next';
import { PrivacySettingsForm } from '@/components/onboarding/privacy-settings-form/PrivacySettingsForm';

export const metadata: Metadata = {
  title: 'Privacy Settings | APAC Innovation Exchange',
  description:
    'Control your privacy settings and communication preferences on the APAC Innovation Exchange platform.',
};

export default function PrivacyPage() {
  return <PrivacySettingsForm />;
}
