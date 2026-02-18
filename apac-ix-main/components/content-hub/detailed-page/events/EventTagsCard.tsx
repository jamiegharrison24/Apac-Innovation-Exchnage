// components/events/EventTagsCard.tsx

/*
 * This component displays event tags in a card format, allowing users to quickly
 * understand the event's categories/themes. It features interactive animations
 * to enhance user engagement with the tags.
 */

'use client';

// Imports
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils/ui';
import { PillTag, PillTagProps } from '@/components/ui/custom/PillTags';

// Types
interface EventTagsCardProps {
  tags: string[];
  className?: string;
}

const pillCategory: PillTagProps['category'] = 'event';

// Create a motion version of the Card component
const MotionCard = motion.create(Card);

export default function EventTagsCard({
  tags = [],
  className,
}: EventTagsCardProps) {
  // Animation variants for tags
  const tagContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.2,
        staggerChildren: 0.05,
      },
    },
  };

  return (
    <MotionCard
      className={cn('bg-white transition-all duration-300', className)}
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
          className='mb-3 font-semibold text-gray-800'
        >
          Event Tags
        </motion.h3>

        <motion.div
          variants={tagContainerVariants}
          initial='hidden'
          animate='visible'
        >
          {tags?.length && (
            <div className='mb-6 flex flex-wrap gap-2'>
              {tags.map((tag) => (
                <PillTag
                  key={tag}
                  text={tag}
                  category={pillCategory}
                  variant='primary'
                />
              ))}
            </div>
          )}
        </motion.div>
      </CardContent>
    </MotionCard>
  );
}
