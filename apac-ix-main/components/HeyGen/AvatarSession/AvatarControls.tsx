import { ToggleGroup, ToggleGroupItem } from '@radix-ui/react-toggle-group';
import React from 'react';

import { useVoiceChat } from '../logic/useVoiceChat';
import { Button } from '../Button';
import { useInterrupt } from '../logic/useInterrupt';
import { AudioInput } from './AudioInput';
import { TextInput } from './TextInput';

export const AvatarControls: React.FC = () => {
  const {
    isVoiceChatLoading,
    isVoiceChatActive,
    startVoiceChat,
    stopVoiceChat,
  } = useVoiceChat();
  const { interrupt } = useInterrupt();

  return (
    <div className='relative flex w-full flex-col items-center gap-3'>
      <ToggleGroup
        className={`rounded-lg p-1 ${isVoiceChatLoading ? 'opacity-50' : ''}`}
        disabled={isVoiceChatLoading}
        type='single'
        value={isVoiceChatActive || isVoiceChatLoading ? 'voice' : 'text'}
        onValueChange={(value) => {
          if (value === 'voice' && !isVoiceChatActive && !isVoiceChatLoading) {
            void startVoiceChat();
          } else if (
            value === 'text' &&
            isVoiceChatActive &&
            !isVoiceChatLoading
          ) {
            stopVoiceChat();
          }
        }}
      >
        <ToggleGroupItem
          className='w-[90px] rounded-lg p-2 text-center text-sm data-[state=on]:bg-zinc-400'
          value='voice'
        >
          Voice Chat
        </ToggleGroupItem>
        <ToggleGroupItem
          className='w-[90px] rounded-lg p-2 text-center text-sm data-[state=on]:bg-zinc-400'
          value='text'
        >
          Text Chat
        </ToggleGroupItem>
      </ToggleGroup>
      {isVoiceChatActive || isVoiceChatLoading ? <AudioInput /> : <TextInput />}
      <div className='absolute right-3 top-[-70px]'>
        <Button className='!bg-zinc-700 !text-white' onClick={interrupt}>
          Interrupt
        </Button>
      </div>
    </div>
  );
};
