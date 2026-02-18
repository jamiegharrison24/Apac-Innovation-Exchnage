// components/ui/tag.tsx
import Link from 'next/link';
import { cn } from '@/lib/utils/ui';

// Define color variants for tags
export type TagColorVariant =
  | 'red'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'purple'
  | 'pink'
  | 'orange'
  | 'gray'
  | 'primary';

export interface TagProps {
  tag: string;
  colorVariant?: TagColorVariant;
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Map of color variants to Tailwind classes
export const tagColorVariants: Record<TagColorVariant, string> = {
  red: 'bg-red-500 text-white hover:bg-red-600',
  blue: 'bg-blue-500 text-white hover:bg-blue-600',
  green: 'bg-green-500 text-white hover:bg-green-600',
  yellow: 'bg-yellow-500 text-white hover:bg-yellow-600',
  purple: 'bg-purple-500 text-white hover:bg-purple-600',
  pink: 'bg-pink-500 text-white hover:bg-pink-600',
  orange: 'bg-orange-500 text-white hover:bg-orange-600',
  gray: 'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600',
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
};

// Map of size variants to Tailwind classes
export const tagSizeVariants: Record<string, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-sm font-medium',
};

const Tag = ({
  tag,
  colorVariant = 'gray',
  href,
  size = 'md',
  className,
}: TagProps) => {
  const TagComponent = () => (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full transition-colors',
        tagColorVariants[colorVariant],
        tagSizeVariants[size],
        className,
      )}
    >
      {tag}
    </span>
  );

  // If href is provided, wrap with Link
  if (href) {
    return (
      <Link href={href}>
        <TagComponent />
      </Link>
    );
  }

  // Otherwise just return the tag
  return <TagComponent />;
};

export { Tag };
