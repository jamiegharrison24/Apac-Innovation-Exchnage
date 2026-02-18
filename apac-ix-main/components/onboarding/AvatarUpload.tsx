'use client';

import React, { useCallback } from 'react';
import { Upload, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface AvatarUploadProps {
  value?: string;
  onChange: (value: string) => void;
}

export function AvatarUpload({ value, onChange }: AvatarUploadProps) {
  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result;
          if (typeof result === 'string') {
            onChange(result);
          }
        };
        reader.readAsDataURL(file);
      }
    },
    [onChange],
  );

  return (
    <div className='mb-8 flex flex-col items-center'>
      <div className='group relative'>
        {/* Clean shadcn Avatar */}
        <Avatar className='size-32 border-4 border-white shadow-xl'>
          <AvatarImage src={value} alt='Profile' />
          <AvatarFallback>
            <User className='size-16' />
          </AvatarFallback>
        </Avatar>

        {/* Hidden file input */}
        <input
          type='file'
          accept='image/*'
          onChange={handleFileChange}
          className='hidden'
          id='avatar-upload'
        />
      </div>

      {/* Upload button */}
      <Label htmlFor='avatar-upload' className='mt-4 cursor-pointer'>
        <Button
          type='button'
          variant='outline'
          size='sm'
          className='border-gray-300 bg-white hover:bg-gray-50'
          asChild
        >
          <span className='flex items-center gap-2'>
            <Upload className='size-4' />
            Upload Photo
          </span>
        </Button>
      </Label>
    </div>
  );
}
