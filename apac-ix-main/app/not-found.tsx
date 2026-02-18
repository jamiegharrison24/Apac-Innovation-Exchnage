// app/not-found.tsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className='flex h-screen flex-col items-center justify-center text-center'>
      <h1 className='mb-4 text-6xl font-bold'>404</h1>
      <p className='mb-6 text-xl'>Sorry, we couldn’t find that page.</p>
      <Link href='/' className='text-blue-500 hover:underline'>
        Back to Home
      </Link>
    </div>
  );
}
