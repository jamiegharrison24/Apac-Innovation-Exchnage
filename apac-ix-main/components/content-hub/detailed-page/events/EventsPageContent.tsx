'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';
import { contentApi } from '@/lib/api';
import type { Event as CHEvent } from '@/lib/schemas/content-hub/Events';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils/date';

export function EventsPageContent() {
  const [events, setEvents] = useState<CHEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const data = await contentApi.getLatestEvents(6);
        setEvents(data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch events:', err);
        setError('Failed to load events. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    void fetchEvents();
  }, []);

  // Function to determine if an event is upcoming or past
  const isUpcoming = (eventDate: string) => {
    return new Date(eventDate) > new Date();
  };

  return (
    <div className='container py-8'>
      <DynamicBreadcrumb />
      <h1 className='mb-6 text-3xl font-bold'>Events</h1>

      {error && (
        <div className='mb-6 rounded-md bg-destructive/10 p-4 text-destructive'>
          {error}
        </div>
      )}

      <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
        {loading ? (
          // Loading skeletons
          Array(6)
            .fill(0)
            .map((_, i) => (
              <div key={i} className='rounded-lg border p-4 shadow-sm'>
                <Skeleton className='mb-3 aspect-video w-full rounded-md' />
                <div className='mb-2 flex items-center justify-between'>
                  <Skeleton className='h-6 w-24 rounded' />
                  <Skeleton className='h-4 w-20' />
                </div>
                <Skeleton className='mb-2 h-6 w-3/4' />
                <Skeleton className='mb-3 h-4 w-full' />
                <Skeleton className='mb-3 h-4 w-5/6' />
                <div className='flex items-center justify-between'>
                  <Skeleton className='h-4 w-24' />
                  <Skeleton className='h-4 w-24' />
                </div>
              </div>
            ))
        ) : events.length > 0 ? (
          events.map((event) => {
            const upcoming = isUpcoming(event.schedule.start);

            return (
              <div key={event.id} className='rounded-lg border p-4 shadow-sm'>
                {event.imageUrl ? (
                  <div className='mb-3 aspect-video w-full overflow-hidden rounded-md'>
                    <Image
                      src={event.imageUrl}
                      alt={event.title}
                      width={800}
                      height={450}
                      className='size-full object-cover'
                    />
                  </div>
                ) : (
                  <div className='mb-3 aspect-video rounded-md bg-muted'></div>
                )}
                <div className='mb-2 flex items-center justify-between'>
                  <span
                    className={`rounded px-2 py-1 text-sm font-medium ${
                      upcoming
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {upcoming ? 'Upcoming' : 'Past'}
                  </span>
                  <span className='text-sm text-muted-foreground'>
                    {formatDate(event.schedule.start)}
                  </span>
                </div>
                <h2 className='mb-2 text-xl font-semibold'>{event.title}</h2>
                <p className='mb-3 line-clamp-2 text-muted-foreground'>
                  {event.summary}
                </p>
                <div className='flex items-center justify-between'>
                  {event.tags && event.tags.length > 0 && (
                    <span className='text-sm text-muted-foreground'>
                      {event.tags.length} tag
                      {event.tags.length !== 1 ? 's' : ''}
                    </span>
                  )}
                  <Link
                    href={`/content-hub/events/${event.id}`}
                    className='text-sm font-medium text-primary hover:underline'
                  >
                    View details
                  </Link>
                </div>
              </div>
            );
          })
        ) : (
          <div className='col-span-full rounded-lg border p-6 text-center'>
            <p>No events available at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
