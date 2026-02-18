import * as SelectPrimitive from '@radix-ui/react-select';
import { useState } from 'react';

import { ChevronDownIcon } from './Icons';

interface SelectProps<T> {
  options: T[];
  renderOption: (option: T) => React.ReactNode;
  onSelect: (option: T) => void;
  isSelected: (option: T) => boolean;
  value: string | null | undefined;
  placeholder?: string;
  disabled?: boolean;
}

export function Select<T>(props: SelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <SelectPrimitive.Root
      disabled={props.disabled}
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <SelectPrimitive.Trigger className='flex h-fit min-h-[36px] w-full cursor-pointer items-center justify-between rounded-lg bg-zinc-700 px-6 py-2 text-sm text-white disabled:opacity-50'>
        <div className={`${props.value ? 'text-white' : 'text-zinc-400'}`}>
          {props.value ? props.value : props.placeholder}
        </div>
        <ChevronDownIcon className='size-4' />
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          className='z-50 max-h-[300px] w-[var(--radix-select-trigger-width)] overflow-y-auto'
          position='popper'
          sideOffset={5}
        >
          <SelectPrimitive.Viewport className='rounded-lg border border-zinc-600 bg-zinc-700 py-1 shadow-lg'>
            {props.options.map((option, index) => {
              const isSelected = props.isSelected(option);
              return (
                <div
                  key={index} // Use index as key instead
                  className={`cursor-pointer px-4 py-2 text-sm outline-none hover:bg-zinc-600 ${
                    isSelected ? 'bg-zinc-500 text-white' : 'text-zinc-400'
                  }`}
                  onClick={() => {
                    props.onSelect(option);
                    setIsOpen(false);
                  }}
                >
                  {props.renderOption(option)}
                </div>
              );
            })}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
