// components/news/ArticleAuthorInfo.tsx

/*
This component is responsible for displaying the author's information, 
including their name, avatar, and bio.
*/

// Imports
import { cn } from '@/lib/utils/ui';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

// Types
interface AuthorProps {
  name: string;
  title?: string;
  organization?: string;
  avatar?: string;
  className?: string;
}

export default function ArticleAuthorInfo({
  name,
  title,
  organization,
  avatar = '/images/avatar-placeholder.png',
  className,
}: AuthorProps) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

  return (
    <div
      className={cn('flex items-center py-5 dark:border-slate-800', className)}
    >
      <Avatar className='mr-4 size-12'>
        <AvatarImage src={avatar} alt={name} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div>
        <h4 className='text-base font-medium'>{name}</h4>
        {(title || organization) && (
          <p className='text-sm text-muted-foreground'>
            {title}
            {title && organization && <span>, </span>}
            {organization}
          </p>
        )}
      </div>
    </div>
  );
}
