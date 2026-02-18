/**
 * Event detail page (server component)
 *
 * Streams the main content under Suspense with a skeleton fallback.
 * Fetches and validates event data via `contentApi` and renders the composed
 * event view (header, actions, countdown, details, speakers, FAQs, and related).
 */
// app/content-hub/events/[id]/page.tsx

import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import { EventSkeleton } from '@/components/content-hub/detailed-page/events/EventSkeleton';
import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';
import EventHeader from '@/components/content-hub/detailed-page/events/EventHeader';
import EventCountdown from '@/components/content-hub/detailed-page/events/EventCountdown';
import EventActionButtons from '@/components/content-hub/detailed-page/events/EventActionButtons';
import EventAboutSection from '@/components/content-hub/detailed-page/events/EventAboutSection';
import EventSpeakerSection from '@/components/content-hub/detailed-page/events/EventSpeakerSection';
import EventFAQSection from '@/components/content-hub/detailed-page/events/EventFAQSection';
import RelatedEventsCarousel from '@/components/content-hub/detailed-page/events/RelatedEventsCarousel';
import EventDetailsCard from '@/components/content-hub/detailed-page/events/EventDetails';
import EventWhyAttendCard from '@/components/content-hub/detailed-page/events/EventWhyAttendCard';
import EventTagsCard from '@/components/content-hub/detailed-page/events/EventTagsCard';

import { contentApi } from '@/lib/api';
import { type Event } from '@/lib/schemas/content-hub/Events';

/**
 * SEO metadata for the Event detail page based on the event payload.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const event = await contentApi.getContentEventById(id);
    const title = event.title;
    const description = event.summary;
    const image = event.imageUrl;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'website',
        images: image ? [image] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: image ? [image] : undefined,
      },
    };
  } catch {
    return { title: 'Event', description: 'Event details' };
  }
}

export default function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<EventSkeleton />}>
      <EventPageContent params={params} />
    </Suspense>
  );
}

/**
 * Format localized date and time display for the event card/header.
 */
function formatDateTimeParts(
  isoStart: string,
  timeZone: string,
  isoEnd?: string,
) {
  const start = new Date(isoStart);
  const end = isoEnd ? new Date(isoEnd) : undefined;

  const date = new Intl.DateTimeFormat('en-AU', {
    dateStyle: 'long',
    timeZone,
  }).format(start);

  const time = new Intl.DateTimeFormat('en-AU', {
    timeStyle: 'short',
    timeZone,
  }).format(start);

  const endTime = end
    ? new Intl.DateTimeFormat('en-AU', {
        timeStyle: 'short',
        timeZone,
      }).format(end)
    : undefined;

  return { date, time, endTime };
}

/**
 * Server content for the Event detail page.
 * Fetches data, handles 404/notFound(), and renders the full layout.
 */
async function EventPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // ✅ await params in Next 15
  const { id } = await params;

  let event: Event | null = null;
  try {
    event = await contentApi.getContentEventById(id);
  } catch (e) {
    if (
      e instanceof Error &&
      (e.message.includes('404') || e.message.includes('Invalid event payload'))
    ) {
      notFound();
    }
    throw e;
  }

  const { date, time, endTime } = formatDateTimeParts(
    event.schedule.start,
    event.schedule.timeZone,
    event.schedule.end,
  );
  const endTimeSafe = endTime ?? '';

  return (
    <div className='flex min-h-screen flex-col bg-[#f9f9fb]'>
      <main className='container mx-auto max-w-7xl px-4 py-10 md:px-6'>
        {/* Breadcrumbs */}
        <div className='mb-6'>
          <DynamicBreadcrumb currentLabel={event.title} />
        </div>

        {/* Header */}
        <EventHeader
          title={event.title}
          date={date}
          time={time}
          attendees={event.counts.attendees}
          imageUrl={event.imageUrl}
          className='mb-10'
        />

        {/* Primary actions */}
        <EventActionButtons
          eventDetails={{
            title: event.title,
            description: event.summary,
            date,
            time,
            endTime: endTimeSafe,
            location: event.location.display,
            timezone: event.schedule.timeZone,
          }}
          className='mb-8'
        />

        {/* Countdown */}
        <EventCountdown
          eventDate={event.schedule.start}
          eventTime={time}
          className='mb-8'
        />

        {/* Main grid */}
        <div className='mb-12 grid gap-8 md:grid-cols-3'>
          {/* Main content (2/3) */}
          <div className='space-y-8 md:col-span-2'>
            <EventAboutSection
              description={event.descriptionHtml}
              keyHighlights={event.keyHighlights}
              communityFocus={event.communityFocus}
              className='bg-white'
            />

            <EventSpeakerSection
              speakers={event.speakers.map((s) => ({
                id: s.id,
                name: s.name,
                title: s.title ?? '',
                organization: s.organization ?? '',
                avatar: s.avatarUrl ?? '',
                profileUrl: `/speakers/${s.id}`,
              }))}
              className='bg-white'
              viewAllUrl='/speakers'
            />

            <EventFAQSection
              faqs={event.faqs.map((f) => ({
                question: f.question,
                answer: f.answerHtml,
              }))}
              className='bg-white'
            />
          </div>

          {/* Sidebar (1/3) */}
          <div className='space-y-6'>
            <EventDetailsCard
              date={date}
              time={time}
              endTime={endTimeSafe}
              location={event.location.display}
              capacity={event.counts.capacity}
              spotsLeft={event.counts.spotsLeft}
            />

            <EventTagsCard tags={event.tags} className='bg-white' />

            <EventWhyAttendCard benefits={event.benefits} />
          </div>
        </div>

        {/* Similar events */}
        <RelatedEventsCarousel
          events={event.similarEvents.map((e) => ({
            id: e.id,
            title: e.title,
            date: e.startsAt,
            imageUrl: e.imageUrl ?? '',
            isNew: false,
            isFeatured: false,
            url: `/content-hub/events/${e.id}`,
          }))}
          className='mb-12'
        />
      </main>
    </div>
  );
}

// Data fetching is centralized in lib/api.ts (contentApi.getContentEventById)
