// components/reports/ReportContent.tsx

/*
 * This component renders the main content sections of a report with a clean, structured layout.
 * It supports displaying section titles, formatted HTML content, and data visualizations.
 * Subtle entrance animations and scroll reveal effects enhance readability while maintaining
 * a professional appearance suitable for business reports and analysis documents.
 */

'use client';
// Imports
import { cn } from '@/lib/utils/ui';
import { motion, type Variants, type Transition } from 'framer-motion';

// Types
interface ReportVisualization {
  id: string;
  title: string;
  type: 'chart' | 'graph' | 'table' | 'image';
  description?: string;
  dataSource?: string;
}

interface ReportSection {
  id: string;
  title: string;
  content: string;
  visualizations?: ReportVisualization[];
}

interface ReportContentProps {
  sections: ReportSection[];
  className?: string;
}

// Animation variants
const springViz: Transition = { type: 'spring', stiffness: 100, damping: 15 };

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, staggerChildren: 0.2 },
  },
};

const contentVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } },
};

const visualizationVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: springViz }, // ✅ typed Transition
};

export default function ReportContent({
  sections,
  className,
}: ReportContentProps) {
  return (
    <motion.div
      className={cn(
        'rounded-lg bg-white p-6 shadow-md transition-shadow duration-300 hover:shadow-lg',
        className,
      )}
      initial='hidden'
      animate='visible'
      variants={sectionVariants}
    >
      {/* Map through each section */}
      {sections.map((section, index) => (
        <motion.div
          key={section.id}
          id={section.id}
          className={cn(index === 0 ? '' : 'mt-12', 'scroll-mt-28')}
          variants={sectionVariants}
          initial='hidden'
          whileInView='visible'
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.h2
            className='mb-4 text-xl font-semibold text-slate-900'
            variants={contentVariants}
          >
            {section.title}
          </motion.h2>

          {/* Render section content */}
          <motion.div
            className='prose prose-slate max-w-none'
            dangerouslySetInnerHTML={{ __html: section.content }}
            variants={contentVariants}
            transition={{ delay: 0.1 }}
          />

          {/* Render visualizations if present */}
          {section.visualizations && section.visualizations.length > 0 && (
            <motion.div className='my-6' variants={contentVariants}>
              {section.visualizations.map((visualization, vizIndex) => (
                <motion.div
                  key={visualization.id}
                  className='my-6'
                  variants={visualizationVariants}
                  transition={{ delay: 0.3 + vizIndex * 0.1 }}
                >
                  <motion.h4 className='mb-3 flex items-center text-lg font-medium text-slate-900'>
                    {visualization.title}
                  </motion.h4>
                  <div className='rounded-lg border border-slate-200 bg-slate-50 p-4'>
                    {/* Placeholder for actual chart rendering */}
                    <div className='flex h-64 items-center justify-center rounded bg-slate-100'>
                      <p className='text-slate-500'>
                        [
                        {visualization.type.charAt(0).toUpperCase() +
                          visualization.type.slice(1)}{' '}
                        Visualization]
                      </p>
                    </div>
                    {visualization.description && (
                      <p className='mt-2 text-sm text-slate-500'>
                        {visualization.description}
                        {visualization.dataSource && (
                          <span className='mt-1 block text-xs'>
                            Source: {visualization.dataSource}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>
      ))}
    </motion.div>
  );
}
