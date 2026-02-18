// components/chat/ChatTypingIndicator.tsx
'use client';

import { motion } from 'framer-motion';

export function ChatTypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className='flex items-center space-x-2 text-gray-500'
    >
      <div className='flex space-x-1'>
        <div
          className='size-2 animate-bounce rounded-full bg-gray-400'
          style={{ animationDelay: '0ms' }}
        />
        <div
          className='size-2 animate-bounce rounded-full bg-gray-400'
          style={{ animationDelay: '150ms' }}
        />
        <div
          className='size-2 animate-bounce rounded-full bg-gray-400'
          style={{ animationDelay: '300ms' }}
        />
      </div>
      <span className='text-sm'>Assistant is typing...</span>
    </motion.div>
  );
}
