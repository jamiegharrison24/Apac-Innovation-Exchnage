import React from 'react';
import { StartAvatarRequest } from '@heygen/streaming-avatar';

import { Select } from '../Select';

import { Field } from './Field';

import { STT_LANGUAGE_LIST } from '@/lib/data/chatbot-constants';

interface AvatarConfigProps {
  onConfigChange: (config: StartAvatarRequest) => void;
  config: StartAvatarRequest;
}

export const AvatarConfig: React.FC<AvatarConfigProps> = ({
  onConfigChange,
  config,
}) => {
  const onChange = <T extends keyof StartAvatarRequest>(
    key: T,
    value: StartAvatarRequest[T],
  ) => {
    onConfigChange({ ...config, [key]: value });
  };

  return (
    <div className='relative flex max-h-full w-[550px] flex-col gap-4 overflow-y-auto px-4 py-8'>
      <Field label='Language'>
        <Select
          isSelected={(option) => option.value === config.language}
          options={STT_LANGUAGE_LIST}
          renderOption={(option) => option.label}
          value={
            STT_LANGUAGE_LIST.find((option) => option.value === config.language)
              ?.label
          }
          onSelect={(option) => onChange('language', option.value)}
        />
      </Field>
    </div>
  );
};
