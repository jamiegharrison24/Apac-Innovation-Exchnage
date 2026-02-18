'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Calendar, Tag } from 'lucide-react';
import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';
import { contentApi } from '@/lib/api';
import { Event } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate, isFutureDate } from '@/lib/utils/date';
import Image from 'next/image';

interface EventDetailContentProps {
  id: string;
}

export function EventDetailContent({ id }: EventDetailContentProps) {
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEventDetail = async () => {
      try {
        setLoading(true);
        const data = await contentApi.getEventById(id);
        setEvent(data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch event details:', err);
        setError('Failed to load event details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    void fetchEventDetail();
  }, [id]);

  const isUpcoming = event ? isFutureDate(event.eventDate) : false;

  return (
    <div className='container py-8'>
      <DynamicBreadcrumb
        customLabels={{
          '/events': 'Events',
          [`/events/${id}`]: event?.title || 'Event Details',
        }}
      />

      <Button
        variant='ghost'
        size='sm'
        className='mb-4 flex items-center text-muted-foreground'
        asChild
      >
        <Link href='/content-hub/events'>
          <ChevronLeft className='mr-1 size-4' />
          Back to Events
        </Link>
      </Button>

      {error && (
        <div className='mb-6 rounded-md bg-destructive/10 p-4 text-destructive'>
          {error}
        </div>
      )}

      {loading ? (
        <div className='space-y-4'>
          <Skeleton className='h-12 w-3/4' />
          <div className='flex items-center space-x-2'>
            <Skeleton className='h-4 w-32' />
          </div>
          <Skeleton className='aspect-video w-full rounded-md' />
          <div className='space-y-2'>
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-3/4' />
          </div>
        </div>
      ) : event ? (
        <article>
          <div className='mb-4 flex items-center'>
            <Badge variant={isUpcoming ? 'default' : 'secondary'}>
              {isUpcoming ? 'Upcoming' : 'Past'}
            </Badge>
          </div>

          <h1 className='mb-4 text-3xl font-bold'>{event.title}</h1>

          <div className='mb-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground'>
            <div className='flex items-center'>
              <Calendar className='mr-2 size-4' />
              <span>{formatDate(event.eventDate)}</span>
            </div>
          </div>

          {event.media && event.media.length > 0 && (
            <div className='mb-6'>
              <Image
                src={event.media[0]}
                alt={event.title}
                className='w-full rounded-lg object-cover'
                width={640}
                height={360}
                fill
              />
            </div>
          )}

          <div className='prose prose-slate mb-8 max-w-none'>
            {event.details.split('\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {event.skills && event.skills.length > 0 && (
            <div className='mb-6'>
              <h2 className='mb-2 text-lg font-semibold'>Related Skills</h2>
              <div className='flex flex-wrap gap-2'>
                {event.skills.map((skill, index) => (
                  <Badge
                    key={index}
                    variant='outline'
                    className='flex items-center'
                  >
                    <Tag className='mr-1 size-3' />
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </article>
      ) : (
        <div className='rounded-lg border p-6 text-center'>
          <p>Event not found.</p>
        </div>
      )}
    </div>
  );
}
