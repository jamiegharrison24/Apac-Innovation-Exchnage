// components/events/EventAboutSection.tsx

/*
 * This component displays detailed information about the event, including
 * a description, key highlights, and community focus. It uses engaging animations
 * to draw attention to important information and enhance readability.
 */

'use client';

// Import
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils/ui';

// Types
interface EventAboutSectionProps {
  description: string;
  keyHighlights: string[];
  communityFocus: string[];
  className?: string;
}

// Create a motion version of the Card component
const MotionCard = motion.create(Card);

export default function EventAboutSection({
  description,
  keyHighlights = [],
  communityFocus = [],
  className,
}: EventAboutSectionProps) {
  return (
    <MotionCard
      className={cn('bg-white transition-all duration-300', className)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ boxShadow: '0 8px 30px rgba(186, 122, 255, 0.1)' }}
    >
      <CardContent className='p-6'>
        {/* Section Title with animated accent */}
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className='mb-4 flex items-center text-2xl font-bold text-gray-800'
        >
          <motion.span
            initial={{ height: 0 }}
            animate={{ height: '2rem' }}
            transition={{ duration: 0.3 }}
            className='mr-3 h-8 w-1 rounded-full bg-green-500'
          />
          About the Event
        </motion.h2>

        {/* Event Description */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className='prose prose-sm max-w-none text-gray-600 prose-p:mb-4 prose-ol:list-decimal prose-ul:list-disc'
          // If your HTML is already sanitized on the server, this is safe.
          // Otherwise, sanitize here before passing to dangerouslySetInnerHTML.
          dangerouslySetInnerHTML={{ __html: description }}
        />

        {/* Key Highlights and Community Focus Grid */}
        <div className='grid gap-6 md:grid-cols-2'>
          {/* Key Highlights Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 100 }}
            whileHover={{
              scale: 1.02,
              transition: { type: 'spring', stiffness: 300 },
            }}
            className='rounded-lg border-l-4 border-green-600 bg-green-50 p-4'
          >
            <h3 className='mb-2 font-semibold text-green-600'>
              Key Highlights
            </h3>
            <ul className='space-y-2'>
              {keyHighlights.map((highlight, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 100,
                    delay: index * 0.1,
                  }}
                  className='flex items-center'
                >
                  {/* Wrap text and chevron in a group for hover effects */}
                  <div className='group flex w-full cursor-pointer items-center'>
                    <ChevronRight className='mr-2 size-4 shrink-0 text-green-600 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-green-500' />
                    <span className='transition-colors duration-200 group-hover:text-green-500'>
                      {highlight}
                    </span>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Community Focus Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 100 }}
            whileHover={{
              scale: 1.02,
              transition: { type: 'spring', stiffness: 300 },
            }}
            className='rounded-lg border-l-4 border-[#8897FF] bg-blue-50 p-4'
          >
            <h3 className='mb-2 font-semibold text-[#8897FF]'>
              Community Focus
            </h3>
            <ul className='space-y-2'>
              {communityFocus.map((focus, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 100,
                    delay: index * 0.1,
                  }}
                  className='flex items-center'
                >
                  {/* Wrap text and chevron in a group for hover effects */}
                  <div className='group flex w-full cursor-pointer items-center'>
                    <ChevronRight className='mr-2 size-4 shrink-0 text-[#8897FF] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#6A7AFF]' />
                    <span className='transition-colors duration-200 group-hover:text-[#6A7AFF]'>
                      {focus}
                    </span>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
      </CardContent>
    </MotionCard>
  );
}
