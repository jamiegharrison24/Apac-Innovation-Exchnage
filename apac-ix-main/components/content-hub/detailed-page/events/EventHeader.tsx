// components/events/EventHeader.tsx

/*
 * This component renders the main event header with a background image, title, date, time,
 * and attendee information. It uses framer-motion for staggered entrance animations
 * to create a visually engaging first impression for users.
 */

'use client';

// Imports
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CalendarDays, Clock, Users } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import Image from 'next/image';

// Animation variants
const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const staggerChildren = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemFadeIn = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

// Types
interface EventHeaderProps {
  title: string;
  date: string;
  time: string;
  attendees?: number;
  imageUrl?: string;
  onRegister?: () => void;
  className?: string;
}

export default function EventHeader({
  title,
  date,
  time,
  attendees,
  imageUrl = '/placeholder.jpg',
  onRegister,
  className,
}: EventHeaderProps) {
  return (
    <motion.div
      initial='hidden'
      animate='visible'
      variants={fadeIn}
      className={cn(
        'group relative aspect-[3/1] w-full overflow-hidden rounded-2xl',
        className,
      )}
    >
      {/* Gradient overlay for better text readability */}
      <div className='absolute inset-0 z-10 bg-gradient-to-br from-green-500 to-green-100 opacity-80 transition-opacity duration-500 group-hover:opacity-70' />

      {/* Background image with subtle zoom on hover */}
      <Image
        src={imageUrl}
        alt={title}
        className='absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105'
        width={1920}
        height={640}
      />

      {/* Event information overlay */}
      <div className='absolute inset-0 z-20 flex flex-col justify-center p-8 text-white'>
        <motion.h1
          variants={itemFadeIn}
          className='mb-4 bg-clip-text text-4xl font-bold text-white md:text-5xl'
        >
          {title}
        </motion.h1>

        {/* Event details with staggered animation */}
        <motion.div
          variants={staggerChildren}
          className='mb-6 flex flex-wrap gap-4 text-white'
        >
          <motion.div
            variants={itemFadeIn}
            className='flex items-center rounded-full bg-white/20 px-4 py-2 font-semibold backdrop-blur-3xl transition-all hover:bg-white/30'
          >
            <CalendarDays className='mr-2 size-5' />
            <span>{date}</span>
          </motion.div>
          <motion.div
            variants={itemFadeIn}
            className='flex items-center rounded-full bg-white/20 px-4 py-2 font-semibold backdrop-blur-3xl transition-all hover:bg-white/30'
          >
            <Clock className='mr-2 size-5' />
            <span>{time}</span>
          </motion.div>
          {attendees && (
            <motion.div
              variants={itemFadeIn}
              className='flex items-center rounded-full bg-white/20 px-4 py-2 font-semibold backdrop-blur-3xl transition-all hover:bg-white/30'
            >
              <Users className='mr-2 size-5' />
              <span>{attendees} Attendees</span>
            </motion.div>
          )}
        </motion.div>

        {/* Registration button with hover animation */}
        <motion.div variants={itemFadeIn}>
          <Button
            size='lg'
            onClick={onRegister}
            className='w-fit bg-green-600 text-white transition-all duration-300 hover:translate-y-[-2px] hover:bg-green-500 hover:shadow-lg'
          >
            Register Now
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
