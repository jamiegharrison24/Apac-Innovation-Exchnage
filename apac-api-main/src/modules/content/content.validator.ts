import { 
  CreateEventInput, 
  UpdateEventInput, 
  CreateCourseInput, 
  UpdateCourseInput, 
  CreateNewsInput, 
  UpdateNewsInput,
  ValidationResult 
} from '../../types/content';

// Helper functions
const isValidUUID = (id: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

const isValidISODate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime()) && dateString === date.toISOString();
};

const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Event validation functions
export const validateCreateEventInput = (body: any): ValidationResult => {
  const { title, details, eventDate, skillIds, mediaIds } = body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return { error: 'Title is required and must be a non-empty string', field: 'title' };
  }

  if (!details || typeof details !== 'string' || details.trim().length === 0) {
    return { error: 'Details are required and must be a non-empty string', field: 'details' };
  }

  if (!eventDate || typeof eventDate !== 'string') {
    return { error: 'Event date is required and must be a string', field: 'eventDate' };
  }

  if (!isValidISODate(eventDate)) {
    return { error: 'Event date must be a valid ISO date string', field: 'eventDate' };
  }

  if (skillIds !== undefined) {
    if (!Array.isArray(skillIds)) {
      return { error: 'Skill IDs must be an array', field: 'skillIds' };
    }
    for (const skillId of skillIds) {
      if (typeof skillId !== 'string' || !isValidUUID(skillId)) {
        return { error: 'All skill IDs must be valid UUIDs', field: 'skillIds' };
      }
    }
  }

  if (mediaIds !== undefined) {
    if (!Array.isArray(mediaIds)) {
      return { error: 'Media IDs must be an array', field: 'mediaIds' };
    }
    for (const mediaId of mediaIds) {
      if (typeof mediaId !== 'string' || !isValidUUID(mediaId)) {
        return { error: 'All media IDs must be valid UUIDs', field: 'mediaIds' };
      }
    }
  }

  return { error: null };
};

export const validateUpdateEventInput = (body: any): ValidationResult => {
  const { title, details, eventDate, skillIds, mediaIds } = body;

  // For updates, all fields are optional, but if provided, they must be valid
  if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
    return { error: 'Title must be a non-empty string', field: 'title' };
  }

  if (details !== undefined && (typeof details !== 'string' || details.trim().length === 0)) {
    return { error: 'Details must be a non-empty string', field: 'details' };
  }

  if (eventDate !== undefined) {
    if (typeof eventDate !== 'string' || !isValidISODate(eventDate)) {
      return { error: 'Event date must be a valid ISO date string', field: 'eventDate' };
    }
  }

  if (skillIds !== undefined) {
    if (!Array.isArray(skillIds)) {
      return { error: 'Skill IDs must be an array', field: 'skillIds' };
    }
    for (const skillId of skillIds) {
      if (typeof skillId !== 'string' || !isValidUUID(skillId)) {
        return { error: 'All skill IDs must be valid UUIDs', field: 'skillIds' };
      }
    }
  }

  if (mediaIds !== undefined) {
    if (!Array.isArray(mediaIds)) {
      return { error: 'Media IDs must be an array', field: 'mediaIds' };
    }
    for (const mediaId of mediaIds) {
      if (typeof mediaId !== 'string' || !isValidUUID(mediaId)) {
        return { error: 'All media IDs must be valid UUIDs', field: 'mediaIds' };
      }
    }
  }

  return { error: null };
};

// Course validation functions
export const validateCreateCourseInput = (body: any): ValidationResult => {
  const { title, content, skillIds, mediaIds } = body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return { error: 'Title is required and must be a non-empty string', field: 'title' };
  }

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return { error: 'Content is required and must be a non-empty string', field: 'content' };
  }

  if (skillIds !== undefined) {
    if (!Array.isArray(skillIds)) {
      return { error: 'Skill IDs must be an array', field: 'skillIds' };
    }
    for (const skillId of skillIds) {
      if (typeof skillId !== 'string' || !isValidUUID(skillId)) {
        return { error: 'All skill IDs must be valid UUIDs', field: 'skillIds' };
      }
    }
  }

  if (mediaIds !== undefined) {
    if (!Array.isArray(mediaIds)) {
      return { error: 'Media IDs must be an array', field: 'mediaIds' };
    }
    for (const mediaId of mediaIds) {
      if (typeof mediaId !== 'string' || !isValidUUID(mediaId)) {
        return { error: 'All media IDs must be valid UUIDs', field: 'mediaIds' };
      }
    }
  }

  return { error: null };
};

export const validateUpdateCourseInput = (body: any): ValidationResult => {
  const { title, content, skillIds, mediaIds } = body;

  // For updates, all fields are optional, but if provided, they must be valid
  if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
    return { error: 'Title must be a non-empty string', field: 'title' };
  }

  if (content !== undefined && (typeof content !== 'string' || content.trim().length === 0)) {
    return { error: 'Content must be a non-empty string', field: 'content' };
  }

  if (skillIds !== undefined) {
    if (!Array.isArray(skillIds)) {
      return { error: 'Skill IDs must be an array', field: 'skillIds' };
    }
    for (const skillId of skillIds) {
      if (typeof skillId !== 'string' || !isValidUUID(skillId)) {
        return { error: 'All skill IDs must be valid UUIDs', field: 'skillIds' };
      }
    }
  }

  if (mediaIds !== undefined) {
    if (!Array.isArray(mediaIds)) {
      return { error: 'Media IDs must be an array', field: 'mediaIds' };
    }
    for (const mediaId of mediaIds) {
      if (typeof mediaId !== 'string' || !isValidUUID(mediaId)) {
        return { error: 'All media IDs must be valid UUIDs', field: 'mediaIds' };
      }
    }
  }

  return { error: null };
};
// News validation functions
export const validateCreateNewsInput = (body: any): ValidationResult => {
  const { title, summary, content, readTime, sourceUrl, authorId, skillIds, mediaIds, keyFacts, furtherReading } = body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return { error: 'Title is required and must be a non-empty string', field: 'title' };
  }

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return { error: 'Content is required and must be a non-empty string', field: 'content' };
  }

  if (!sourceUrl || typeof sourceUrl !== 'string' || !isValidUrl(sourceUrl)) {
    return { error: 'Source URL is required and must be a valid URL', field: 'sourceUrl' };
  }

  if (summary !== undefined && (typeof summary !== 'string' || summary.trim().length === 0)) {
    return { error: 'Summary must be a non-empty string if provided', field: 'summary' };
  }

  if (readTime !== undefined && (typeof readTime !== 'string' || readTime.trim().length === 0)) {
    return { error: 'Read time must be a non-empty string if provided', field: 'readTime' };
  }

  if (authorId !== undefined && (typeof authorId !== 'string' || !isValidUUID(authorId))) {
    return { error: 'Author ID must be a valid UUID if provided', field: 'authorId' };
  }

  if (skillIds !== undefined) {
    if (!Array.isArray(skillIds)) {
      return { error: 'Skill IDs must be an array', field: 'skillIds' };
    }
    for (const skillId of skillIds) {
      if (typeof skillId !== 'string' || !isValidUUID(skillId)) {
        return { error: 'All skill IDs must be valid UUIDs', field: 'skillIds' };
      }
    }
  }

  if (mediaIds !== undefined) {
    if (!Array.isArray(mediaIds)) {
      return { error: 'Media IDs must be an array', field: 'mediaIds' };
    }
    for (const mediaId of mediaIds) {
      if (typeof mediaId !== 'string' || !isValidUUID(mediaId)) {
        return { error: 'All media IDs must be valid UUIDs', field: 'mediaIds' };
      }
    }
  }

  if (keyFacts !== undefined) {
    if (!Array.isArray(keyFacts)) {
      return { error: 'Key facts must be an array', field: 'keyFacts' };
    }
    for (const keyFact of keyFacts) {
      if (!keyFact || typeof keyFact !== 'object' || typeof keyFact.content !== 'string' || keyFact.content.trim().length === 0) {
        return { error: 'Each key fact must have a non-empty content string', field: 'keyFacts' };
      }
    }
  }

  if (furtherReading !== undefined) {
    if (!Array.isArray(furtherReading)) {
      return { error: 'Further reading must be an array', field: 'furtherReading' };
    }
    for (const reading of furtherReading) {
      if (!reading || typeof reading !== 'object') {
        return { error: 'Each further reading item must be an object', field: 'furtherReading' };
      }
      if (typeof reading.title !== 'string' || reading.title.trim().length === 0) {
        return { error: 'Each further reading item must have a non-empty title', field: 'furtherReading' };
      }
      if (typeof reading.url !== 'string' || !isValidUrl(reading.url)) {
        return { error: 'Each further reading item must have a valid URL', field: 'furtherReading' };
      }
    }
  }

  return { error: null };
};

export const validateUpdateNewsInput = (body: any): ValidationResult => {
  const { title, summary, content, readTime, sourceUrl, authorId, skillIds, mediaIds, keyFacts, furtherReading } = body;

  // For updates, all fields are optional, but if provided, they must be valid
  if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
    return { error: 'Title must be a non-empty string', field: 'title' };
  }

  if (content !== undefined && (typeof content !== 'string' || content.trim().length === 0)) {
    return { error: 'Content must be a non-empty string', field: 'content' };
  }

  if (sourceUrl !== undefined && (typeof sourceUrl !== 'string' || !isValidUrl(sourceUrl))) {
    return { error: 'Source URL must be a valid URL', field: 'sourceUrl' };
  }

  if (summary !== undefined && (typeof summary !== 'string' || summary.trim().length === 0)) {
    return { error: 'Summary must be a non-empty string if provided', field: 'summary' };
  }

  if (readTime !== undefined && (typeof readTime !== 'string' || readTime.trim().length === 0)) {
    return { error: 'Read time must be a non-empty string if provided', field: 'readTime' };
  }

  if (authorId !== undefined && (typeof authorId !== 'string' || !isValidUUID(authorId))) {
    return { error: 'Author ID must be a valid UUID if provided', field: 'authorId' };
  }

  if (skillIds !== undefined) {
    if (!Array.isArray(skillIds)) {
      return { error: 'Skill IDs must be an array', field: 'skillIds' };
    }
    for (const skillId of skillIds) {
      if (typeof skillId !== 'string' || !isValidUUID(skillId)) {
        return { error: 'All skill IDs must be valid UUIDs', field: 'skillIds' };
      }
    }
  }

  if (mediaIds !== undefined) {
    if (!Array.isArray(mediaIds)) {
      return { error: 'Media IDs must be an array', field: 'mediaIds' };
    }
    for (const mediaId of mediaIds) {
      if (typeof mediaId !== 'string' || !isValidUUID(mediaId)) {
        return { error: 'All media IDs must be valid UUIDs', field: 'mediaIds' };
      }
    }
  }

  if (keyFacts !== undefined) {
    if (!Array.isArray(keyFacts)) {
      return { error: 'Key facts must be an array', field: 'keyFacts' };
    }
    for (const keyFact of keyFacts) {
      if (!keyFact || typeof keyFact !== 'object' || typeof keyFact.content !== 'string' || keyFact.content.trim().length === 0) {
        return { error: 'Each key fact must have a non-empty content string', field: 'keyFacts' };
      }
    }
  }

  if (furtherReading !== undefined) {
    if (!Array.isArray(furtherReading)) {
      return { error: 'Further reading must be an array', field: 'furtherReading' };
    }
    for (const reading of furtherReading) {
      if (!reading || typeof reading !== 'object') {
        return { error: 'Each further reading item must be an object', field: 'furtherReading' };
      }
      if (typeof reading.title !== 'string' || reading.title.trim().length === 0) {
        return { error: 'Each further reading item must have a non-empty title', field: 'furtherReading' };
      }
      if (typeof reading.url !== 'string' || !isValidUrl(reading.url)) {
        return { error: 'Each further reading item must have a valid URL', field: 'furtherReading' };
      }
    }
  }

  return { error: null };
};