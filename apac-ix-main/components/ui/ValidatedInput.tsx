// components/ui/ValidatedInput.tsx
import React, { useState } from 'react'; // Import useState
import { FieldError, UseFormRegisterReturn } from 'react-hook-form';
import { Input, InputProps } from '@/components/ui/input'; // Assuming InputProps is now exported
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button'; // Import Button for the toggle
import { Eye, EyeOff } from 'lucide-react'; // Import icons
import { cn } from '@/lib/utils/ui';

// Keep the existing interface
interface ValidatedInputProps extends InputProps {
  label: string;
  id: string;
  registration: UseFormRegisterReturn;
  error?: FieldError;
  showRequiredAsterisk?: boolean;
}

const ValidatedInput: React.FC<ValidatedInputProps> = ({
  label,
  id,
  registration,
  error,
  className,
  type = 'text', // Keep the original type prop
  showRequiredAsterisk = true,
  ...props // Spread the rest of the props (like disabled, placeholder)
}) => {
  // State to manage password visibility
  const [showPassword, setShowPassword] = useState(false);

  const isPasswordInput = type === 'password'; // Check if it's a password input initially
  const isRequired = props.required || showRequiredAsterisk;

  // Determine the actual type to pass to the input element
  const currentInputType = isPasswordInput
    ? showPassword
      ? 'text'
      : 'password'
    : type;

  // Function to toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div className='space-y-2'>
      <Label htmlFor={id} className={cn(error && 'text-destructive')}>
        {label}
        {isRequired && <span className='text-destructive'> *</span>}
      </Label>
      {/* Add a relative container for positioning the button */}
      <div className='relative w-full'>
        <Input
          id={id}
          type={currentInputType} // Use the dynamic type
          className={cn(
            // Add padding-right if it's a password input to make space for the button
            isPasswordInput && 'pr-10',
            // Apply error styles
            error && 'border-destructive focus-visible:ring-destructive',
            className,
          )}
          aria-invalid={error ? 'true' : 'false'}
          {...registration}
          {...props} // Spread other props like disabled, placeholder
        />
        {/* Conditionally render the toggle button only for password inputs */}
        {isPasswordInput && (
          <Button
            type='button' // Important to prevent form submission
            variant='ghost' // Use ghost variant for subtle appearance
            size='icon' // Use icon size
            className={cn(
              'absolute right-1 top-1/2 size-7 -translate-y-1/2 rounded-md text-muted-foreground hover:text-foreground',
              // Adjust focus ring visibility if needed, ensure it doesn't overlap oddly
              'focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-0',
            )}
            onClick={togglePasswordVisibility}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            disabled={props.disabled} // Disable button if input is disabled
            tabIndex={-1} // Optional: Prevent tabbing to the button itself if desired
          >
            {showPassword ? (
              <EyeOff className='size-4' aria-hidden='true' />
            ) : (
              <Eye className='size-4' aria-hidden='true' />
            )}
          </Button>
        )}
      </div>
      {error && <p className='text-xs text-destructive'>{error.message}</p>}
    </div>
  );
};

export default ValidatedInput;
