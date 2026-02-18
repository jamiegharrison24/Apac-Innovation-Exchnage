import React, { useEffect, useRef } from 'react';

import { useMessageHistory, MessageSender } from '../logic';

export const MessageHistory: React.FC = () => {
  const { messages } = useMessageHistory();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container || messages.length === 0) return;

    container.scrollTop = container.scrollHeight;
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className='flex max-h-[150px] w-[600px] flex-col gap-2 self-center overflow-y-auto p-2 text-white'
    >
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex max-w-[350px] flex-col gap-1 ${
            message.sender === MessageSender.CLIENT
              ? 'items-end self-end'
              : 'items-start self-start'
          }`}
        >
          <p className='text-xs text-zinc-400'>
            {message.sender === MessageSender.AVATAR ? 'Avatar' : 'You'}
          </p>
          <p className='text-sm'>{message.content}</p>
        </div>
      ))}
    </div>
  );
};
