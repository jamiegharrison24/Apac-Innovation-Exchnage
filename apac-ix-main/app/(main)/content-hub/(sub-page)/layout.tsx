/**
 * Content Hub shared layout
 *
 * Provides the breadcrumb, page title/description, and the top-level Content Hub
 * tab navigation. Renders all nested routes under a common container.
 */
import type { ReactNode } from 'react';
import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';
import ContentHubTabs from '@/components/content-hub/page/ContentHubTabs';

/**
 * Layout wrapper for all Content Hub routes.
 */
export default function ContentHubLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <main>
      <div className='min-h-screen dark:from-neutral-900 dark:via-neutral-800 dark:to-neutral-900'>
        <div className='container mx-auto px-4'>
          <header className='mb-6 py-6 text-left md:mb-8'>
            <DynamicBreadcrumb />
            <h1 className='pt-5 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl'>
              Content Hub
            </h1>
            <p className='mt-1.5 pb-5 text-base text-muted-foreground sm:text-lg md:text-xl lg:text-2xl'>
              Curated resources to support Australia-China technology
              collaboration.
            </p>
          </header>

          <div className='mb-6 space-y-5 md:mb-8'>
            <ContentHubTabs />
          </div>

          {children}
        </div>
      </div>
    </main>
  );
}
