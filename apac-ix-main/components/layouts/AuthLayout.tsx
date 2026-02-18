import React from 'react';
import Image from 'next/image'; // Use Next.js Image for optimization
import aiLogo from '@/public/static/apac-ix-logo.png';
import { UserX } from 'lucide-react';
import Link from 'next/link';

interface AuthLayoutProps {
  children: React.ReactNode;
  imageSrc?: string; // Optional image source
  imageAlt?: string;
  brandName?: string;
  brandSlogan?: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  imageSrc = 'https://images.unsplash.com/photo-1600880292089-90a7e086ee0c', // Provide a default or make required
  imageAlt = 'Abstract background image',
  brandName = 'APAC Innovation Exchange',
  brandSlogan = 'Build Partnerships that Matter',
}) => {
  return (
    <div className='flex min-h-screen bg-background'>
      {/* Left side - Branding/Image */}
      <div className='relative hidden flex-col items-center justify-center bg-gradient-primary p-8 text-primary-foreground md:flex md:w-1/2 lg:w-[55%]'>
        {/* Overlay */}
        <div className='absolute inset-0 z-10 bg-gradient-to-b from-black/30 via-transparent to-black/50 opacity-75'></div>

        {/* Optional Background Image - using Next Image */}
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          className='absolute inset-0 z-0 object-cover opacity-40'
          sizes='(min-width: 1024px) 55vw, (min-width: 768px) 50vw, 100vw'
          priority // Prioritize loading for LCP
        />

        {/* Content */}
        <Link href='/' className='z-20 max-w-md text-center'>
          {/* Logo */}
          <Image
            src={aiLogo}
            alt='APAC Innovation Exchange Logo'
            width={80}
            height={80}
            className='mx-auto mb-4'
            sizes='80px'
            placeholder='blur'
            priority
          />
          <h1 className='mb-2 text-3xl font-bold'>{brandName}</h1>
          <p className='text-lg'>{brandSlogan}</p>
        </Link>
      </div>

      {/* Right side - Form Content */}
      <div className='flex w-full flex-col items-center justify-center p-6 sm:p-8 md:w-1/2 lg:w-[45%]'>
        <div className='w-full max-w-md'>
          {children} {/* Form elements will go here */}
        </div>
        <div className='mt-20 flex items-center justify-between text-sm'>
          <Link
            href='/'
            className='flex flex-row items-center text-purple-600 underline underline-offset-4 hover:text-purple-300'
          >
            <UserX className='mr-2 flex size-4 flex-row' />
            Continue as a Guest
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
