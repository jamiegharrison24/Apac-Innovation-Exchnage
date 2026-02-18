import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

// Import navigation and auth components
import { NavigationProvider } from '@/components/navigation/NavigationContext';
import { AuthProvider } from '@/components/auth/AuthContext';
import { Toaster } from '@/components/ui/sonner';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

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
    <html lang='en'>
      <body
        className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen flex-col antialiased`}
      >
        <NavigationProvider>
          <AuthProvider>{children}</AuthProvider>
        </NavigationProvider>
        <Toaster />
      </body>
    </html>
  );
}
