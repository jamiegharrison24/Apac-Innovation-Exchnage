// components/events/EventActionButtons.tsx

/*
 * This component renders the primary action buttons for the event page.
 * It tolerates multiple date/time formats and returns stable ISO strings.
 */

'use client';

import { useState } from 'react';
import { Calendar, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/ui';
import { motion } from 'framer-motion';
import AddToCalendarModal from '@/components/content-hub/detailed-page/events/AddToCalendarModal';

// Types
interface EventActionButtonsProps {
  eventDetails: {
    title: string;
    description: string;
    /**
     * Accepted:
     * - "YYYY-MM-DD" (preferred)
     * - "Month D, YYYY" (e.g., "May 20, 2025")
     * - Full ISO is also accepted (time portion will be overridden by `time`)
     */
    date: string;
    /**
     * Accepted:
     * - "HH:mm" (preferred, 24h)
     * - "h:mm AM/PM" (e.g., "2:00 PM", optional trailing tokens like "AEST")
     */
    time: string;
    endTime: string;
    location: string;
    timezone: string; // IANA tz (e.g., "Australia/Sydney") – passed through to the modal
  };
  className?: string;
}

export default function EventActionButtons({
  eventDetails,
  className,
}: EventActionButtonsProps) {
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);

  /* ---------------------------- parsing helpers ---------------------------- */

  const monthIndex: Record<string, number> = {
    january: 0,
    february: 1,
    march: 2,
    april: 3,
    may: 4,
    june: 5,
    july: 6,
    august: 7,
    september: 8,
    october: 9,
    november: 10,
    december: 11,
  };

  function parseDateParts(
    dateStr: string,
  ): { y: number; m: number; d: number } | null {
    const s = dateStr.trim();

    // Case 1: YYYY-MM-DD
    const ymd = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (ymd) {
      const y = parseInt(ymd[1], 10);
      const m = parseInt(ymd[2], 10) - 1;
      const d = parseInt(ymd[3], 10);
      if (Number.isFinite(y) && m >= 0 && m < 12 && d >= 1 && d <= 31)
        return { y, m, d };
    }

    // Case 2: Month D, YYYY (e.g., "May 20, 2025")
    const mdY = s.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
    if (mdY) {
      const mName = mdY[1].toLowerCase();
      const m = monthIndex[mName];
      const d = parseInt(mdY[2], 10);
      const y = parseInt(mdY[3], 10);
      if (m !== undefined && d >= 1 && d <= 31) return { y, m, d };
    }

    // Case 3: Full ISO date or datetime
    const dt = new Date(s);
    if (!Number.isNaN(dt.valueOf())) {
      return { y: dt.getFullYear(), m: dt.getMonth(), d: dt.getDate() };
    }

    return null;
  }

  function parseTimeParts(timeStr: string): { h: number; min: number } | null {
    const s = timeStr.trim();

    // Case 1: HH:mm (24h)
    const hhmm = s.match(/^(\d{1,2}):(\d{2})$/);
    if (hhmm) {
      const h = parseInt(hhmm[1], 10);
      const min = parseInt(hhmm[2], 10);
      if (h >= 0 && h <= 23 && min >= 0 && min <= 59) return { h, min };
    }

    // Case 2: h:mm AM/PM (ignore trailing tokens like "AEST")
    const ampm = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (ampm) {
      let h = parseInt(ampm[1], 10);
      const min = parseInt(ampm[2], 10);
      const ap = ampm[3]?.toUpperCase();

      if (ap === 'AM' || ap === 'PM') {
        h = (h % 12) + (ap === 'PM' ? 12 : 0);
      }
      if (h >= 0 && h <= 23 && min >= 0 && min <= 59) return { h, min };
    }

    return null;
  }

  /**
   * Combine date + time into an ISO string.
   * NOTE: We create a local-time Date and return `.toISOString()`.
   * The separate `timezone` string is passed along to the modal for correct export.
   */
  function safelyParseDate(dateStr: string, timeStr: string): string {
    try {
      const d = parseDateParts(dateStr);
      const t = parseTimeParts(timeStr);
      if (!d || !t) throw new Error('Invalid date or time');

      const jsDate = new Date(d.y, d.m, d.d, t.h, t.min, 0, 0);
      if (Number.isNaN(jsDate.valueOf()))
        throw new Error('Invalid Date object');

      return jsDate.toISOString();
    } catch (err) {
      console.error('Error parsing date/time:', err);
      const fallback = new Date();
      fallback.setDate(fallback.getDate() + 15);
      return fallback.toISOString();
    }
  }

  /* ---------------------- build calendar event payload --------------------- */

  const calendarEventDetails = {
    title: eventDetails.title,
    description: eventDetails.description,
    startDate: safelyParseDate(eventDetails.date, eventDetails.time),
    endDate: safelyParseDate(eventDetails.date, eventDetails.endTime),
    location: eventDetails.location,
    timezone: eventDetails.timezone,
  };

  /* --------------------------------- share -------------------------------- */

  const copyToClipboard = (text: string): void => {
    navigator.clipboard.writeText(text).catch((error) => {
      console.error('Error copying to clipboard:', error);
    });
    // Simple UX fallback; replace with your toast if you prefer
    alert('Link copied to clipboard!');
  };

  const handleShare = (): void => {
    try {
      if (navigator.share) {
        void navigator.share({
          title: eventDetails.title,
          text: eventDetails.description,
          url: window.location.href,
        });
      } else {
        copyToClipboard(window.location.href);
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  /* --------------------------------- UI ----------------------------------- */

  const buttonBaseClasses =
    'flex items-center justify-center gap-2 h-12 w-full group transition-all hover:border-green-500 hover:text-green-500 hover:shadow-md hover:bg-green-50';

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const buttonVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <motion.div
      initial='hidden'
      animate='visible'
      variants={containerVariants}
      className={cn('grid grid-cols-1 gap-4 md:grid-cols-2', className)}
    >
      {/* Add to Calendar */}
      <motion.div variants={buttonVariants}>
        <Button
          variant='outline'
          className={buttonBaseClasses}
          onClick={() => setIsCalendarModalOpen(true)}
        >
          <Calendar className='size-5 transition-transform group-hover:scale-110' />
          Add to Calendar
        </Button>
      </motion.div>

      {/* Share */}
      <motion.div variants={buttonVariants}>
        <Button
          variant='outline'
          className={buttonBaseClasses}
          onClick={handleShare}
        >
          <Share2 className='size-5 transition-transform group-hover:scale-110' />
          Share Event
        </Button>
      </motion.div>

      {/* Calendar Modal */}
      <AddToCalendarModal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        eventDetails={calendarEventDetails}
      />
    </motion.div>
  );
}
