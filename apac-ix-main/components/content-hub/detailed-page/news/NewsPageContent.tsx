'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';
import { contentApi } from '@/lib/api';
import { News } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils/date';
import Image from 'next/image';

export function NewsPageContent() {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const data = await contentApi.getLatestNews(5);
        setNews(data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch news:', err);
        setError('Failed to load news. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    void fetchNews();
  }, []);

  return (
    <div className='container py-8'>
      <DynamicBreadcrumb />
      <h1 className='mb-6 text-3xl font-bold'>News</h1>

      {error && (
        <div className='mb-6 rounded-md bg-destructive/10 p-4 text-destructive'>
          {error}
        </div>
      )}

      <div className='space-y-8'>
        {loading ? (
          // Loading skeletons
          Array(3)
            .fill(0)
            .map((_, i) => (
              <div key={i} className='rounded-lg border p-6 shadow-sm'>
                <div className='flex flex-col gap-6 md:flex-row'>
                  <div className='md:w-1/3'>
                    <Skeleton className='aspect-video w-full rounded-md' />
                  </div>
                  <div className='md:w-2/3'>
                    <Skeleton className='mb-2 h-8 w-3/4' />
                    <Skeleton className='mb-3 h-4 w-1/4' />
                    <Skeleton className='mb-2 h-4 w-full' />
                    <Skeleton className='mb-2 h-4 w-full' />
                    <Skeleton className='mb-4 h-4 w-3/4' />
                    <Skeleton className='h-4 w-1/4' />
                  </div>
                </div>
              </div>
            ))
        ) : news.length > 0 ? (
          news.map((item) => (
            <div key={item.id} className='rounded-lg border p-6 shadow-sm'>
              <div className='flex flex-col gap-6 md:flex-row'>
                <div className='md:w-1/3'>
                  {item.media && item.media.length > 0 ? (
                    <Image
                      src={item.media[0]}
                      alt={item.title}
                      className='aspect-video w-full rounded-md object-cover'
                      width={640}
                      height={360}
                      fill
                    />
                  ) : (
                    <div className='aspect-video rounded-md bg-muted'></div>
                  )}
                </div>
                <div className='md:w-2/3'>
                  <h2 className='mb-2 text-2xl font-semibold'>{item.title}</h2>
                  <p className='mb-3 text-sm text-muted-foreground'>
                    {formatDate(item.date)} • By{' '}
                    {item.author?.name || 'Unknown Author'}
                  </p>
                  <p className='mb-4 line-clamp-3'>{item.content}</p>
                  <Link
                    href={`/news/${item.id}`}
                    className='text-sm font-medium text-primary hover:underline'
                  >
                    Read full story
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className='rounded-lg border p-6 text-center'>
            <p>No news articles available at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
