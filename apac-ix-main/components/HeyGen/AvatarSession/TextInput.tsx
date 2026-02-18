import { TaskType, TaskMode } from '@heygen/streaming-avatar';
import React, { useCallback, useEffect, useState } from 'react';
import { usePrevious } from 'ahooks';

import { Select } from '../Select';
import { Button } from '../Button';
import { SendIcon } from '../Icons';
import { useTextChat } from '../logic/useTextChat';
import { Input } from '../Input';
import { useConversationState } from '../logic/useConversationState';

export const TextInput: React.FC = () => {
  const { sendMessage, sendMessageSync, repeatMessage, repeatMessageSync } =
    useTextChat();
  const { startListening, stopListening } = useConversationState();
  const [taskType, setTaskType] = useState<TaskType>(TaskType.TALK);
  const [taskMode, setTaskMode] = useState<TaskMode>(TaskMode.ASYNC);
  const [message, setMessage] = useState('');

  const handleSend = useCallback(() => {
    if (message.trim() === '') {
      return;
    }

    if (taskType === TaskType.TALK) {
      if (taskMode === TaskMode.SYNC) {
        void sendMessageSync(message);
      } else {
        void sendMessage(message);
      }
    } else {
      if (taskMode === TaskMode.SYNC) {
        void repeatMessageSync(message);
      } else {
        void repeatMessage(message);
      }
    }
    setMessage('');
  }, [
    taskType,
    taskMode,
    message,
    sendMessage,
    sendMessageSync,
    repeatMessage,
    repeatMessageSync,
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        void handleSend();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSend]);

  const previousText = usePrevious(message);

  useEffect(() => {
    if (!previousText && message) {
      startListening();
    } else if (previousText && !message) {
      stopListening();
    }
  }, [message, previousText, startListening, stopListening]);

  return (
    <div className='flex w-full flex-row items-end gap-2'>
      <Select
        isSelected={(option) => option === taskType}
        options={Object.values(TaskType)}
        renderOption={(option) => option.toUpperCase()}
        value={taskType.toUpperCase()}
        onSelect={setTaskType}
      />
      <Select
        isSelected={(option) => option === taskMode}
        options={Object.values(TaskMode)}
        renderOption={(option) => option.toUpperCase()}
        value={taskMode.toUpperCase()}
        onSelect={setTaskMode}
      />
      <Input
        className='min-w-[500px]'
        placeholder={`Type something for the avatar to ${taskType === TaskType.REPEAT ? 'repeat' : 'respond'}...`}
        value={message}
        onChange={setMessage}
      />
      <Button className='!p-2' onClick={() => void handleSend()}>
        <SendIcon size={20} />
      </Button>
    </div>
  );
};
