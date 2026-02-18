// components/chat/FloatingChatBot.tsx
'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, X, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ChatBot } from '@/components/chat/ChatBot';

export function FloatingChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
  const [showInitialAnimation, setShowInitialAnimation] = useState(false);

  // Show the initial animation after a delay
  useEffect(() => {
    // Check if the user has closed the chatbot recently
    const lastClosedTime = localStorage.getItem('chatbot_last_closed');

    if (lastClosedTime) {
      const timeSinceClosed = Date.now() - parseInt(lastClosedTime);
      // If closed within the last hour, don't show welcome popup
      if (timeSinceClosed < 3600000) {
        return; // Skip showing the animation
      }
    }

    // Show animation after a delay
    const timer = setTimeout(() => {
      setShowInitialAnimation(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Simulate new message notification when chat is closed
  useEffect(() => {
    if (!isOpen) {
      const timer = setInterval(() => {
        setHasUnreadMessages(true);
      }, 30000); // Every 30 seconds
      return () => clearInterval(timer);
    } else {
      // Clear unread indicator when chat is opened
      setHasUnreadMessages(false);
    }
  }, [isOpen]);

  // Handle toggling the chat open/closed
  const handleToggle = () => {
    setIsOpen(!isOpen);
    setHasUnreadMessages(false);
  };

  // Handle explicitly closing the chat
  const handleClose = () => {
    setIsOpen(false);
    // Store the close timestamp
    localStorage.setItem('chatbot_last_closed', Date.now().toString());
  };

  // Get a context-aware welcome message based on current page
  const getContextualWelcomeMessage = () => {
    // Check the current URL path to determine context
    const currentPath = window.location.pathname;

    if (currentPath.includes('/news')) {
      return `Hello! I'm your skills assistant.

I notice you're reading a news article. While I can't directly explain this specific article, I can help you learn about technical skills and business topics mentioned in it.

Try asking me about Frontend Development, Marketing, or other professional skills you'd like to explore.`;
    } else if (currentPath.includes('/reports')) {
      return `Hello! I'm your skills assistant.

I notice you're looking at a report. While I can't analyze this specific report, I can help you learn about technical skills and business concepts that might be relevant.

Try asking me about Business Strategy, Data Science, or other professional skills you're interested in.`;
    } else if (currentPath.includes('/events')) {
      return `Hello! I'm your skills assistant.

I notice you're viewing an event. While I can't provide details about this specific event, I can help you discover skills that might be valuable for networking or professional development.

Try asking me about topics like "Cross-cultural Communication" or "Presentation Skills".`;
    } else {
      return `Hello! I'm your skills assistant. I can help you find resources related to technical skills and business topics like:

- Frontend Development
- Marketing
- Business Strategy
- Machine Learning
- Cross-cultural Communication
        
Try asking me something like "I need help with Frontend Development" or "Can you recommend resources for Marketing?"`;
    }
  };

  return (
    <div className='fixed bottom-8 right-8 z-50'>
      <AnimatePresence>
        {showInitialAnimation && !isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            className='absolute bottom-full right-0 mb-4 max-w-xs rounded-lg bg-white p-4 shadow-lg'
            style={{ width: '240px', maxWidth: '90vw' }}
          >
            <p className='text-sm'>👋 Need help? I&apos;m here to assist!</p>
            <div className='absolute bottom-0 right-4 size-4 translate-y-1/2 rotate-45 bg-white' />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className='absolute bottom-full right-0 mb-4'
          >
            <div className='h-[600px] w-[400px] overflow-hidden rounded-lg border bg-white shadow-2xl'>
              <div className='flex items-center justify-between border-b bg-purple-50 p-4'>
                <h2 className='font-semibold text-purple-900'>
                  Skills Assistant
                </h2>
                <div className='flex items-center gap-2'>
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={handleToggle}
                    className='size-8 p-0'
                    aria-label='Minimize chat'
                  >
                    <Minimize2 className='size-4' />
                  </Button>
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={handleClose}
                    className='size-8 p-0 hover:bg-red-100 hover:text-red-600'
                    aria-label='Close chat'
                  >
                    <X className='size-4' />
                  </Button>
                </div>
              </div>

              <ChatBot welcomeMessage={getContextualWelcomeMessage()} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={handleToggle}
        className='relative rounded-full bg-purple-600 p-4 text-white shadow-lg transition-colors hover:bg-purple-700'
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        <MessageCircle className='size-6' />
        {hasUnreadMessages && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className='absolute -right-1 -top-1 size-3 rounded-full bg-red-500'
          />
        )}
      </motion.button>
    </div>
  );
}
