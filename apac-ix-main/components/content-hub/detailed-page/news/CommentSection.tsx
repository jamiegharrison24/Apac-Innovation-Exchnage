// components/news/CommentSection.tsx

/*
This component is responsible for displaying the comment section of the article,
including the comment form and the list of comments.
*/

// Imports
'use client';

import { useState, useRef, useEffect } from 'react';
import { ThumbsUp, MessageSquare, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import CommentInput from '@/components/content-hub/detailed-page/news/CommentInput';
import UserInfo from '@/components/ui/UserInfo';

// Types
interface CommentUser {
  name: string;
  avatar: string;
  organization?: string;
}

export interface Comment {
  id: string;
  user: CommentUser;
  content: string;
  timestamp: string;
  likesCount?: number;
  isInForeignLanguage?: boolean;
  translationAvailable?: boolean;
}

export interface CommentSectionProps {
  comments: Comment[];
  totalComments: number;
  className?: string;
  initialVisibleCount?: number;
}

export default function CommentSection({
  comments,
  totalComments,
  className,
  initialVisibleCount = 2,
}: CommentSectionProps) {
  const [visibleComments, setVisibleComments] = useState(initialVisibleCount);
  const [likedComments, setLikedComments] = useState<Record<string, boolean>>(
    {},
  );
  const [translatedComments, setTranslatedComments] = useState<
    Record<string, boolean>
  >({});

  const [newlyLoadedCommentIndices, setNewlyLoadedCommentIndices] = useState<
    number[]
  >([]);
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  // Add this useEffect to handle changes to the comments array
  useEffect(() => {
    // If the number of comments changes, we might need to update our visible count
    // This helps when new comments are added to the array
    if (comments.length < visibleComments) {
      // If comments were removed and we're showing more than exist
      setVisibleComments(Math.max(initialVisibleCount, comments.length));
    } else if (comments.length > totalComments) {
      setVisibleComments(comments.length);
    }
  }, [comments.length, initialVisibleCount, totalComments, visibleComments]);

  // Load more comments when the component is in view and the user scrolls
  useEffect(() => {
    // Capture the current ref value in a variable
    const currentSection = sectionRef.current;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.1, rootMargin: '0px 0px -100px 0px' },
    );

    // Use the variable for observing
    if (currentSection) {
      observer.observe(currentSection);
    }

    return () => {
      // Use the same variable for cleanup
      if (currentSection) {
        observer.unobserve(currentSection);
      }
    };
  }, []);

  const handleAddComment = (content: string, language: 'EN' | 'CN') => {
    console.log('New comment:', content, 'Language:', language);
    // TODO: Implement add comment functionality
  };

  const toggleLike = (commentId: string) => {
    setLikedComments((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const toggleTranslation = (commentId: string) => {
    setTranslatedComments((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const loadMore = () => {
    const previousCount = visibleComments;
    const newCount = Math.min(previousCount + 2, comments.length);

    const newIndices = Array.from(
      { length: newCount - previousCount },
      (_, i) => previousCount + i,
    );

    setVisibleComments(newCount);
    setNewlyLoadedCommentIndices(newIndices);

    setTimeout(() => {
      const commentElements = document.querySelectorAll('.comment-card');
      if (commentElements[previousCount]) {
        commentElements[previousCount].scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }

      setTimeout(() => {
        setNewlyLoadedCommentIndices([]);
      }, 1000);
    }, 150);
  };

  const formatTimestamp = (timestamp: string) => {
    const commentDate = new Date(timestamp);
    const now = new Date();
    const diffHours = Math.round(
      (now.getTime() - commentDate.getTime()) / (1000 * 60 * 60),
    );

    if (diffHours < 24) {
      return `${diffHours} hours ago`;
    } else {
      return commentDate.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        hour12: true,
      });
    }
  };

  return (
    <div ref={sectionRef} className={cn('mt-8', className)}>
      <h3
        className={cn(
          'mb-6 flex items-center text-xl font-bold transition-all duration-500',
          isInView ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
        )}
      >
        <span>Discussion</span>
        {totalComments > 0 && (
          <span className='ml-2 rounded-full bg-gray-200 px-2 py-0.5 text-sm text-gray-700 dark:bg-slate-700 dark:text-slate-300'>
            {totalComments}
          </span>
        )}
      </h3>

      {/* Comment Input */}
      <div
        className={cn(
          'transition-all duration-500',
          isInView ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
        )}
        style={{ transitionDelay: '100ms' }}
      >
        <CommentInput userName='JD' onSubmit={handleAddComment} />
      </div>

      {/* Comments List */}
      <div className='space-y-6'>
        {comments.slice(0, visibleComments).map((comment, index) => {
          // const initials = comment.user.name
          //   .split(' ')
          //   .map((part) => part[0])
          //   .join('')
          //   .toUpperCase()
          //   .substring(0, 2);

          const isLiked = !!likedComments[comment.id];
          const showTranslation = !!translatedComments[comment.id];
          const isNewlyLoaded = newlyLoadedCommentIndices.includes(index);

          const animationDelay = `${(index + 1) * 150}ms`;

          return (
            <div
              key={comment.id}
              className={cn(
                'rounded-lg border border-gray-200 bg-white p-4 transition-all hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:shadow-slate-800/50',
                isNewlyLoaded ? 'animate-waterfall' : 'duration-500 ease-out',
                isInView && !isNewlyLoaded
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-16 opacity-0',
              )}
              style={{
                transitionDelay: isNewlyLoaded ? '0ms' : animationDelay,
                animationDelay: isNewlyLoaded ? '150ms' : undefined,
              }}
            >
              <div className='mb-2 flex justify-between'>
                {/* User Info */}
                <UserInfo
                  name={comment.user.name}
                  organization={comment.user.organization}
                  avatar={comment.user.avatar}
                  size='sm'
                />

                <span className='text-xs text-gray-400'>
                  {formatTimestamp(comment.timestamp)}
                </span>
              </div>

              {/* Comment Content */}
              <div className='mt-2'>
                <p className='text-sm text-gray-700 dark:text-slate-300'>
                  {comment.content}
                </p>

                <div className='mt-3 flex items-center space-x-4'>
                  <button
                    onClick={() => toggleLike(comment.id)}
                    className={cn(
                      'flex items-center text-xs transition-all duration-200 hover:scale-110 active:scale-95',
                      isLiked
                        ? 'text-purple-600 dark:text-purple-400'
                        : 'text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-300',
                    )}
                    aria-label={isLiked ? 'Unlike' : 'Like'}
                  >
                    <ThumbsUp
                      className={cn(
                        'mr-1 size-4 transition-transform',
                        isLiked && 'animate-heartbeat',
                      )}
                    />
                    <span>{(comment.likesCount || 0) + (isLiked ? 1 : 0)}</span>
                  </button>

                  <button className='flex items-center text-xs text-gray-500 transition-all duration-200 hover:scale-110 hover:text-gray-700 active:scale-95 dark:text-slate-400 dark:hover:text-slate-300'>
                    <MessageSquare className='mr-1 size-4' />
                    <span>Reply</span>
                  </button>

                  <button className='flex items-center text-xs text-gray-500 transition-all duration-200 hover:scale-110 hover:text-gray-700 active:scale-95 dark:text-slate-400 dark:hover:text-slate-300'>
                    <Share2 className='mr-1 size-4' />
                    <span>Share</span>
                  </button>

                  {comment.isInForeignLanguage &&
                    comment.translationAvailable && (
                      <span
                        onClick={() => toggleTranslation(comment.id)}
                        className='ml-auto cursor-pointer text-xs text-purple-600 transition-all duration-200 hover:scale-105 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300'
                      >
                        {showTranslation
                          ? 'Show Original'
                          : 'Translate to English'}
                      </span>
                    )}
                </div>

                {/* Translated Comment  TODO (Optional): If possible have server AI API to handle translation*/}
                {comment.isInForeignLanguage &&
                  comment.translationAvailable &&
                  showTranslation && (
                    <div className='mt-3 border-l-2 border-purple-400 bg-gray-50 py-2 pl-3 text-sm text-gray-600 duration-300 animate-in fade-in slide-in-from-left-10 dark:border-purple-500 dark:bg-slate-800/50 dark:text-slate-400'>
                      <div className='mb-1 flex items-center'>
                        <svg
                          className='mr-1 size-4 text-purple-600 dark:text-purple-400'
                          fill='currentColor'
                          viewBox='0 0 20 20'
                          xmlns='http://www.w3.org/2000/svg'
                        >
                          <path d='M9.382 2.024a1 1 0 011.236 0l5.58 4.028c.402.29.645.725.645 1.193v5.51c0 .468-.243.903-.645 1.193l-5.58 4.028a1 1 0 01-1.236 0l-5.58-4.028a1.27 1.27 0 01-.645-1.193v-5.51c0-.468.243-.903.645-1.193l5.58-4.028z'></path>
                        </svg>
                        <span className='text-xs font-medium text-purple-600 dark:text-purple-400'>
                          AI Translation
                        </span>
                      </div>
                      <p>
                        I&apos;m very happy to see the development of this
                        cooperation. This will provide valuable opportunities
                        for researchers from both countries to work together to
                        solve practical challenges in quantum computing. Looking
                        forward to seeing the first research results!
                      </p>
                    </div>
                  )}
              </div>
            </div>
          );
        })}

        {/* Load More Comments */}
        {visibleComments < comments.length && (
          <button
            onClick={loadMore}
            className={cn(
              'w-full rounded-lg border border-gray-200 py-3 text-sm text-gray-600 transition-all duration-500 hover:scale-[1.01] hover:bg-gray-50 active:scale-[0.99] dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800',
              isInView
                ? 'translate-y-0 opacity-100'
                : 'translate-y-8 opacity-0',
            )}
            style={{ transitionDelay: `${(visibleComments + 1) * 100}ms` }}
          >
            Load More Comments
          </button>
        )}
      </div>
    </div>
  );
}
