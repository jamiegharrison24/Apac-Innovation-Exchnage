// components/ui/UserInfo.tsx

/*
This component is responsible for displaying a user's information,
including their name, avatar, title, and organization.
*/

// Imports
import { cn } from '@/lib/utils/ui';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

// Types
export interface UserInfoProps {
  name: string;
  title?: string;
  organization?: string;
  avatar?: string;
  size?: 'sm' | 'md' | 'lg';
  layout?: 'row' | 'column';
  avatarBorderColor?: string;
  nameClassName?: string;
  titleClassName?: string;
  avatarClassName?: string;
  textAlign?: 'left' | 'center' | 'right';
  className?: string;
}

export default function UserInfo({
  name,
  title,
  organization,
  avatar = '/images/avatar-placeholder.png',
  size = 'md',
  layout = 'row',
  avatarBorderColor,
  nameClassName,
  titleClassName,
  avatarClassName,
  textAlign = 'left',
  className,
}: UserInfoProps) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

  // Define size variants
  const sizeVariants = {
    sm: {
      avatar: 'h-8 w-8',
      wrapper: 'gap-2',
      name: 'text-sm',
      meta: 'text-xs',
    },
    md: {
      avatar: 'h-10 w-10',
      wrapper: 'gap-3',
      name: 'text-base',
      meta: 'text-sm',
    },
    lg: {
      avatar: 'h-16 w-16',
      wrapper: 'gap-4',
      name: 'text-lg',
      meta: 'text-sm',
    },
  };

  // Text alignment classes
  const textAlignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  // Layout classes
  const layoutClasses = {
    row: 'flex-row items-center',
    column: 'flex-col items-center',
  };

  return (
    <div
      className={cn(
        'flex',
        layoutClasses[layout],
        layout === 'row' ? sizeVariants[size].wrapper : 'gap-2',
        className,
      )}
    >
      <Avatar
        className={cn(
          sizeVariants[size].avatar,
          avatarBorderColor && `border-2 ${avatarBorderColor}`,
          avatarClassName,
        )}
      >
        <AvatarImage src={avatar} alt={name} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div
        className={cn(
          textAlignClasses[textAlign],
          layout === 'column' && 'mt-2',
        )}
      >
        <h4
          className={cn('font-medium', sizeVariants[size].name, nameClassName)}
        >
          {name}
        </h4>
        {(title || organization) && (
          <p
            className={cn(
              'text-muted-foreground',
              sizeVariants[size].meta,
              titleClassName,
            )}
          >
            {title}
            {title && organization && <span>, </span>}
            {organization}
          </p>
        )}
      </div>
    </div>
  );
}
