// components/reports/ReportMeta.tsx

/*
 * This component displays the report's metadata including title, summary, author information,
 * publication date, and other relevant details. It uses subtle animations to enhance the visual
 * appeal while maintaining a clean, professional design. The component adapts to both condensed
 * and full display modes for flexible usage throughout the application.
 */

'use client';

// Imports
import { ReactNode } from 'react';
import { cn } from '@/lib/utils/ui';
import UserInfo from '@/components/ui/UserInfo';
import { Badge } from '@/components/ui/badge';
import { Calendar, FileText, BarChart } from 'lucide-react';
import { motion } from 'framer-motion';

// Types
interface ReportAuthor {
  id: string;
  name: string;
  title?: string;
  organization?: string;
  avatar?: string;
  bio?: string;
}

interface ReportMetaProps {
  title: string;
  summary?: string;
  date: string;
  formattedDate?: string;
  authors?: ReportAuthor[];
  pageCount?: number;
  category?: string; // Added category for the badge
  className?: string;
  isCondensed?: boolean; // For the condensed header display when scrolled
  authorSize?: 'sm' | 'md' | 'lg'; // Size for UserInfo display
  additionalMetadata?: Array<{
    icon: ReactNode;
    text: string;
  }>;
}

// Animation variants
const metaContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const metaItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
};

export default function ReportMeta({
  title,
  summary,
  date,
  formattedDate,
  authors = [],
  pageCount,
  category,
  className,
  isCondensed = false,
  authorSize = 'sm',
  additionalMetadata = [],
}: ReportMetaProps) {
  // Display either the provided formatted date or format it
  const displayDate =
    formattedDate ||
    new Date(date).toLocaleDateString('en-AU', {
      year: 'numeric',
      month: 'long',
    });

  return (
    <motion.div
      className={cn('', className)}
      initial='hidden'
      animate='visible'
      variants={metaContainerVariants}
    >
      {/* Category badge */}
      {category && (
        <motion.div
          className='mb-2'
          variants={metaItemVariants}
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2 }}
        >
          <Badge
            variant='secondary'
            className='bg-blue-100 text-blue-800 transition-colors duration-200 hover:bg-blue-200'
          >
            {category}
          </Badge>
        </motion.div>
      )}

      <motion.h1
        variants={metaItemVariants}
        className={cn(
          'font-bold text-slate-900',
          isCondensed
            ? 'max-w-xl truncate text-xl'
            : 'mb-3 text-2xl md:text-3xl',
        )}
      >
        {title}
      </motion.h1>

      {/* Summary text */}
      {summary && !isCondensed && (
        <motion.p
          className='mb-4 max-w-3xl text-slate-600'
          variants={metaItemVariants}
        >
          {summary}
        </motion.p>
      )}

      <motion.div
        className='mt-2 flex flex-col gap-4 sm:flex-row sm:items-center'
        variants={metaItemVariants}
      >
        {/* Authors using UserInfo component */}
        {authors.length > 0 && (
          <motion.div
            className='flex flex-wrap gap-3'
            variants={metaItemVariants}
          >
            {authors.map((author, index) => (
              <motion.div
                key={`author-${index}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index, duration: 0.3 }}
                whileHover={{ scale: 1.03 }}
              >
                <UserInfo name={author.name} size={authorSize} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Additional metadata */}
        <motion.div
          className='flex flex-wrap items-center gap-4 text-sm text-slate-500'
          variants={metaItemVariants}
        >
          <motion.span
            className='flex items-center'
            whileHover={{ color: 'rgba(124, 58, 237, 0.8)' }}
          >
            <Calendar className='mr-1 size-4' /> {displayDate}
          </motion.span>
          {pageCount && (
            <motion.span
              className='flex items-center'
              whileHover={{ color: 'rgba(124, 58, 237, 0.8)' }}
            >
              <FileText className='mr-1 size-4' /> {pageCount} Pages
            </motion.span>
          )}
          <motion.span
            className='flex items-center'
            whileHover={{ color: 'rgba(124, 58, 237, 0.8)' }}
          >
            <BarChart className='mr-1 size-4' /> Analysis
          </motion.span>
          {/* Render any additional metadata items */}
          {additionalMetadata.map((item, index) => (
            <motion.span
              key={`meta-${index}`}
              className='flex items-center'
              whileHover={{ color: 'rgba(124, 58, 237, 0.8)' }}
            >
              {item.icon}
              <span className='ml-1'>{item.text}</span>
            </motion.span>
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
