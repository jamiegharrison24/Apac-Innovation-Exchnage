// components/events/EventWhyAttendCard.tsx

/*
 * This component highlights the key benefits of attending the event, displaying them
 * in an attractive card format with subtle animations to draw attention to each benefit.
 * The green gradient background helps this component stand out visually in the sidebar.
 */

'use client';

// Imports
import { motion, type Variants, type Transition } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils/ui';

// Types
interface EventWhyAttendCardProps {
  benefits: string[];
  className?: string;
}

// Create motion version of Card component
const MotionCard = motion.create(Card);

export default function EventWhyAttendCard({
  benefits = [],
  className,
}: EventWhyAttendCardProps) {
  // Animation variants
  const spring100: Transition = { type: 'spring', stiffness: 100 };
  const spring300: Transition = { type: 'spring', stiffness: 300 };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const benefitVariants: Variants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: spring100 },
  };

  const checkmarkVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: { scale: 1, opacity: 1, transition: spring300 },
  };

  return (
    <MotionCard
      className={cn(
        'bg-gradient-to-br from-green-50 to-white transition-all duration-300',
        className,
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ boxShadow: '0 8px 30px rgba(186, 122, 255, 0.1)' }}
    >
      <CardContent className='p-6'>
        <motion.h3
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className='mb-3 font-semibold text-green-600'
        >
          Why Attend
        </motion.h3>
        <motion.ul
          variants={containerVariants}
          initial='hidden'
          animate='visible'
          className='space-y-3'
        >
          {benefits.map((benefit, index) => (
            <motion.li
              key={index}
              variants={benefitVariants}
              className='group flex items-center'
            >
              <motion.div
                variants={checkmarkVariants}
                whileHover={{
                  scale: 1.2,
                  transition: {
                    type: 'spring',
                    stiffness: 400,
                  },
                }}
                className='shrink-0'
              >
                <Check className='mr-2 size-4 shrink-0 text-green-600 transition-colors duration-200 group-hover:text-[#9A5AFF]' />
              </motion.div>
              <span className='transition-colors duration-200 group-hover:text-[#9A5AFF]'>
                {benefit}
              </span>
            </motion.li>
          ))}
        </motion.ul>
      </CardContent>
    </MotionCard>
  );
}
