import type { Metadata } from 'next';
import '@/app/globals.css';

// Import navigation and auth components
import { Footer, MainNavigation, MobileTabBar } from '@/components/navigation';

export const metadata: Metadata = {
  title: 'APAC Innovation Exchange',
  description: 'APAC Innovation Exchange Platform',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {/* MainNavigation will get authentication state from context */}
      <MainNavigation />
      <main className='container mx-auto max-w-7xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-8 lg:px-8'>
        {children}
      </main>
      {/* Fixed mobile tab bar */}
      <MobileTabBar />
      {/* Desktop footer only (hide on mobile to avoid overlap) */}
      <Footer className='hidden md:block' />
    </>
  );
}
