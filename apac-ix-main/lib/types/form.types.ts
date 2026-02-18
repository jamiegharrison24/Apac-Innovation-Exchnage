/**
 * Form Types
 *
 * Types for form validation, configuration, and submission handling.
 * Includes Zod schema types and React Hook Form integration types.
 */

import type { z } from 'zod';
import type {
  FieldErrors,
  FieldValues,
  UseFormReturn,
  Path,
} from 'react-hook-form';

// ============================================
// Form Configuration
// ============================================

/**
 * Generic form configuration
 */
export interface FormConfig<T extends FieldValues = FieldValues> {
  fields: FormField<T>[];
  validation?: z.ZodSchema<T>;
  defaultValues?: Partial<T>;
  onSubmit: (data: T) => void | Promise<void>;
}

/**
 * Individual form field configuration
 */
export interface FormField<T extends FieldValues = FieldValues> {
  name: Path<T>;
  label: string;
  type: FormFieldType;
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  validation?: z.ZodSchema;
  // Conditional rendering
  showIf?: (values: T) => boolean;
  // Field-specific options
  options?: FormFieldOption[];
  // For number inputs
  min?: number;
  max?: number;
  step?: number;
  // For text inputs
  maxLength?: number;
  pattern?: string;
  // For textarea
  rows?: number;
  // For file inputs
  accept?: string;
  multiple?: boolean;
}

export type FormFieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'url'
  | 'date'
  | 'datetime-local'
  | 'time'
  | 'month'
  | 'week'
  | 'textarea'
  | 'select'
  | 'multiselect'
  | 'radio'
  | 'checkbox'
  | 'switch'
  | 'file'
  | 'tags'
  | 'custom';

export interface FormFieldOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ComponentType;
  description?: string;
}

// ============================================
// Form State
// ============================================

export interface FormState<T extends FieldValues = FieldValues> {
  values: T;
  errors: FieldErrors<T>;
  isDirty: boolean;
  isValid: boolean;
  isSubmitting: boolean;
  isSubmitted: boolean;
  submitCount: number;
}

// ============================================
// Form Submission
// ============================================

export interface FormSubmitResult {
  success: boolean;
  message?: string;
  errors?: FormFieldError[];
  data?: unknown;
}

export interface FormFieldError {
  field: string;
  message: string;
  type?: string;
}

// ============================================
// Form Hooks
// ============================================

export interface UseFormConfigOptions<T extends FieldValues = FieldValues> {
  mode?: 'onSubmit' | 'onBlur' | 'onChange' | 'onTouched' | 'all';
  reValidateMode?: 'onChange' | 'onBlur' | 'onSubmit';
  defaultValues?: Partial<T>;
  resolver?: (
    values: unknown,
  ) => Promise<{ values: T; errors: Record<string, unknown> }>; // Zod resolver
  criteriaMode?: 'firstError' | 'all';
  shouldFocusError?: boolean;
}

// ============================================
// Dynamic Forms
// ============================================

export interface DynamicFormSection<T extends FieldValues = FieldValues> {
  id: string;
  title: string;
  description?: string;
  fields: FormField<T>[];
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

export interface DynamicFormConfig<T extends FieldValues = FieldValues> {
  sections: DynamicFormSection<T>[];
  validation?: z.ZodSchema<T>;
  onSubmit: (data: T) => void | Promise<void>;
  submitButtonText?: string;
  cancelButtonText?: string;
  onCancel?: () => void;
}

// ============================================
// Step Forms (Multi-step)
// ============================================

export interface FormStep<T extends FieldValues = FieldValues> {
  id: string;
  title: string;
  description?: string;
  fields: FormField<T>[];
  validation?: z.ZodSchema<Partial<T>>;
  isOptional?: boolean;
}

export interface MultiStepFormConfig<T extends FieldValues = FieldValues> {
  steps: FormStep<T>[];
  onComplete: (data: T) => void | Promise<void>;
  onStepChange?: (step: number, data: Partial<T>) => void;
  allowSkip?: boolean;
  showProgress?: boolean;
}

// ============================================
// Form Validation
// ============================================

export interface ValidationRule {
  type: 'required' | 'min' | 'max' | 'pattern' | 'custom';
  value?: unknown;
  message: string;
  validator?: (value: unknown) => boolean;
}

export interface FieldValidation {
  rules: ValidationRule[];
  validateOn?: 'change' | 'blur' | 'submit';
  debounceMs?: number;
}

// ============================================
// Form Context
// ============================================

export interface FormContextValue<T extends FieldValues = FieldValues> {
  form: UseFormReturn<T>;
  isLoading?: boolean;
  error?: string;
  success?: boolean;
}

// ============================================
// Type Helpers
// ============================================

/**
 * Extract form data type from a Zod schema
 */
export type InferFormData<T> = T extends z.ZodSchema<infer U> ? U : never;

/**
 * Make specific fields optional in a form
 */
export type PartialFormFields<T, K extends keyof T> = Omit<T, K> &
  Partial<Pick<T, K>>;

/**
 * Make specific fields required in a form
 */
export type RequiredFormFields<T, K extends keyof T> = Omit<T, K> &
  Required<Pick<T, K>>;
