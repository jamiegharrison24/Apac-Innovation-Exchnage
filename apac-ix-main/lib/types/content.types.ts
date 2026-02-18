/**
 * API Types
 *
 * Type definitions for API responses and data structures.
 */

/**
 * Authentication Types
 */
export interface RegisterResponse {
  email?: string;
  password?: string;
  message: string;
}

export interface LoginResponse {
  token?: string;
  message?: string;
}

export interface GoogleLoginResponse {
  token?: string;
  message?: string;
  email?: string;
  role?: string;
}

export interface VerifyEmailResponse {
  success: boolean;
  message: string;
}

/**
 * Content Types
 */
export interface Event {
  id: string;
  title: string;
  details: string;
  eventDate: string;
  createdAt: string;
  updatedAt: string;
  skills?: string[]; // Skills as string array (use ApiUserSkill from api.types.ts for full skill objects)
  media?: string[];
}

export interface Author {
  name: string;
  title: string;
  avatar: string;
}

export interface News {
  id: string;
  title: string;
  content: string;
  date: string; // Changed from publishDate to match API
  author: Author; // Changed from string to Author object
  summary?: string; // Added to match API response
  imageUrl?: string; // Added to match API response
  tags?: string[]; // Added to match API response
  readTime?: string; // Added to match API response
  keyFacts?: Record<string, unknown>[]; // Added to match API response
  furtherReading?: Record<string, unknown>[]; // Added to match API response
  comments?: Record<string, unknown>[]; // Added to match API response
  createdAt?: string; // Made optional since not in API response
  updatedAt?: string; // Made optional since not in API response
  media?: string[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  media?: string[];
}

/**
 * Chatbot Types
 */
export interface ChatMessage {
  id: string;
  sessionId: string;
  sender: 'user' | 'bot';
  message: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
}
