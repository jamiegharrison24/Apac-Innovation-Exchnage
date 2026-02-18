// components/news/ArticleContent.tsx

/*

This component is responsible for displaying the article's content, 
including the main text and any images or media.

*/

// Imports
import { cn } from '@/lib/utils/ui';

// Types
interface ArticleContentProps {
  content: string;
  className?: string;
}

export default function ArticleContent({
  content,
  className,
}: ArticleContentProps) {
  return (
    // TODO: cn on another file later
    <article
      className={cn(
        // Base prose settings
        'prose prose-lg max-w-none dark:prose-invert',
        // Customizing specific elements
        'prose-headings:font-bold prose-headings:text-slate-800 dark:prose-headings:text-slate-200',
        'prose-p:text-slate-600 dark:prose-p:text-slate-300',
        'prose-strong:font-semibold prose-strong:text-slate-800 dark:prose-strong:text-white',
        'prose-a:text-primary hover:prose-a:text-primary/80',
        'prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-4 prose-blockquote:italic',
        'prose-ol:list-decimal prose-ul:list-disc',
        'prose-li:text-slate-600 dark:prose-li:text-slate-300',
        'prose-img:rounded-lg',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
