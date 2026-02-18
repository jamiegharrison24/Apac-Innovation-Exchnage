// app/login/page.tsx
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm'; // Import the new client component
import AuthLayout from '@/components/layouts/AuthLayout';
import { Loader2 } from 'lucide-react';

// --- Metadata (Stays in the Server Component) ---
export const metadata: Metadata = {
  title: 'Log In | APAC Innovation Exchange',
  description:
    'Log in to the APAC Innovation Exchange platform connecting Australian and Chinese innovation ecosystems.',
};

// --- Page Component (Server Component) ---
// This component now simply renders the Client Component containing the form logic
export default function LoginPage() {
  return (
    <AuthLayout>
      <Suspense
        fallback={
          <div className='flex min-h-[400px] items-center justify-center'>
            <Loader2 className='size-8 animate-spin text-indigo-600' />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
