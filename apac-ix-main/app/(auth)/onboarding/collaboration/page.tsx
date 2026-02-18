import type { Metadata } from 'next';
import { CollaborationForm } from '@/components/onboarding/collaboration-form/CollaborationForm';

export const metadata: Metadata = {
  title: 'Collaboration | APAC Innovation Exchange',
  description:
    'Define how you want to connect and collaborate with the APAC Innovation Exchange community.',
};

export default function CollaborationPage() {
  return <CollaborationForm />;
}
