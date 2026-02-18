'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, RefreshCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils/ui';
import { Message } from '@/lib/types/chat/types';

interface ChatMessageProps {
  message: Message;
  onRetry: (messageId: string) => void;
}

export function ChatMessage({ message, onRetry }: ChatMessageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={cn(
        'flex',
        message.role === 'user' ? 'justify-end' : 'justify-start',
      )}
    >
      <div
        className={cn(
          'max-w-[80%] rounded-2xl p-4 shadow-sm',
          message.role === 'user'
            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
            : 'border border-gray-200 bg-white text-gray-800',
        )}
      >
        <div className='break-words text-sm leading-relaxed md:text-base'>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ ...props }) => (
                <a
                  {...props}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='break-words text-blue-600 hover:underline'
                />
              ),
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>

        <div className='mt-1 flex items-center justify-end space-x-1'>
          <span className='text-xs opacity-70'>
            {(typeof message.timestamp === 'string'
              ? new Date(message.timestamp)
              : message.timestamp
            ).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          {message.role === 'user' && (
            <span className='ml-1'>
              {message.status === 'sending' && (
                <Loader2 className='size-3 animate-spin' data-testid='loader' />
              )}
              {message.status === 'sent' && (
                <CheckCircle2 className='size-3' data-testid='check-circle' />
              )}
              {message.status === 'error' && (
                <button
                  onClick={() => onRetry(message.id)}
                  className='flex items-center text-xs hover:underline'
                  aria-label='Retry sending message'
                >
                  <RefreshCcw className='mr-1 size-3' />
                  Retry
                </button>
              )}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
