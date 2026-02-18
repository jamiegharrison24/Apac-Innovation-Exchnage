import { Metadata } from 'next';
import DiscoverPageClient from '@/components/profile/discover/DiscoverPageClient';

export const metadata: Metadata = {
  title: 'Profile Discovery | APAC Exchange',
  description:
    'Discover and connect with professionals, researchers, and innovators across the APAC region. Find collaboration opportunities and expand your network.',
  openGraph: {
    title: 'Profile Discovery | APAC Exchange',
    description:
      'Find and connect with professionals across the APAC exchange network.',
    type: 'website',
  },
};

export default function DiscoverPage() {
  return <DiscoverPageClient />;
}
