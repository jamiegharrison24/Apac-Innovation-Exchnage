import React from 'react';

interface InputProps {
  value: string | undefined | null;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const Input = (props: InputProps) => {
  return (
    <input
      className={`w-full rounded-lg bg-zinc-700 px-6 py-2 text-sm text-white outline-none ${props.className}`}
      placeholder={props.placeholder}
      type='text'
      value={props.value || ''}
      onChange={(e) => props.onChange(e.target.value)}
    />
  );
};
