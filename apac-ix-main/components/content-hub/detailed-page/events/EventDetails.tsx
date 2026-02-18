// components/events/EventDetails.tsx

/*
 * This component displays the essential event details including date, time, location, and capacity.
 * It uses animations to enhance the display of information and includes an interactive map preview.
 */

'use client';

// Imports
import { motion } from 'framer-motion';
import { CalendarDays, MapPin, Users } from 'lucide-react';
import { cn } from '@/lib/utils/ui';

// Types
interface EventDetailsProps {
  date: string;
  time: string;
  endTime: string;
  location: string;
  capacity: number;
  spotsLeft: number;
  mapUrl?: string;
  className?: string;
}

export default function EventDetails({
  date,
  time,
  endTime,
  location,
  capacity,
  spotsLeft,
  className,
}: EventDetailsProps) {
  // Split location into venue and area for better presentation
  const locationParts = location.split(',').map((part) => part.trim());
  const venue = locationParts[0];
  const area = locationParts.slice(1).join(', ');

  // Animation variants for item hover effects
  const itemHoverAnimation = {
    rest: { scale: 1 },
    hover: { scale: 1.02, transition: { duration: 0.2 } },
  };

  // Animation variants for icon hover effects
  const iconHoverAnimation = {
    rest: { scale: 1 },
    hover: { scale: 1.1, transition: { duration: 0.2 } },
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      whileHover={{ boxShadow: '0 8px 30px rgba(186, 122, 255, 0.1)' }}
      className={cn(
        'rounded-lg border-t-4 border-green-600 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md',
        className,
      )}
    >
      <h3 className='mb-4 font-semibold text-green-600'>Event Details</h3>
      <div className='space-y-4'>
        {/* Date & Time Section */}
        <motion.div
          className='group flex items-start'
          initial='rest'
          whileHover='hover'
          animate='rest'
        >
          <motion.div
            variants={iconHoverAnimation}
            className='mr-3 rounded-full bg-green-100 p-2'
          >
            <CalendarDays className='size-5 text-green-600' />
          </motion.div>
          <motion.div variants={itemHoverAnimation}>
            <div className='font-medium'>Date & Time</div>
            <div className='text-sm text-gray-600'>{date}</div>
            <div className='text-sm text-gray-600'>
              {time} - {endTime}
            </div>
          </motion.div>
        </motion.div>

        {/* Location Section */}
        <motion.div
          className='group flex items-start'
          initial='rest'
          whileHover='hover'
          animate='rest'
        >
          <motion.div
            variants={iconHoverAnimation}
            className='mr-3 rounded-full bg-green-100 p-2'
          >
            <MapPin className='size-5 text-green-600' />
          </motion.div>
          <motion.div variants={itemHoverAnimation}>
            <div className='font-medium'>Location</div>
            <div className='text-sm text-gray-600'>{venue}</div>
            <div className='text-sm text-gray-600'>{area}</div>
          </motion.div>
        </motion.div>

        {/* Capacity Section */}
        <motion.div
          className='group flex items-start'
          initial='rest'
          whileHover='hover'
          animate='rest'
        >
          <motion.div
            variants={iconHoverAnimation}
            className='mr-3 rounded-full bg-green-100 p-2'
          >
            <Users className='size-5 text-green-600' />
          </motion.div>
          <motion.div variants={itemHoverAnimation}>
            <div className='font-medium'>Capacity</div>
            <div className='text-sm text-gray-600'>{capacity} Attendees</div>
            {spotsLeft > 0 && spotsLeft < capacity / 4 && (
              <motion.div
                initial={{ opacity: 0.8 }}
                animate={{ opacity: [0.8, 1, 0.8] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className='text-xs font-medium text-yellow-600'
              >
                Only {spotsLeft} spots left
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
