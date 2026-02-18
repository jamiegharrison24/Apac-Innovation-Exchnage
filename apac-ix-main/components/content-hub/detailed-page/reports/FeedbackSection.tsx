// components/reports/FeedbackSection.tsx

/*
 * This component collects user feedback on the report's usefulness and provides
 * AI-powered content recommendations (Optional). It uses smooth animations to create a responsive
 * and engaging user experience, encouraging users to provide feedback and discover
 * related content. The design maintains a clean, professional aesthetic while adding
 * subtle interactive elements.
 */

'use client';

// Imports
import { useState } from 'react';
import { cn } from '@/lib/utils/ui';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import { motion } from 'framer-motion';

// Types
interface RelatedReport {
  id: string;
  title: string;
  summary?: string;
}

interface FeedbackSectionProps {
  aiRecommendations: RelatedReport[];
  className?: string;
}

// Animation variants
const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

const buttonHover = {
  hover: {
    scale: 1.03,
    boxShadow: '0 4px 12px rgba(124, 58, 237, 0.15)',
    transition: { duration: 0.2 },
  },
};

export default function FeedbackSection({
  aiRecommendations,
  className,
}: FeedbackSectionProps) {
  const [selectedFeedback, setSelectedFeedback] = useState<string | null>(null);

  const handleFeedbackSelection = (value: string) => {
    setSelectedFeedback(value);
    // TODO: Add feedback API submission logic here (Optional for now)
  };

  return (
    <motion.div
      className={cn(
        'rounded-lg bg-white shadow-md transition-shadow duration-300 hover:shadow-lg',
        className,
      )}
      initial='hidden'
      animate='visible'
      variants={containerVariants}
    >
      <div className='p-6'>
        {/* Feedback Question */}
        <motion.h3
          className='mb-4 text-lg font-medium text-slate-900'
          variants={itemVariants}
        >
          Was this report helpful?
        </motion.h3>
        <motion.div
          className='mb-6 flex flex-wrap gap-3'
          variants={itemVariants}
        >
          <motion.div whileHover='hover' variants={buttonHover}>
            <Button
              variant={selectedFeedback === 'very' ? 'default' : 'outline'}
              className={cn(
                'transition-all duration-200',
                selectedFeedback === 'very'
                  ? 'bg-purple-600 hover:bg-purple-700'
                  : 'hover:border-purple-400 hover:text-purple-600',
              )}
              onClick={() => handleFeedbackSelection('very')}
            >
              Very Helpful
            </Button>
          </motion.div>

          <motion.div whileHover='hover' variants={buttonHover}>
            <Button
              variant={selectedFeedback === 'somewhat' ? 'default' : 'outline'}
              className={cn(
                'transition-all duration-200',
                selectedFeedback === 'somewhat'
                  ? 'bg-purple-600 hover:bg-purple-700'
                  : 'hover:border-purple-400 hover:text-purple-600',
              )}
              onClick={() => handleFeedbackSelection('somewhat')}
            >
              Somewhat Helpful
            </Button>
          </motion.div>

          <motion.div whileHover='hover' variants={buttonHover}>
            <Button
              variant={selectedFeedback === 'not' ? 'default' : 'outline'}
              className={cn(
                'transition-all duration-200',
                selectedFeedback === 'not'
                  ? 'bg-purple-600 hover:bg-purple-700'
                  : 'hover:border-purple-400 hover:text-purple-600',
              )}
              onClick={() => handleFeedbackSelection('not')}
            >
              Not Helpful
            </Button>
          </motion.div>
        </motion.div>

        {/* AI Content Recommendations */}
        <motion.div
          className='mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4'
          variants={itemVariants}
          whileHover={{ boxShadow: '0 8px 30px rgba(124, 58, 237, 0.1)' }}
        >
          <motion.div
            className='mb-3 flex items-center'
            variants={itemVariants}
          >
            <motion.div
              className='mr-3 flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-400 to-blue-500 text-white'
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 300, damping: 10 }}
            >
              {/* TODO: Place onto a SVG file */}
              <svg
                xmlns='http://www.w3.org/2000/svg'
                width='16'
                height='16'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              >
                <path d='M12 8V4'></path>
                <path d='M12 8a3 3 0 1 0 0 6h3'></path>
                <path d='M12 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6'></path>
                <path d='M3 10h3'></path>
                <path d='M3 14h3'></path>
                <path d='M8 20H6a2 2 0 0 1-2-2v-1'></path>
                <path d='M4 5v-.5A1.5 1.5 0 0 1 5.5 3h1'></path>
                <path d='M6 3h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-6'></path>
              </svg>
            </motion.div>
            <div>
              <h4 className='text-sm font-medium text-slate-900'>
                AI Content Recommendations
              </h4>
              <p className='text-xs text-slate-500'>
                Based on your reading patterns
              </p>
            </div>
          </motion.div>

          <motion.div
            className='grid grid-cols-1 gap-3 md:grid-cols-2'
            variants={itemVariants}
          >
            {aiRecommendations.map((recommendation, index) => (
              <motion.div
                key={recommendation.id}
                variants={itemVariants}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -2 }}
              >
                <Button
                  variant='outline'
                  size='sm'
                  className='justify-start text-left transition-colors hover:border-purple-400 hover:text-purple-600'
                  asChild
                >
                  <a href={`/reports/${recommendation.id}`}>
                    <FileText className='mr-2 size-4 text-purple-500' />
                    <span className='truncate'>{recommendation.title}</span>
                  </a>
                </Button>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
