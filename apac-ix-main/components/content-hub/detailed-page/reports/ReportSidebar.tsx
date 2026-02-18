// components/reports/ReportSidebar.tsx

/*
 * This component provides a sidebar navigation for the report with a table of contents,
 * AI assistant controls, report statistics, and topic tags. It features scroll sync to
 * highlight the currently visible section and smooth scroll navigation. The component
 * uses subtle hover animations to enhance user interaction while maintaining a clean,
 * professional appearance.
 */

'use client';
// Imports
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils/ui';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { PillTag, PillTagProps } from '@/components/ui/custom/PillTags';

// Types
interface ReportSection {
  id: string;
  title: string;
}

interface ReportStats {
  downloads: number;
  views: number;
  readingTime: string;
}

interface ReportSidebarProps {
  sections: ReportSection[];
  stats: ReportStats;
  tags: string[];
  className?: string;
}

// Animation variants
const sidebarVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.5,
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 },
};

const pillCategory: PillTagProps['category'] = 'report';

export default function ReportSidebar({
  sections,
  stats,
  tags,
  className,
}: ReportSidebarProps) {
  const [activeSection, setActiveSection] = useState(sections[0]?.id || '');
  const sidebarRef = useRef<HTMLDivElement>(null);

  const handleSectionClick = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Track scroll to update active section
  useEffect(() => {
    const handleScroll = () => {
      // Find which section is currently most visible in the viewport
      let currentSectionId = '';
      let maxVisibility = 0;

      sections.forEach((section) => {
        const element = document.getElementById(section.id);
        if (element) {
          const rect = element.getBoundingClientRect();
          // Calculate how much of the element is in the viewport
          const viewportHeight = window.innerHeight;
          const elementHeight = rect.height;
          const visibleTop = Math.max(0, rect.top);
          const visibleBottom = Math.min(viewportHeight, rect.bottom);
          const visibleHeight = Math.max(0, visibleBottom - visibleTop);
          const percentVisible = visibleHeight / elementHeight;

          if (percentVisible > maxVisibility) {
            maxVisibility = percentVisible;
            currentSectionId = section.id;
          }
        }
      });

      if (currentSectionId && currentSectionId !== activeSection) {
        setActiveSection(currentSectionId);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [sections, activeSection]);

  return (
    <div className={cn('w-full shrink-0 md:w-64', className)}>
      <motion.div
        ref={sidebarRef}
        className='sticky top-24 rounded-lg bg-white shadow-md transition-shadow duration-300 hover:shadow-lg'
        style={{
          maxHeight: 'calc(100vh - 150px)',
          overflowY: 'auto',
        }}
        initial='hidden'
        animate='visible'
        variants={sidebarVariants}
      >
        {/* Table of Contents */}
        <div className='border-b border-slate-200 p-4'>
          <motion.h3
            variants={itemVariants}
            className='font-medium text-slate-900'
          >
            Table of Contents
          </motion.h3>
        </div>
        <motion.nav className='p-4' variants={itemVariants}>
          <ul className='space-y-1'>
            {sections.map((section, index) => (
              <motion.li
                key={section.id}
                variants={itemVariants}
                custom={index}
                transition={{ delay: index * 0.05 }}
              >
                <motion.button
                  onClick={() => handleSectionClick(section.id)}
                  className={cn(
                    'flex w-full items-center rounded-md px-3 py-2 text-left text-sm transition-all duration-200',
                    activeSection === section.id
                      ? 'bg-blue-50 font-medium text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100',
                  )}
                  whileHover={{ x: 3 }}
                >
                  {section.title}
                </motion.button>
              </motion.li>
            ))}
          </ul>
        </motion.nav>

        {/* Report Stats */}
        <motion.div
          className='border-t border-slate-200 p-4'
          variants={itemVariants}
        >
          <h3 className='mb-2 text-sm font-medium text-slate-900'>
            Report Stats
          </h3>
          <div className='space-y-2 text-xs text-slate-600'>
            <motion.div
              className='flex items-center justify-between'
              whileHover={{
                backgroundColor: 'rgba(124, 58, 237, 0.05)',
                paddingLeft: '4px',
                paddingRight: '4px',
                borderRadius: '4px',
              }}
            >
              <span>Downloads</span>
              <Badge
                variant='secondary'
                className='bg-gray-100 text-xs text-gray-800'
              >
                {stats.downloads}
              </Badge>
            </motion.div>
            <motion.div
              className='flex items-center justify-between'
              whileHover={{
                backgroundColor: 'rgba(124, 58, 237, 0.05)',
                paddingLeft: '4px',
                paddingRight: '4px',
                borderRadius: '4px',
              }}
            >
              <span>Views</span>
              <Badge
                variant='secondary'
                className='bg-gray-100 text-xs text-gray-800'
              >
                {stats.views}
              </Badge>
            </motion.div>
            <motion.div
              className='flex items-center justify-between'
              whileHover={{
                backgroundColor: 'rgba(124, 58, 237, 0.05)',
                paddingLeft: '4px',
                paddingRight: '4px',
                borderRadius: '4px',
              }}
            >
              <span>Reading time</span>
              <span>{stats.readingTime}</span>
            </motion.div>
          </div>
        </motion.div>

        {/* Topics/Tags */}
        <motion.div
          className='border-t border-slate-200 p-4'
          variants={itemVariants}
        >
          <h3 className='mb-2 text-sm font-medium text-slate-900'>Topics</h3>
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
      </motion.div>
    </div>
  );
}
