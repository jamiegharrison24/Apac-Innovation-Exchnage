// components/news/ArticleHeader.tsx

/*

This component is responsible for displaying the article's header, including the title, description
to provide context about the article's content.

*/

// Imports
import Image from 'next/image';

// Types
interface ArticleHeaderProps {
  title: string;
  summary: string;
  imageUrl: string;
}

export default function ArticleHeader({
  title,
  summary,
  imageUrl,
}: ArticleHeaderProps) {
  return (
    <header className='space-y-6'>
      <h1 className='text-3xl font-bold tracking-tight md:text-4xl'>{title}</h1>
      <p className='text-xl text-muted-foreground'>{summary}</p>

      <div className='relative aspect-video w-full overflow-hidden rounded-lg'>
        <Image
          src={imageUrl || '/images/placeholder.jpg'}
          alt={title}
          fill
          className='object-cover'
          priority
        />
      </div>
    </header>
  );
}
