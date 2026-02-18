import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { UserX, Search, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className='flex min-h-[80vh] flex-col items-center justify-center px-4 text-center'>
      <div className='mb-6 flex size-20 items-center justify-center rounded-full bg-purple-100'>
        <UserX className='size-10 text-purple-600' />
      </div>

      <h1 className='mb-2 text-4xl font-bold text-gray-900'>
        Profile Not Found
      </h1>
      <p className='mb-6 max-w-md text-lg text-gray-600'>
        This profile doesn&apos;t exist or has been removed. Try browsing other
        profiles or return to the homepage.
      </p>

      <div className='flex gap-3'>
        <Button asChild>
          <Link href='/profile/discover'>
            <Search className='mr-2 size-4' />
            Browse Profiles
          </Link>
        </Button>
        <Button asChild variant='outline'>
          <Link href='/'>
            <Home className='mr-2 size-4' />
            Back to Home
          </Link>
        </Button>
      </div>
    </div>
  );
}
