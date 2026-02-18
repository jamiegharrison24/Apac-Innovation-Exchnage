'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthContext';
import { Loader2 } from 'lucide-react';

export default function LogoutPage() {
  const { logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Perform logout and redirect to home page
    logout();
    router.push('/');
  }, [logout, router]);

  return (
    <div className='flex h-[50vh] flex-col items-center justify-center'>
      <Loader2 className='mb-4 size-8 animate-spin text-primary' />
      <h1 className='text-xl font-medium'>Logging out...</h1>
      <p className='text-muted-foreground'>You will be redirected shortly.</p>
    </div>
  );
}
