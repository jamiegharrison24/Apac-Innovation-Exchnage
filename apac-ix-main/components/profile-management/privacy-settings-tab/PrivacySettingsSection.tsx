'use client';

import { PrivacyControlSection } from './PrivacyControlSection';
import { CommunicationPreferencesSection } from './CommunicationPreferencesSection';

export function PrivacySettingsSection() {
  return (
    <div className='space-y-6'>
      <PrivacyControlSection />
      <CommunicationPreferencesSection />
    </div>
  );
}
