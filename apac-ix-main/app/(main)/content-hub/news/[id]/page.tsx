/**
 * News article detail page (server component)
 *
 * Streams the article content with a skeleton fallback. Fetches article data via
 * `contentApi`, handles 404s, and renders meta, hero image, body, author and
 * related articles.
 */
// app/content-hub/news/[id]/page.tsx

import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';

import ArticleMeta from '@/components/content-hub/detailed-page/news/ArticleMeta';
import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';
import RelatedArticlesWrapper from '@/components/content-hub/detailed-page/news/RelatedArticlesWrapper';
import UserInfo from '@/components/ui/UserInfo';
import { ArticleSkeleton } from '@/components/content-hub/detailed-page/news/ArticleSkeleton';
import ArticleContent from '@/components/content-hub/detailed-page/news/ArticleContent';

import { type NewsArticle } from '@/lib/schemas/content-hub/News';
import { contentApi } from '@/lib/api';
import { PillTag, PillTagProps } from '@/components/ui/custom/PillTags';

/** Format a date string using en-AU short format. */
const formatDateAU = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('en-AU', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

/**
 * Internal data fetcher for the article. Kept local to avoid exporting
 * non-Next special exports from a page file.
 */
async function fetchArticleById(id: string): Promise<NewsArticle | null> {
  try {
    return await contentApi.getContentNewsById(id);
  } catch (error) {
    console.error('Error fetching article:', error);
    return null;
  }
}

const pillCategory: PillTagProps['category'] = 'news';

/**
 * Page wrapper: non-async. Streams async inner content under Suspense.
 */
export default function NewsArticlePage({
  params,
}: {
  // In Next 15, params is a Promise
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <NewsArticleContent params={params} />
    </Suspense>
  );
}

async function NewsArticleContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // ✅ await params before using
  const { id } = await params;

  const article = await fetchArticleById(id);
  if (!article) notFound();

  const relatedCards =
    article.related?.map((r) => ({
      id: r.id,
      title: r.title,
      date: typeof r.date === 'string' ? formatDateAU(r.date) : r.date,
      summary: r.summary ?? '',
      imageUrl: r.imageUrl ?? '',
      tags: r.tags ?? [],
    })) ?? [];

  return (
    <div className='flex min-h-screen flex-col'>
      <main className='container mx-auto max-w-7xl px-4 py-6'>
        {/* Breadcrumb */}
        <div className='mb-10'>
          <DynamicBreadcrumb currentLabel={article.title} />
        </div>

        {/* Meta + Actions */}
        <div className='mb-6 flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0'>
          <ArticleMeta date={article.date} readTime={article.readTime} />
        </div>

        {/* Title */}
        <h1 className='mb-4 text-3xl font-bold md:text-4xl'>{article.title}</h1>

        {/* Summary */}
        {article.summary && (
          <p className='mb-6 text-xl text-slate-600 dark:text-slate-300'>
            {article.summary}
          </p>
        )}

        {/* Tags */}
        {!!article.tags?.length && (
          <div className='mb-6 flex flex-wrap gap-2'>
            {article.tags.map((tag) => (
              <PillTag
                key={tag}
                text={tag}
                category={pillCategory}
                variant='primary'
              />
            ))}
          </div>
        )}

        {/* Hero Image */}
        <div className='relative mb-8 aspect-video w-full overflow-hidden rounded-xl'>
          <Image
            src={article.heroImage?.url ?? '/images/default-hero.jpg'}
            alt={article.heroImage?.alt ?? 'Image related to the article'}
            fill
            sizes='(max-width: 768px) 100vw, 1024px'
            className='object-cover'
            priority
          />
          <div className='absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4'>
            <p className='text-sm text-white'>
              {article.heroImage?.alt ?? 'Image related to the article'}
            </p>
          </div>
        </div>

        {/* Body + Sidebar */}
        <div className='grid grid-cols-1 gap-8 lg:grid-cols-12'>
          {/* Body */}
          <div className='lg:col-span-8'>
            <ArticleContent content={article.content} />

            {article.author && (
              <div className='mt-10 flex items-center gap-10 border-t border-slate-200 pt-6 dark:border-slate-700'>
                <UserInfo
                  name={article.author.name}
                  title={article.author.title}
                  organization={article.author.organization}
                  avatar={article.author.avatar}
                  size='lg'
                />
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className='space-y-8 lg:col-span-4'>
            <RelatedArticlesWrapper
              articles={relatedCards}
              className='rounded-xl'
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  // Build SEO metadata from the article payload where possible.
  const { id } = await params;
  try {
    const article = await contentApi.getContentNewsById(id);
    const title = article.title;
    const description = article.summary || '';
    const image = article.heroImage?.url;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'article',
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
    return { title: 'News', description: 'News article' };
  }
}
