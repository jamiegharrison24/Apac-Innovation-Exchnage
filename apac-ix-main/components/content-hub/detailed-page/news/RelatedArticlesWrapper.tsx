// components/news/RelatedArticlesWrapper.tsx
'use client';
import { useState } from 'react';
import RelatedArticles from './RelatedArticles';
import { TagColorVariant } from '@/components/ui/TagList';

interface Article {
  id: string;
  title: string;
  date: string;
  summary?: string;
  imageUrl?: string;
  tags?: string[];
}

interface RelatedArticlesWrapperProps {
  articles: Article[];
  tagColorVariant?: TagColorVariant;
  tagColorMap?: Record<string, TagColorVariant>;
  className?: string;
}

export default function RelatedArticlesWrapper({
  articles,
  tagColorVariant = 'red', // Default color for tags
  tagColorMap = {
    Technology: 'blue',
    AI: 'purple',
    Collaboration: 'green',
    Computing: 'orange',
    Analysis: 'yellow',
    Partnership: 'pink',
    Quantum: 'primary',
    // Add more mappings as needed
  },
  className,
}: RelatedArticlesWrapperProps) {
  const [bookmarks, setBookmarks] = useState<{ [key: string]: boolean }>({});

  const handleToggleBookmark = (id: string) => {
    setBookmarks((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
    console.log(
      `Article ${id} ${bookmarks[id] ? 'unbookmarked' : 'bookmarked'}`,
    );
  };

  return (
    <RelatedArticles
      articles={articles}
      bookmarks={bookmarks}
      onToggleBookmark={handleToggleBookmark}
      tagColorVariant={tagColorVariant}
      tagColorMap={tagColorMap}
      className={className}
    />
  );
}
