/**
 * UI Types
 *
 * Types for UI components, modals, and presentation layer concerns.
 * These types are independent of business logic and data structures.
 */

import type { z } from 'zod';
import type { ProfileSectionType, OnboardingStep } from './shared.types';

// ============================================
// Form Field Configuration
// ============================================

export type FieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'multiselect'
  | 'switch'
  | 'number'
  | 'monthYear'
  | 'date'
  | 'tags';

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  options?: readonly string[] | readonly { value: string; label: string }[];
  validation?: z.ZodSchema;
  showIf?: (formData: Record<string, unknown>) => boolean;
  helperText?: string;
  rows?: number; // for textarea
  min?: number; // for number input
  max?: number; // for number input
}

export interface SectionConfig {
  id: ProfileSectionType;
  title: string;
  description?: string;
  fields: FieldConfig[];
  validation: z.ZodSchema<unknown>;
  modalTitle: {
    add: string;
    edit: string;
  };
}

// ============================================
// Modal Management
// ============================================

export interface UseModalReturn<T = unknown> {
  isOpen: boolean;
  editingItem: T | null;
  open: (item?: T) => void;
  close: () => void;
}

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface BaseEditModalProps<T = Record<string, unknown>>
  extends ModalProps {
  onSave: (formData: T) => void | Promise<void>;
  config: SectionConfig;
  item?: T | null;
  isLoading?: boolean;
}

// ============================================
// API Operation Results
// ============================================

export interface ApiResult {
  success: boolean;
  error?: string;
  isAuthError?: boolean;
}

// ============================================
// Loading States
// ============================================

export interface LoadingState {
  isLoading: boolean;
  message?: string;
  progress?: number;
}

// ============================================
// Progress Tracking
// ============================================

export interface OnboardingProgress {
  overall: number;
  steps: Array<{
    step: OnboardingStep;
    completed: boolean;
    requiredFieldsCompleted: number;
    totalRequiredFields: number;
    optionalFieldsCompleted: number;
    totalOptionalFields: number;
    percentage: number;
  }>;
  nextStep?: OnboardingStep;
  canComplete: boolean;
}

export interface OnboardingStepInfo {
  id: OnboardingStep;
  title: string;
  description?: string;
  isCompleted: boolean;
}

// ============================================
// Component Props
// ============================================

export interface SectionWrapperProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

export interface SectionHeaderProps {
  title: string;
  description?: string;
  itemCount?: number;
  onAdd?: () => void;
  addButtonText?: string;
  className?: string;
}

export interface FieldRendererProps {
  field: FieldConfig;
  control: Record<string, unknown>; // React Hook Form Control
  errors: Record<string, unknown>; // React Hook Form FieldErrors
  watchedValues?: Record<string, unknown>;
}

export interface AvatarUploadProps {
  value?: string;
  onChange: (value: string) => void;
  error?: string;
}

// ============================================
// List and Card Types
// ============================================

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ComponentType;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface ItemCardProps<T> {
  item: T;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  isDeleting?: boolean;
}

// ============================================
// Navigation
// ============================================

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ComponentType;
  badge?: number | string;
  disabled?: boolean;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

// ============================================
// Alerts and Notifications
// ============================================

export type AlertType = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  type: AlertType;
  title?: string;
  message: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}

// ============================================
// Validation
// ============================================

export interface ValidationError {
  field: string;
  message: string;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}
