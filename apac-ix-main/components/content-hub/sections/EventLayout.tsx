// components/content-hub/sections/EventLayout.tsx
'use client';

import type React from 'react';
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Star, CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import EventCard from '../card/EventCard';
import { SectionHeader } from '../page/SectionHeader';
import { Button } from '@/components/ui/button';
import { CalendarEvent, EventsCalendar } from '../page/EventCalendar';
import { contentApi } from '@/lib/api';
import type { Event as CHEvent } from '@/lib/schemas/content-hub/Events';
import AddToCalendarModal from '@/components/content-hub/detailed-page/events/AddToCalendarModal';

/* ============================================================================
 * Types & Helpers (no any)
 * ========================================================================== */

type AllowedCalendarEventType =
  | 'conference'
  | 'webinar'
  | 'networking'
  | 'delegation';

const CALENDAR_EVENT_TYPES: AllowedCalendarEventType[] = [
  'conference',
  'webinar',
  'networking',
  'delegation',
];

const EVENTS_PAGE_SIZE = 4;

/**
 * Some feeds expose alternates in addition to `CHEvent.schedule`.
 * We intersect these optionals with CHEvent in helper signatures
 * so we can read them safely without `any`.
 */
type AltEventShape = {
  start?: string | Date;
  end?: string | Date;
  startDate?: string | Date;
  endDate?: string | Date;
  timezone?: string | null;
  location?: LocationLike;
  descriptionHtml?: string | null;
};

type LocationLike = {
  display?: string | null;
  venueName?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  region?: string | null;
  country?: string | null;
  joinUrl?: string | null;
} | null;

/** Strip unsafe/visual HTML; preserve basic line breaks. */
function stripHtml(html?: string | null): string {
  if (!html) return '';
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<\/(p|li)>/gi, '\n')
    .replace(/<br\s*\/?>(?=\s*\n?)/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Derive calendar “type” used for coloring dots in the calendar. */
function deriveCalendarType(e: CHEvent): AllowedCalendarEventType {
  const name = (e.category?.name || '').toLowerCase();
  if (name.includes('webinar') || e.format === 'online') return 'webinar';
  if (name.includes('network')) return 'networking';
  if (name.includes('delegation')) return 'delegation';
  if (name.includes('workshop')) return 'webinar';
  if (
    name.includes('summit') ||
    name.includes('forum') ||
    name.includes('conf')
  )
    return 'conference';
  return 'conference';
}

/* ------------------------------- Safe accessors ---------------------------- */

function getStart(
  evt: CHEvent & Partial<AltEventShape>,
): string | Date | undefined {
  return evt.schedule?.start ?? evt.start ?? evt.startDate ?? undefined;
}

function getEnd(
  evt: CHEvent & Partial<AltEventShape>,
): string | Date | undefined {
  return evt.schedule?.end ?? evt.end ?? evt.endDate ?? undefined;
}

function getTimezone(
  evt: CHEvent & Partial<AltEventShape>,
): string | undefined {
  const tz = evt.schedule?.timeZone ?? evt.timezone ?? undefined;
  return typeof tz === 'string' && tz.length > 0 ? tz : undefined;
}

function getLocation(evt: CHEvent & Partial<AltEventShape>): string {
  const loc = evt.location;
  if (!loc) return '';
  if (loc.display) return loc.display;
  const parts = [
    loc.venueName,
    loc.addressLine1,
    loc.addressLine2,
    loc.city,
    loc.region,
    loc.country,
  ].filter(Boolean);
  return parts.join(', ');
}

function getDescHtml(
  evt: CHEvent & Partial<AltEventShape>,
): string | undefined {
  return evt.descriptionHtml ?? undefined;
}

/* ============================================================================
 * Data Fetching
 * ========================================================================== */

async function fetchFeaturedEvent(): Promise<CHEvent | null> {
  const featured = await contentApi
    .getFeaturedEvents(1)
    .catch(() => [] as CHEvent[]);
  if (featured?.[0]) return featured[0];
  const upcoming = await contentApi
    .getLatestEvents(1)
    .catch(() => [] as CHEvent[]);
  return upcoming?.[0] ?? null;
}

async function fetchAllEvents(): Promise<CHEvent[]> {
  const all = await contentApi.getAllEvents(200).catch(() => [] as CHEvent[]);
  if (all.length) return all;
  const upcoming = await contentApi
    .getLatestEvents(200)
    .catch(() => [] as CHEvent[]);
  return upcoming;
}

/* ============================================================================
 * Skeletons
 * ========================================================================== */

const EventCardSkeleton: React.FC<{
  variant?: 'hero' | 'medium';
  className?: string;
}> = ({ variant = 'medium', className }) => {
  if (variant === 'hero') {
    return (
      <div
        className={cn(
          'relative h-[300px] w-full animate-pulse overflow-hidden rounded-2xl bg-muted sm:h-[380px]',
          className,
        )}
      >
        <div className='absolute inset-x-4 bottom-4 space-y-3 sm:inset-x-8 sm:bottom-8 sm:space-y-4'>
          <div className='flex gap-2'>
            <div className='h-6 w-20 rounded-full bg-muted-foreground/20 sm:h-7 sm:w-24' />
            <div className='h-6 w-24 rounded-full bg-muted-foreground/20 sm:h-7 sm:w-32' />
          </div>
          <div className='h-8 w-3/4 rounded bg-muted-foreground/20 sm:h-10' />
          <div className='h-4 w-full rounded bg-muted-foreground/20 sm:h-5' />
          <div className='flex flex-col gap-2 pt-2 sm:flex-row sm:gap-4 sm:pt-4'>
            <div className='h-8 w-full rounded bg-muted-foreground/20 sm:h-6 sm:w-48' />
            <div className='h-8 w-full rounded bg-muted-foreground/20 sm:h-6 sm:w-40' />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex animate-pulse flex-col overflow-hidden rounded-xl border bg-card sm:flex-row',
        className,
      )}
    >
      <div className='h-32 w-full shrink-0 bg-muted sm:h-auto sm:w-32 md:w-40' />
      <div className='flex-1 space-y-2 p-4 sm:p-5'>
        <div className='h-4 w-20 rounded-full bg-muted sm:h-5 sm:w-24' />
        <div className='h-5 w-5/6 rounded bg-muted sm:h-6' />
        <div className='h-3 w-2/3 rounded bg-muted sm:h-4' />
        <div className='h-8 w-full rounded bg-muted sm:h-10' />
        <div className='flex flex-col gap-2 pt-2 sm:flex-row'>
          <div className='h-6 w-full rounded bg-muted sm:h-8 sm:w-24' />
          <div className='h-6 w-full rounded bg-muted sm:h-8 sm:w-32' />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * Component
 * ========================================================================== */

export const EventLayout: React.FC<{
  initialFeatured?: CHEvent | null;
  initialEvents?: CHEvent[];
}> = ({ initialFeatured = null, initialEvents = [] }) => {
  const router = useRouter();

  /* --------------------------------- STATE --------------------------------- */

  // Data
  const [featuredEvent, setFeaturedEvent] = useState<CHEvent | null>(
    initialFeatured ?? null,
  );
  const [allEvents, setAllEvents] = useState<CHEvent[]>(initialEvents);
  const [isLoading, setIsLoading] = useState({ featured: true });

  // Calendar/list controls
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [filteredEventTypes, setFilteredEventTypes] =
    useState<string[]>(CALENDAR_EVENT_TYPES);
  const [selectedEvents, setSelectedEvents] = useState<CHEvent[]>([]);
  const [viewMode, setViewMode] = useState<'all' | 'date'>('all');
  const [visibleEventsCount, setVisibleEventsCount] =
    useState(EVENTS_PAGE_SIZE);

  // Add-to-Calendar modal
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [calendarEventDetails, setCalendarEventDetails] = useState<{
    title: string;
    description: string;
    startDate: string; // ISO
    endDate: string; // ISO
    location: string;
    timezone: string; // IANA tz
  } | null>(null);

  /* ------------------------------ DERIVED STATE ---------------------------- */

  // Deduplicate featured from list while preserving order.
  const knownEvents = useMemo(() => {
    const list = [...allEvents];
    if (featuredEvent && !list.find((e) => e.id === featuredEvent.id))
      list.unshift(featuredEvent);
    return list;
  }, [allEvents, featuredEvent]);

  /* -------------------------------- HANDLERS -------------------------------- */

  /** Navigate to event detail page. */
  const handleViewDetailsClick = useCallback(
    (eventId: string) => {
      const evt = knownEvents.find((e) => e.id === eventId);
      const href = `/content-hub/events/${evt?.id ?? eventId}`;
      router.push(href);
    },
    [knownEvents, router],
  );

  /** Prepare data and open Add-to-Calendar modal. */
  const handleAddToCalendarClick = useCallback(
    (eventId: string) => {
      const evt = knownEvents.find((e) => e.id === eventId);
      if (!evt) return;

      const startRaw = getStart(evt);
      if (!startRaw) return;

      const start = new Date(startRaw);
      if (Number.isNaN(start.valueOf())) return;

      const endRaw = getEnd(evt);
      const end = endRaw
        ? new Date(endRaw)
        : new Date(start.getTime() + 60 * 60 * 1000);
      if (Number.isNaN(end.valueOf())) return;

      const tz =
        getTimezone(evt) ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
      const description = evt.summary || stripHtml(getDescHtml(evt)) || '';

      setCalendarEventDetails({
        title: evt.title,
        description,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        location: getLocation(evt),
        timezone: tz || 'UTC',
      });

      setIsCalendarModalOpen(true);
    },
    [knownEvents],
  );

  /** Calendar date selection → filter list to that day & types. */
  const handleDateSelect = useCallback(
    (date: Date) => {
      setViewMode('date');
      setVisibleEventsCount(EVENTS_PAGE_SIZE);
      setSelectedDate(date);

      const eventsForDate = allEvents.filter((e) => {
        const s = getStart(e);
        if (!s) return false;
        const d = new Date(s);
        if (Number.isNaN(d.valueOf())) return false;

        const type = deriveCalendarType(e);
        return (
          d.getDate() === date.getDate() &&
          d.getMonth() === date.getMonth() &&
          d.getFullYear() === date.getFullYear() &&
          filteredEventTypes.includes(type)
        );
      });

      setSelectedEvents(eventsForDate);
    },
    [allEvents, filteredEventTypes],
  );

  const handleEventTypeFilter = (types: string[]) => {
    setFilteredEventTypes(types);
    if (selectedDate) handleDateSelect(selectedDate);
  };

  const handleViewAllEvents = () => {
    setViewMode('all');
    setSelectedDate(null);
    setVisibleEventsCount(EVENTS_PAGE_SIZE);
  };

  const handleShowMore = () => {
    setVisibleEventsCount((prev) => prev + EVENTS_PAGE_SIZE);
  };

  /* --------------------------------- EFFECTS -------------------------------- */

  // One-time bootstrapping for featured + all events.
  const hasFetchedRef = useRef(false);
  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    let mounted = true;
    setIsLoading({ featured: featuredEvent === null });

    (async () => {
      const [featured, all] = await Promise.all([
        featuredEvent ? Promise.resolve(featuredEvent) : fetchFeaturedEvent(),
        initialEvents.length
          ? Promise.resolve(initialEvents)
          : fetchAllEvents(),
      ]);
      if (!mounted) return;
      setFeaturedEvent(featured ?? null);
      setAllEvents(all);
      setIsLoading({ featured: false });
    })().catch(() => {
      if (mounted) setIsLoading({ featured: false });
    });

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* --------------------------- Calendar event dots -------------------------- */

  const calendarEvents = useMemo<CalendarEvent[]>(
    () =>
      allEvents.map((e) => {
        const dateRaw = getStart(e);
        const safeDate =
          dateRaw && !Number.isNaN(new Date(dateRaw).valueOf())
            ? new Date(dateRaw)
            : new Date(0);
        return {
          id: e.id,
          title: e.title,
          date: safeDate,
          type: deriveCalendarType(e),
          description: e.summary || stripHtml(getDescHtml(e)),
        };
      }),
    [allEvents],
  );

  /* --------------------------------- RENDER -------------------------------- */

  const eventsToDisplay =
    viewMode === 'all'
      ? allEvents.slice(0, visibleEventsCount)
      : selectedEvents;

  const eventsDisplayTitle =
    viewMode === 'all'
      ? 'All Upcoming Events'
      : selectedDate
        ? `Events on ${selectedDate.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}`
        : 'Select a date to view events';

  return (
    <div className='space-y-8 sm:space-y-10 md:space-y-16'>
      {/* Featured */}
      <section>
        <SectionHeader icon={Star} type='event'>
          Featured Event
        </SectionHeader>

        {isLoading.featured ? (
          <EventCardSkeleton variant='hero' />
        ) : featuredEvent ? (
          <EventCard
            size='hero'
            event={featuredEvent}
            onViewDetailsClick={handleViewDetailsClick}
            onAddToCalendarClick={handleAddToCalendarClick}
          />
        ) : (
          <p className='py-10 text-center text-muted-foreground'>
            No featured event available.
          </p>
        )}
      </section>

      {/* Calendar + List */}
      <section>
        <SectionHeader icon={CalendarDays} type='event'>
          Calendar View
        </SectionHeader>

        <div className='grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-12'>
          <div className='lg:col-span-1'>
            <EventsCalendar
              events={calendarEvents}
              onDateSelect={handleDateSelect}
              onEventTypeFilter={handleEventTypeFilter}
              onViewAllEvents={handleViewAllEvents}
            />
          </div>

          <div className='space-y-6 lg:col-span-2'>
            <div>
              <h2 className='text-2xl font-bold text-foreground'>
                {eventsDisplayTitle}
              </h2>
            </div>

            {eventsToDisplay.length > 0 ? (
              <div className='space-y-4'>
                {eventsToDisplay.map((e) => (
                  <EventCard
                    key={e.id}
                    size='medium'
                    event={e}
                    onViewDetailsClick={handleViewDetailsClick}
                    onAddToCalendarClick={handleAddToCalendarClick}
                  />
                ))}
              </div>
            ) : viewMode === 'date' ? (
              <div className='flex h-full min-h-[200px] items-center justify-center rounded-lg border border-dashed'>
                <p className='text-muted-foreground'>
                  No events scheduled for this date.
                </p>
              </div>
            ) : null}

            {viewMode === 'all' && visibleEventsCount < allEvents.length && (
              <div className='mt-8 flex justify-center'>
                <Button onClick={handleShowMore} variant='outline'>
                  Show More
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Add to Calendar Modal */}
      {calendarEventDetails && (
        <AddToCalendarModal
          isOpen={isCalendarModalOpen}
          onClose={() => setIsCalendarModalOpen(false)}
          eventDetails={calendarEventDetails}
        />
      )}
    </div>
  );
};
