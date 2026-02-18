// components/events/EventSpeakersSection.tsx

/*
 * This component displays featured speakers for the event with their photos, names,
 * titles, and organizations. It features smooth animations to highlight each speaker
 * and provides links to their individual profile pages.
 */
'use client';

// Imports
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import UserInfo from '@/components/ui/UserInfo';
import { cn } from '@/lib/utils/ui';
import { motion, type Variants, type Transition } from 'framer-motion';

// Types
interface Speaker {
  id: string;
  name: string;
  title?: string;
  organization?: string;
  avatar: string;
  profileUrl?: string;
}

interface EventSpeakersSectionProps {
  speakers: Speaker[];
  className?: string;
  viewAllUrl?: string;
}

export default function EventSpeakersSection({
  speakers = [],
  className,
  viewAllUrl = '#',
}: EventSpeakersSectionProps) {
  // Animation variants
  const spring100: Transition = { type: 'spring', stiffness: 100 };
  const spring200: Transition = { type: 'spring', stiffness: 200 };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const speakerCardVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: spring100 },
    hover: {
      y: -8,
      boxShadow: '0 8px 30px rgba(186, 122, 255, 0.1)',
      transition: spring200,
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ boxShadow: '0 8px 30px rgba(186, 122, 255, 0.1)' }}
      className={cn(
        'rounded-lg border bg-card text-card-foreground shadow-sm transition-shadow duration-300 hover:shadow-md',
        className,
      )}
    >
      <CardContent className='p-6'>
        {/* Section Header */}
        <motion.h2
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className='mb-6 flex items-center text-2xl font-bold text-gray-800'
        >
          <motion.span
            initial={{ height: 0 }}
            animate={{ height: '2rem' }}
            transition={{ duration: 0.3 }}
            className='mr-3 h-8 w-1 rounded-full bg-green-600'
          />
          Featured Speakers
        </motion.h2>

        {/* Speakers Grid */}
        <motion.div
          className='grid grid-cols-1 gap-4 md:grid-cols-3'
          variants={containerVariants}
          initial='hidden'
          animate='visible'
        >
          {speakers.map((speaker) => (
            <motion.div
              key={speaker.id}
              variants={speakerCardVariants}
              whileHover='hover'
              className='rounded-lg border border-gray-100 bg-green-100 p-6 transition-all duration-300'
            >
              {/* Speaker information */}
              <UserInfo
                name={speaker.name}
                title={speaker.title}
                organization={speaker.organization}
                avatar={speaker.avatar}
                size='lg'
                layout='column'
                textAlign='center'
                avatarClassName='border-2 border-green-500'
                nameClassName='font-medium text-gray-800'
                titleClassName='text-gray-500 mb-2'
              />

              {/* Profile link */}
              {/* <Link
                href={speaker.profileUrl || '#'}
                className='mt-3 inline-block w-full text-center'
              >
                <Button
                  variant='ghost'
                  size='sm'
                  className='group mx-auto flex items-center gap-1 text-green-600 hover:bg-green-50'
                >
                  View Profile
                  <motion.div
                    initial={{ x: 0 }}
                    whileHover={{ x: 3 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <ChevronRight className='size-3' />
                  </motion.div>
                </Button>
              </Link> */}
            </motion.div>
          ))}
        </motion.div>

        {/* View All link (conditionally rendered) */}
        {speakers.length > 3 && (
          <motion.div
            className='mt-6 flex justify-center'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Link href={viewAllUrl} className='inline-block'>
              <Button
                className='group text-green-600 hover:bg-purple-50'
                variant='ghost'
              >
                View All Speakers
                <motion.div
                  initial={{ x: 0 }}
                  whileHover={{ x: 5 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                  className='inline-block'
                >
                  <ChevronRight className='ml-1 size-4' />
                </motion.div>
              </Button>
            </Link>
          </motion.div>
        )}
      </CardContent>
    </motion.div>
  );
}
