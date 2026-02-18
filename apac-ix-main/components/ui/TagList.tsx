// components/ui/TagList.tsx
import { cn } from '@/lib/utils/ui';
import { Tag, TagColorVariant } from '@/components/ui/Tag';

interface TagListProps {
  tags: string[];
  colorVariant?: TagColorVariant;
  colorMap?: Record<string, TagColorVariant>;
  size?: 'sm' | 'md' | 'lg';
  linkPrefix?: string;
  className?: string;
  tagClassName?: string;
}

export default function TagList({
  tags,
  colorVariant = 'gray',
  colorMap = {},
  size = 'md',
  linkPrefix = '',
  className,
  tagClassName,
}: TagListProps) {
  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {tags.map((tag) => (
        <Tag
          key={tag}
          tag={tag}
          colorVariant={colorMap[tag] || colorVariant}
          href={linkPrefix ? `${linkPrefix}${tag.toLowerCase()}` : undefined}
          size={size}
          className={tagClassName}
        />
      ))}
    </div>
  );
}

export type { TagColorVariant };
