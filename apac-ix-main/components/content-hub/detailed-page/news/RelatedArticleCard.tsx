// components/news/RelatedArticleCard.tsx

/*
This component is responsible for displaying a card for related articles,
including the title, description, and image.
It is used to suggest other articles that may be of interest to the reader.
*/

// Imports
// import { Bookmark, BookmarkCheck } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import TagList, { TagColorVariant } from '@/components/ui/TagList';

// Types
interface RelatedArticleCardProps {
  id: string;
  title: string;
  date: string;
  summary?: string;
  imageUrl?: string;
  tags?: string[];
  tagColorVariant?: TagColorVariant;
  tagColorMap?: Record<string, TagColorVariant>;
  isBookmarked?: boolean;
  onToggleBookmark?: (id: string) => void;
  className?: string;
  animationDelay?: number;
  isInView?: boolean;
}

export default function RelatedArticleCard({
  id,
  title,
  date,
  summary,
  tags = [],
  tagColorVariant = 'red',
  tagColorMap,
  isBookmarked = false,
  onToggleBookmark,
  className,
  animationDelay = 0,
  isInView = false,
}: RelatedArticleCardProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border-0 shadow-sm transition-all duration-300 hover:shadow-md dark:bg-slate-800',
        isInView && 'duration-500 animate-in slide-in-from-right-10',
        'bg-white hover:-translate-y-1',
        className,
      )}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className='p-4'>
        <div className='mb-1 text-xs text-gray-500 dark:text-gray-400'>
          {date}
        </div>
        <h4 className='mb-2 text-base font-medium'>{title}</h4>
        {summary && (
          <p className='mb-3 line-clamp-2 text-xs text-gray-600 dark:text-gray-300'>
            {summary}
          </p>
        )}
        <div className='flex items-center justify-between'>
          {tags.length > 0 && (
            <TagList
              tags={tags}
              colorVariant={tagColorVariant}
              colorMap={tagColorMap}
              size='sm'
            />
          )}
          {onToggleBookmark && (
            <button
              onClick={() => onToggleBookmark(id)}
              className={cn(
                'text-gray-400 transition-colors duration-200 hover:text-purple-500',
              )}
              aria-label={
                isBookmarked ? 'Remove bookmark' : 'Bookmark this article'
              }
            >
              {/* {isBookmarked ? (
                <BookmarkCheck
                  size={14}
                  className='text-purple-500 transition-all duration-300'
                />
              ) : (
                <Bookmark size={14} />
              )} */}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
