// app/register/page.tsx
import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/RegisterForm'; // Import the new client component
import AuthLayout from '@/components/layouts/AuthLayout';

// --- Metadata ---
export const metadata: Metadata = {
  title: 'Create Account | APAC Innovation Exchange',
  description:
    'Register for the APAC Innovation Exchange platform to connect with Australian and Chinese innovation ecosystems.',
};

// --- Page Component (Server Component) ---
export default function RegisterPage() {
  // Renders the client component that contains all the interactive logic
  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  );
}
