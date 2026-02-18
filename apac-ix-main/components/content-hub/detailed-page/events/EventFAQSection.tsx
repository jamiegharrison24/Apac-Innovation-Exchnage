// components/events/EventFAQSection.tsx

/*
 * This component displays a list of frequently asked questions in an accordion format.
 * It includes smooth animations for expanding/collapsing questions and provides a clean,
 * organized way for users to find important information about the event.
 */

'use client';

// Imports
import { Card, CardContent } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { cn } from '@/lib/utils/ui';
import {
  motion,
  AnimatePresence,
  type Variants,
  type Transition,
} from 'framer-motion';

// Types
interface FAQ {
  question: string;
  answer: string;
}

interface EventFAQSectionProps {
  faqs: FAQ[];
  className?: string;
}

export default function EventFAQSection({
  faqs = [],
  className,
}: EventFAQSectionProps) {
  // Don't render component if there are no FAQs
  if (!faqs.length) return null;

  // Animation variants
  const spring100: Transition = { type: 'spring', stiffness: 100 };

  const containerVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, x: -10 },
    visible: {
      opacity: 1,
      x: 0,
      transition: spring100,
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial='hidden'
      animate='visible'
      whileHover={{ boxShadow: '0 8px 30px rgba(186, 122, 255, 0.1)' }}
    >
      <Card
        className={cn(
          'transition-shadow duration-300 hover:shadow-md',
          className,
        )}
      >
        <CardContent className='p-6'>
          {/* Section Header with animated accent */}
          <motion.h2
            className='mb-4 flex items-center text-2xl font-bold text-gray-800'
            variants={itemVariants}
          >
            <motion.span
              className='mr-3 h-8 w-1 rounded-full bg-green-600'
              initial={{ height: 0 }}
              animate={{ height: '2rem' }}
              transition={{ duration: 0.3 }}
            />
            Frequently Asked Questions
          </motion.h2>

          {/* FAQ Accordion */}
          <Accordion type='single' collapsible className='w-full'>
            {faqs.map((faq, index) => (
              <motion.div key={index} variants={itemVariants} custom={index}>
                <AccordionItem
                  value={`item-${index}`}
                  className='border-b border-gray-200'
                >
                  <AccordionTrigger className='group py-4 transition-colors hover:text-green-600'>
                    <span>{faq.question}</span>
                    <motion.div
                      initial={{ rotate: 0 }}
                      animate={{ rotate: 0 }}
                      exit={{ rotate: 180 }}
                      className=''
                    >
                      {/* The chevron is handled by the AccordionTrigger component */}
                    </motion.div>
                  </AccordionTrigger>

                  <AnimatePresence>
                    <AccordionContent className='pb-4 pt-2 text-gray-600'>
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                      >
                        {faq.answer}
                      </motion.div>
                    </AccordionContent>
                  </AnimatePresence>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </motion.div>
  );
}
