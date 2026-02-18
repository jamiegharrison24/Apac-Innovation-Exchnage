'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';
import { contentApi } from '@/lib/api';
import { News } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils/date';
import Image from 'next/image';

interface NewsDetailContentProps {
  id: string;
}

export function NewsDetailContent({ id }: NewsDetailContentProps) {
  const [news, setNews] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNewsDetail = async () => {
      try {
        setLoading(true);
        const data = await contentApi.getNewsById(id);
        setNews(data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch news details:', err);
        setError('Failed to load news article. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    void fetchNewsDetail();
  }, [id]);

  return (
    <div className='container py-8'>
      <DynamicBreadcrumb
        customLabels={{
          '/news': 'News',
          [`/news/${id}`]: news?.title || 'News Article',
        }}
      />

      <Button
        variant='ghost'
        size='sm'
        className='mb-4 flex items-center text-muted-foreground'
        asChild
      >
        <Link href='/news'>
          <ChevronLeft className='mr-1 size-4' />
          Back to News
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
            <Skeleton className='h-4 w-24' />
          </div>
          <Skeleton className='aspect-video w-full rounded-md' />
          <div className='space-y-2'>
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-3/4' />
          </div>
        </div>
      ) : news ? (
        <article>
          <h1 className='mb-4 text-3xl font-bold'>{news.title}</h1>
          <div className='mb-6 flex items-center text-sm text-muted-foreground'>
            <span>{formatDate(news.date)}</span>
            <span className='mx-2'>•</span>
            <span>By {news.author?.name || 'Unknown Author'}</span>
          </div>

          {news.media && news.media.length > 0 && (
            <div className='mb-6'>
              <Image
                src={news.media[0]}
                alt={news.title}
                className='w-full rounded-lg object-cover'
                width={640}
                height={360}
                fill
              />
            </div>
          )}

          <div className='prose prose-slate max-w-none'>
            {news.content.split('\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </article>
      ) : (
        <div className='rounded-lg border p-6 text-center'>
          <p>News article not found.</p>
        </div>
      )}
    </div>
  );
}
