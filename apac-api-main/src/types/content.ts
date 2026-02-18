// Content management type definitions

export interface CreateEventInput {
  title: string;
  details: string;
  eventDate: string; // ISO date string
  skillIds?: string[];
  mediaIds?: string[];
}

export interface UpdateEventInput {
  title?: string;
  details?: string;
  eventDate?: string; // ISO date string
  skillIds?: string[];
  mediaIds?: string[];
}

export interface CreateCourseInput {
  title: string;
  content: string;
  skillIds?: string[];
  mediaIds?: string[];
}

export interface UpdateCourseInput {
  title?: string;
  content?: string;
  skillIds?: string[];
  mediaIds?: string[];
}

export interface CreateNewsInput {
  title: string;
  summary?: string;
  content: string;
  readTime?: string;
  sourceUrl: string;
  authorId?: string;
  authorName?: string; // Added for text input support
  skillIds?: string[];
  mediaIds?: string[];
  keyFacts?: Array<{ content: string }>;
  furtherReading?: Array<{ title: string; url: string }>;
}

export interface UpdateNewsInput {
  title?: string;
  summary?: string;
  content?: string;
  readTime?: string;
  sourceUrl?: string;
  authorId?: string;
  authorName?: string; // Added for text input support
  skillIds?: string[];
  mediaIds?: string[];
  keyFacts?: Array<{ content: string }>;
  furtherReading?: Array<{ title: string; url: string }>;
}

export interface ValidationResult {
  error: string | null;
  field?: string;
}