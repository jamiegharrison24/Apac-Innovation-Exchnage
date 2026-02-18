'use client';

import type React from 'react';
import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils/ui';

// Event type definitions
export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  type: 'conference' | 'webinar' | 'networking' | 'delegation';
  description?: string;
}

// Event type colors and labels
const eventTypeConfig = {
  conference: {
    label: 'Conference',
    color: 'bg-orange-500',
  },
  webinar: {
    label: 'Webinars',
    color: 'bg-blue-500',
  },
  networking: {
    label: 'Networking',
    color: 'bg-pink-500',
  },
  delegation: {
    label: 'Delegations',
    color: 'bg-green-500',
  },
};

interface EventsCalendarProps {
  events?: CalendarEvent[];
  onDateSelect?: (date: Date) => void;
  onEventTypeFilter?: (types: string[]) => void;
  onViewAllEvents?: () => void;
  className?: string;
}

export const EventsCalendar: React.FC<EventsCalendarProps> = ({
  events = [],
  onDateSelect,
  onEventTypeFilter,
  onViewAllEvents,
  className,
}) => {
  // --- CHANGE: Initialize to the current date ---
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [activeEventTypes, setActiveEventTypes] = useState<string[]>(
    Object.keys(eventTypeConfig),
  );

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setDate(1); // Set to the first of the month to avoid day-of-month issues
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDate = new Date(firstDay);
    startDate.setDate(firstDay.getDate() - firstDay.getDay());
    const days = [];
    for (let i = 0; i < 42; i++) {
      days.push(new Date(startDate));
      startDate.setDate(startDate.getDate() + 1);
    }
    return days;
  }, [currentDate]);

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => {
      const eventDate = new Date(event.date);
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear() &&
        activeEventTypes.includes(event.type)
      );
    });
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    onDateSelect?.(date);
  };

  const handleViewAllClick = () => {
    setSelectedDate(null); // Clear local selection
    onViewAllEvents?.(); // Notify parent
  };

  const toggleEventType = (eventType: string) => {
    const newActiveTypes = activeEventTypes.includes(eventType)
      ? activeEventTypes.filter((type) => type !== eventType)
      : [...activeEventTypes, eventType];

    setActiveEventTypes(newActiveTypes);
    onEventTypeFilter?.(newActiveTypes);
  };

  const monthYearDisplay = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const isCurrentMonth = (date: Date) =>
    date.getMonth() === currentDate.getMonth();

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (date: Date) =>
    selectedDate &&
    date.getDate() === selectedDate.getDate() &&
    date.getMonth() === selectedDate.getMonth() &&
    date.getFullYear() === selectedDate.getFullYear();

  return (
    <Card className={cn('mx-auto w-full max-w-md lg:max-w-none', className)}>
      <CardHeader className='pb-4 text-center'>
        <h2 className='text-2xl font-bold text-gray-900'>Events Calendar</h2>
        <p className='text-sm text-gray-500'>Browse upcoming events</p>
      </CardHeader>

      <CardContent className='space-y-4'>
        <div className='mb-4 flex items-center justify-between'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => navigateMonth('prev')}
            className='p-2'
          >
            <ChevronLeft className='size-4' />
          </Button>
          <h3 className='text-lg font-semibold text-gray-900'>
            {monthYearDisplay}
          </h3>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => navigateMonth('next')}
            className='p-2'
          >
            <ChevronRight className='size-4' />
          </Button>
        </div>

        <div className='rounded-lg bg-gray-50 p-4'>
          <div className='mb-2 grid grid-cols-7 gap-1'>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div
                key={day}
                className='py-2 text-center text-sm font-medium text-gray-600'
              >
                {day}
              </div>
            ))}
          </div>
          <div className='grid grid-cols-7 gap-1'>
            {calendarDays.map((date, index) => {
              const dayEvents = getEventsForDate(date);
              const hasEvents = dayEvents.length > 0;
              const isCurrentMonthDay = isCurrentMonth(date);
              const isTodayDate = isToday(date);
              const isSelectedDate = isSelected(date);

              return (
                <button
                  key={index}
                  onClick={() => handleDateClick(date)}
                  className={cn(
                    'relative size-10 rounded-md text-sm transition-colors',
                    'hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500',
                    !isCurrentMonthDay && 'text-gray-400',
                    isSelectedDate &&
                      'bg-green-500 text-white hover:bg-green-600',
                    isTodayDate &&
                      !isSelectedDate &&
                      'ring-2 ring-inset ring-green-500', // Highlight for today
                    hasEvents && 'font-semibold',
                  )}
                >
                  {date.getDate()}
                  {hasEvents && (
                    <div className='absolute bottom-0.5 left-1/2 flex -translate-x-1/2 gap-0.5'>
                      {dayEvents.slice(0, 3).map((event, eventIndex) => (
                        <div
                          key={eventIndex}
                          className={cn(
                            'size-1.5 rounded-full',
                            eventTypeConfig[event.type].color,
                          )}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className='space-y-3'>
          <h4 className='text-sm font-semibold text-gray-900'>Legend</h4>
          <div className='grid grid-cols-2 gap-2'>
            {Object.entries(eventTypeConfig).map(([type, config]) => (
              <button
                key={type}
                onClick={() => toggleEventType(type)}
                className={cn(
                  'flex items-center gap-2 rounded-md p-2 text-sm transition-colors',
                  'hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500',
                  !activeEventTypes.includes(type) && 'opacity-50',
                )}
              >
                <div className={cn('size-3 rounded-full', config.color)} />
                <span className='text-gray-700'>{config.label}</span>
              </button>
            ))}
          </div>
        </div>

        <Button
          onClick={handleViewAllClick}
          className='w-full bg-green-600 text-white hover:bg-green-700'
        >
          View All Events
        </Button>
      </CardContent>
    </Card>
  );
};
