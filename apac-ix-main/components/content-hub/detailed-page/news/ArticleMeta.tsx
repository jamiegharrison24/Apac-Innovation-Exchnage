// components/ui/ArticleMeta.tsx

/*
This component is responsible for displaying the article's metadata, including the author, date, tags
to provide context about the article's publication.
*/

// Imports
import UserInfo from '@/components/ui/UserInfo';
import { cn } from '@/lib/utils/ui';
import { Clock2 } from 'lucide-react';

// Types
interface ArticleMetaProps {
  date: string;
  readTime?: string;
  author?: {
    name: string;
    title?: string;
    organization?: string;
    avatar?: string;
  };
  className?: string;
}

export default function ArticleMeta({
  date,
  readTime,
  author,
  className,
}: ArticleMetaProps) {
  const formattedDate = new Date(date).toLocaleDateString('en-AU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className={cn('space-y-4', className)}>
      {/* Author & Date */}
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4'>
        {author && <UserInfo name={author.name} size='sm' />}

        <div className='flex items-center gap-2 text-sm text-muted-foreground'>
          {author && <span className='hidden sm:inline'>•</span>}
          <time dateTime={date}>{formattedDate}</time>

          {readTime && (
            <>
              <span className='hidden sm:inline'>•</span>
              <Clock2 className='size-4' />
              <span>{readTime}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
