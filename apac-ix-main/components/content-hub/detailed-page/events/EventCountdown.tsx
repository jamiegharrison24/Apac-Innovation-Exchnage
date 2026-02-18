// components/events/EventCountdown.tsx

'use client';

import { useEffect, useMemo, useState } from 'react';
import { Timer } from 'lucide-react';
import { motion, type Variants, type Transition } from 'framer-motion';
import { cn } from '@/lib/utils/ui';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface EventCountdownProps {
  eventDate: string; // "YYYY-MM-DD" | "Month D, YYYY" | ISO string
  eventTime: string; // "HH:mm" | "h:mm AM/PM" (tz suffix ignored)
  className?: string;
}

/* ---------------------------- parsing helpers ---------------------------- */

const MONTH_INDEX: Record<string, number> = {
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

  // YYYY-MM-DD
  const ymd = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymd) {
    const y = parseInt(ymd[1], 10);
    const m = parseInt(ymd[2], 10) - 1;
    const d = parseInt(ymd[3], 10);
    if (Number.isFinite(y) && m >= 0 && m < 12 && d >= 1 && d <= 31)
      return { y, m, d };
  }

  // Month D, YYYY
  const mdY = s.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
  if (mdY) {
    const mName = mdY[1].toLowerCase();
    const m = MONTH_INDEX[mName];
    const d = parseInt(mdY[2], 10);
    const y = parseInt(mdY[3], 10);
    if (m !== undefined && d >= 1 && d <= 31) return { y, m, d };
  }

  // ISO / Date-parsable
  const dt = new Date(s);
  if (!Number.isNaN(dt.valueOf()))
    return { y: dt.getFullYear(), m: dt.getMonth(), d: dt.getDate() };

  return null;
}

function parseTimeParts(timeStr: string): { h: number; min: number } | null {
  const s = timeStr.trim();

  // HH:mm (24h)
  const hhmm = s.match(/^(\d{1,2}):(\d{2})$/);
  if (hhmm) {
    const h = parseInt(hhmm[1], 10);
    const min = parseInt(hhmm[2], 10);
    if (h >= 0 && h <= 23 && min >= 0 && min <= 59) return { h, min };
  }

  // h:mm AM/PM (ignore trailing tz tokens)
  const ampm = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (ampm) {
    let h = parseInt(ampm[1], 10);
    const min = parseInt(ampm[2], 10);
    const ap = ampm[3]?.toUpperCase();
    if (ap === 'AM' || ap === 'PM') h = (h % 12) + (ap === 'PM' ? 12 : 0);
    if (h >= 0 && h <= 23 && min >= 0 && min <= 59) return { h, min };
  }

  return null;
}

function computeTargetDate(dateStr: string, timeStr: string): Date {
  const d = parseDateParts(dateStr);
  const t = parseTimeParts(timeStr);

  if (d && t) {
    const jsDate = new Date(d.y, d.m, d.d, t.h, t.min, 0, 0);
    if (!Number.isNaN(jsDate.valueOf())) return jsDate;
  }
  const fallback = new Date();
  fallback.setDate(fallback.getDate() + 15);
  return fallback;
}

/* ----------------------------- animations ----------------------------- */

const SPRING_HOVER: Transition = { type: 'spring', stiffness: 300 };

const countItemVariants: Variants = {
  initial: { scale: 0.9, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  hover: { scale: 1.05, y: -5, transition: SPRING_HOVER },
};

const containerVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.3 },
  },
};

/* --------------------------------- view ---------------------------------- */

export default function EventCountdown({
  eventDate,
  eventTime,
  className,
}: EventCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const targetDate = useMemo(
    () => computeTargetDate(eventDate, eventTime),
    [eventDate, eventTime],
  );

  useEffect(() => {
    const calc = (): TimeLeft => {
      const now = Date.now();
      const diff = targetDate.getTime() - now;
      if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

      const days = Math.floor(diff / 86_400_000);
      const hours = Math.floor((diff / 3_600_000) % 24);
      const minutes = Math.floor((diff / 60_000) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      return { days, hours, minutes, seconds };
    };

    setTimeLeft(calc());
    const timer = setInterval(() => {
      setTimeLeft(() => {
        const next = calc();
        if (!next.days && !next.hours && !next.minutes && !next.seconds)
          clearInterval(timer);
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      whileHover={{ boxShadow: '0 8px 30px rgba(186, 122, 255, 0.1)' }}
      className={cn(
        'rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md',
        className,
      )}
      aria-live='polite'
    >
      <h3 className='mb-4 flex items-center text-lg font-semibold'>
        <motion.div
          initial={{ rotate: 0 }}
          animate={{ rotate: [0, 10, 0, -10, 0] }}
          transition={{ duration: 1, repeat: Infinity, repeatDelay: 5 }}
        >
          <Timer className='mr-2 text-green-500' />
        </motion.div>
        Event Starts In
      </h3>

      <motion.div
        className='grid grid-cols-4 gap-4'
        variants={containerVariants}
        initial='initial'
        animate='animate'
      >
        {Object.entries(timeLeft).map(([unit, value]) => (
          <motion.div
            key={unit}
            className='text-center'
            variants={countItemVariants}
            whileHover='hover'
          >
            <motion.div
              className='rounded-lg border border-gray-200 bg-gray-50 p-3'
              whileHover={{
                borderColor: '#BA7AFF',
                backgroundColor: '#f9f5ff',
              }}
              transition={{ duration: 0.2 }}
            >
              <motion.div
                className='text-2xl font-bold text-green-600'
                key={`${unit}-${value}`}
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
              >
                {value}
              </motion.div>
              <div className='text-sm capitalize text-gray-500'>{unit}</div>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
