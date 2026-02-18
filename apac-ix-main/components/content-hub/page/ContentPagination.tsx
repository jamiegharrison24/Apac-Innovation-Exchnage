'use client';

import React from 'react';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { cn } from '@/lib/utils/ui';

export interface ContentPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  /** Number of page links to show around the current page, excluding first/last and ellipsis */
  pageRangeDisplayed?: number;
}

export const ContentPagination: React.FC<ContentPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className,
  pageRangeDisplayed = 1, // Show 1 page before and 1 after current, plus first/last/ellipsis
}) => {
  if (totalPages <= 1) {
    return null; // Don't render pagination if there's only one page or less
  }

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  const getPaginationItems = () => {
    const pageItems: React.ReactNode[] = [];
    const maxPagesToShowOverall = 5 + pageRangeDisplayed * 2; // Roughly: first, last, 2 ellipsis, current, and range around current

    if (totalPages <= maxPagesToShowOverall - 2) {
      // Show all pages if total is small enough
      for (let i = 1; i <= totalPages; i++) {
        pageItems.push(
          <PaginationItem key={`page-${i}`}>
            <PaginationLink
              href='#'
              onClick={(e) => {
                e.preventDefault();
                handlePageChange(i);
              }}
              isActive={currentPage === i}
              aria-current={currentPage === i ? 'page' : undefined}
            >
              {i}
            </PaginationLink>
          </PaginationItem>,
        );
      }
    } else {
      // Always show first page
      pageItems.push(
        <PaginationItem key='page-1'>
          <PaginationLink
            href='#'
            onClick={(e) => {
              e.preventDefault();
              handlePageChange(1);
            }}
            isActive={currentPage === 1}
            aria-current={currentPage === 1 ? 'page' : undefined}
          >
            1
          </PaginationLink>
        </PaginationItem>,
      );

      // Ellipsis after first page if current page is far enough
      if (currentPage > pageRangeDisplayed + 2) {
        // 1 (first) + 1 (ellipsis) + pageRange
        pageItems.push(<PaginationEllipsis key='start-ellipsis' />);
      }

      // Pages around current page
      const startPage = Math.max(2, currentPage - pageRangeDisplayed);
      const endPage = Math.min(
        totalPages - 1,
        currentPage + pageRangeDisplayed,
      );

      for (let i = startPage; i <= endPage; i++) {
        pageItems.push(
          <PaginationItem key={`page-${i}`}>
            <PaginationLink
              href='#'
              onClick={(e) => {
                e.preventDefault();
                handlePageChange(i);
              }}
              isActive={currentPage === i}
              aria-current={currentPage === i ? 'page' : undefined}
            >
              {i}
            </PaginationLink>
          </PaginationItem>,
        );
      }

      // Ellipsis before last page if current page is far enough
      if (currentPage < totalPages - pageRangeDisplayed - 1) {
        // totalPages - 1 (last) - 1 (ellipsis) - pageRange
        pageItems.push(<PaginationEllipsis key='end-ellipsis' />);
      }

      // Always show last page
      pageItems.push(
        <PaginationItem key={`page-${totalPages}`}>
          <PaginationLink
            href='#'
            onClick={(e) => {
              e.preventDefault();
              handlePageChange(totalPages);
            }}
            isActive={currentPage === totalPages}
            aria-current={currentPage === totalPages ? 'page' : undefined}
          >
            {totalPages}
          </PaginationLink>
        </PaginationItem>,
      );
    }
    return pageItems;
  };

  return (
    <Pagination className={cn('mt-8', className)}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href='#'
            onClick={(e) => {
              e.preventDefault();
              handlePageChange(currentPage - 1);
            }}
            aria-disabled={currentPage === 1}
            className={cn(
              currentPage === 1 && 'pointer-events-none opacity-50',
            )}
          />
        </PaginationItem>

        {getPaginationItems()}

        <PaginationItem>
          <PaginationNext
            href='#'
            onClick={(e) => {
              e.preventDefault();
              handlePageChange(currentPage + 1);
            }}
            aria-disabled={currentPage === totalPages}
            className={cn(
              currentPage === totalPages && 'pointer-events-none opacity-50',
            )}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};
