// components/news/RelatedArticles.tsx
'use client';
import { useRef, useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import RelatedArticleCard from './RelatedArticleCard';
import { TagColorVariant } from '@/components/ui/TagList';

// Types
interface Article {
  id: string;
  title: string;
  date: string;
  summary?: string;
  imageUrl?: string;
  tags?: string[];
}

interface RelatedArticlesProps {
  articles: Article[];
  bookmarks?: { [key: string]: boolean };
  onToggleBookmark?: (id: string) => void;
  tagColorVariant?: TagColorVariant;
  tagColorMap?: Record<string, TagColorVariant>;
  className?: string;
}

export default function RelatedArticles({
  articles,
  bookmarks = {},
  onToggleBookmark,
  tagColorVariant = 'red',
  tagColorMap,
  className,
}: RelatedArticlesProps) {
  const relatedRef = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const currentRelatedRef = relatedRef.current;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasAnimated(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    if (currentRelatedRef) {
      observer.observe(currentRelatedRef);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={relatedRef} className={cn('mb-8', className)}>
      <h3 className='mb-4 flex items-center text-lg font-bold'>
        <span>Related Articles</span>
        <ChevronRight size={16} className='ml-1 text-purple-500' />
      </h3>

      <div className='space-y-4'>
        {articles.map((article, index) => (
          <RelatedArticleCard
            key={article.id}
            id={article.id}
            title={article.title}
            date={article.date}
            summary={article.summary}
            imageUrl={article.imageUrl}
            tags={article.tags}
            tagColorVariant={tagColorVariant}
            tagColorMap={tagColorMap}
            isBookmarked={bookmarks[article.id]}
            onToggleBookmark={onToggleBookmark}
            animationDelay={index * 150}
            isInView={hasAnimated} // Pass hasAnimated instead of isInView
          />
        ))}
      </div>
    </div>
  );
}
