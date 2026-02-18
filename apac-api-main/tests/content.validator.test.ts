import {
  validateCreateEventInput,
  validateUpdateEventInput,
  validateCreateCourseInput,
  validateUpdateCourseInput,
  validateCreateNewsInput,
  validateUpdateNewsInput,
} from '../src/modules/content/content.validator';

describe('Content Validator - Event Validation', () => {
  describe('validateCreateEventInput', () => {
    const validEventData = {
      title: 'Test Event',
      details: 'This is a test event',
      eventDate: '2024-12-31T23:59:59.000Z',
      skillIds: ['550e8400-e29b-41d4-a716-446655440000'],
      mediaIds: ['550e8400-e29b-41d4-a716-446655440001'],
    };

    it('should pass validation with valid event data', () => {
      const result = validateCreateEventInput(validEventData);
      expect(result.error).toBeNull();
    });

    it('should pass validation with minimal required fields', () => {
      const minimalData = {
        title: 'Test Event',
        details: 'This is a test event',
        eventDate: '2024-12-31T23:59:59.000Z',
      };
      const result = validateCreateEventInput(minimalData);
      expect(result.error).toBeNull();
    });

    it('should fail validation when title is missing', () => {
      const invalidData = { ...validEventData };
      delete (invalidData as any).title;
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Title is required and must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when title is empty string', () => {
      const invalidData = { ...validEventData, title: '' };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Title is required and must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when details is missing', () => {
      const invalidData = { ...validEventData };
      delete (invalidData as any).details;
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Details are required and must be a non-empty string');
      expect(result.field).toBe('details');
    });

    it('should fail validation when eventDate is missing', () => {
      const invalidData = { ...validEventData };
      delete (invalidData as any).eventDate;
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Event date is required and must be a string');
      expect(result.field).toBe('eventDate');
    });

    it('should fail validation when eventDate is invalid ISO string', () => {
      const invalidData = { ...validEventData, eventDate: 'invalid-date' };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Event date must be a valid ISO date string');
      expect(result.field).toBe('eventDate');
    });

    it('should fail validation when skillIds contains invalid UUID', () => {
      const invalidData = { ...validEventData, skillIds: ['invalid-uuid'] };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('All skill IDs must be valid UUIDs');
      expect(result.field).toBe('skillIds');
    });

    it('should fail validation when skillIds is not an array', () => {
      const invalidData = { ...validEventData, skillIds: 'not-an-array' };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Skill IDs must be an array');
      expect(result.field).toBe('skillIds');
    });

    it('should fail validation when mediaIds contains invalid UUID', () => {
      const invalidData = { ...validEventData, mediaIds: ['invalid-uuid'] };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('All media IDs must be valid UUIDs');
      expect(result.field).toBe('mediaIds');
    });
  });

  describe('validateUpdateEventInput', () => {
    it('should pass validation with partial valid data', () => {
      const partialData = {
        title: 'Updated Event',
        eventDate: '2024-12-31T23:59:59.000Z',
      };
      const result = validateUpdateEventInput(partialData);
      expect(result.error).toBeNull();
    });

    it('should pass validation with empty object', () => {
      const result = validateUpdateEventInput({});
      expect(result.error).toBeNull();
    });

    it('should fail validation when provided title is empty', () => {
      const invalidData = { title: '' };
      const result = validateUpdateEventInput(invalidData);
      expect(result.error).toBe('Title must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when provided eventDate is invalid', () => {
      const invalidData = { eventDate: 'invalid-date' };
      const result = validateUpdateEventInput(invalidData);
      expect(result.error).toBe('Event date must be a valid ISO date string');
      expect(result.field).toBe('eventDate');
    });
  });
});

describe('Content Validator - Course Validation', () => {
  describe('validateCreateCourseInput', () => {
    const validCourseData = {
      title: 'Test Course',
      content: 'This is test course content',
      skillIds: ['550e8400-e29b-41d4-a716-446655440000'],
      mediaIds: ['550e8400-e29b-41d4-a716-446655440001'],
    };

    it('should pass validation with valid course data', () => {
      const result = validateCreateCourseInput(validCourseData);
      expect(result.error).toBeNull();
    });

    it('should pass validation with minimal required fields', () => {
      const minimalData = {
        title: 'Test Course',
        content: 'This is test course content',
      };
      const result = validateCreateCourseInput(minimalData);
      expect(result.error).toBeNull();
    });

    it('should fail validation when title is missing', () => {
      const invalidData = { ...validCourseData };
      delete (invalidData as any).title;
      const result = validateCreateCourseInput(invalidData);
      expect(result.error).toBe('Title is required and must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when content is missing', () => {
      const invalidData = { ...validCourseData };
      delete (invalidData as any).content;
      const result = validateCreateCourseInput(invalidData);
      expect(result.error).toBe('Content is required and must be a non-empty string');
      expect(result.field).toBe('content');
    });

    it('should fail validation when skillIds contains invalid UUID', () => {
      const invalidData = { ...validCourseData, skillIds: ['invalid-uuid'] };
      const result = validateCreateCourseInput(invalidData);
      expect(result.error).toBe('All skill IDs must be valid UUIDs');
      expect(result.field).toBe('skillIds');
    });
  });

  describe('validateUpdateCourseInput', () => {
    it('should pass validation with partial valid data', () => {
      const partialData = {
        title: 'Updated Course',
        content: 'Updated content',
      };
      const result = validateUpdateCourseInput(partialData);
      expect(result.error).toBeNull();
    });

    it('should pass validation with empty object', () => {
      const result = validateUpdateCourseInput({});
      expect(result.error).toBeNull();
    });

    it('should fail validation when provided title is empty', () => {
      const invalidData = { title: '' };
      const result = validateUpdateCourseInput(invalidData);
      expect(result.error).toBe('Title must be a non-empty string');
      expect(result.field).toBe('title');
    });
  });
});

describe('Content Validator - News Validation', () => {
  describe('validateCreateNewsInput', () => {
    const validNewsData = {
      title: 'Test News',
      summary: 'Test summary',
      content: 'This is test news content',
      readTime: '5 min',
      sourceUrl: 'https://example.com/news',
      authorId: '550e8400-e29b-41d4-a716-446655440000',
      skillIds: ['550e8400-e29b-41d4-a716-446655440001'],
      mediaIds: ['550e8400-e29b-41d4-a716-446655440002'],
      keyFacts: [{ content: 'Key fact 1' }, { content: 'Key fact 2' }],
      furtherReading: [
        { title: 'Related Article', url: 'https://example.com/related' },
      ],
    };

    it('should pass validation with valid news data', () => {
      const result = validateCreateNewsInput(validNewsData);
      expect(result.error).toBeNull();
    });

    it('should pass validation with minimal required fields', () => {
      const minimalData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
      };
      const result = validateCreateNewsInput(minimalData);
      expect(result.error).toBeNull();
    });

    it('should fail validation when title is missing', () => {
      const invalidData = { ...validNewsData };
      delete (invalidData as any).title;
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Title is required and must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when content is missing', () => {
      const invalidData = { ...validNewsData };
      delete (invalidData as any).content;
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Content is required and must be a non-empty string');
      expect(result.field).toBe('content');
    });

    it('should fail validation when sourceUrl is missing', () => {
      const invalidData = { ...validNewsData };
      delete (invalidData as any).sourceUrl;
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Source URL is required and must be a valid URL');
      expect(result.field).toBe('sourceUrl');
    });

    it('should fail validation when sourceUrl is invalid', () => {
      const invalidData = { ...validNewsData, sourceUrl: 'invalid-url' };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Source URL is required and must be a valid URL');
      expect(result.field).toBe('sourceUrl');
    });

    it('should fail validation when authorId is invalid UUID', () => {
      const invalidData = { ...validNewsData, authorId: 'invalid-uuid' };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Author ID must be a valid UUID if provided');
      expect(result.field).toBe('authorId');
    });

    it('should fail validation when keyFacts contains invalid structure', () => {
      const invalidData = { ...validNewsData, keyFacts: [{ content: '' }] };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each key fact must have a non-empty content string');
      expect(result.field).toBe('keyFacts');
    });

    it('should fail validation when furtherReading contains invalid URL', () => {
      const invalidData = {
        ...validNewsData,
        furtherReading: [{ title: 'Test', url: 'invalid-url' }],
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each further reading item must have a valid URL');
      expect(result.field).toBe('furtherReading');
    });

    it('should fail validation when furtherReading has empty title', () => {
      const invalidData = {
        ...validNewsData,
        furtherReading: [{ title: '', url: 'https://example.com' }],
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each further reading item must have a non-empty title');
      expect(result.field).toBe('furtherReading');
    });
  });

  describe('validateUpdateNewsInput', () => {
    it('should pass validation with partial valid data', () => {
      const partialData = {
        title: 'Updated News',
        sourceUrl: 'https://updated.example.com',
      };
      const result = validateUpdateNewsInput(partialData);
      expect(result.error).toBeNull();
    });

    it('should pass validation with empty object', () => {
      const result = validateUpdateNewsInput({});
      expect(result.error).toBeNull();
    });

    it('should fail validation when provided sourceUrl is invalid', () => {
      const invalidData = { sourceUrl: 'invalid-url' };
      const result = validateUpdateNewsInput(invalidData);
      expect(result.error).toBe('Source URL must be a valid URL');
      expect(result.field).toBe('sourceUrl');
    });

    it('should fail validation when provided title is empty', () => {
      const invalidData = { title: '' };
      const result = validateUpdateNewsInput(invalidData);
      expect(result.error).toBe('Title must be a non-empty string');
      expect(result.field).toBe('title');
    });
  });
});

describe('Content Validator - Additional Event Validation Tests', () => {
  describe('validateCreateEventInput - Edge Cases', () => {
    it('should fail validation when title is only whitespace', () => {
      const invalidData = {
        title: '   ',
        details: 'This is a test event',
        eventDate: '2024-12-31T23:59:59.000Z',
      };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Title is required and must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when title is not a string', () => {
      const invalidData = {
        title: 123,
        details: 'This is a test event',
        eventDate: '2024-12-31T23:59:59.000Z',
      };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Title is required and must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when details is only whitespace', () => {
      const invalidData = {
        title: 'Test Event',
        details: '   ',
        eventDate: '2024-12-31T23:59:59.000Z',
      };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Details are required and must be a non-empty string');
      expect(result.field).toBe('details');
    });

    it('should fail validation when details is not a string', () => {
      const invalidData = {
        title: 'Test Event',
        details: null,
        eventDate: '2024-12-31T23:59:59.000Z',
      };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Details are required and must be a non-empty string');
      expect(result.field).toBe('details');
    });

    it('should fail validation when eventDate is not a string', () => {
      const invalidData = {
        title: 'Test Event',
        details: 'This is a test event',
        eventDate: new Date(),
      };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Event date is required and must be a string');
      expect(result.field).toBe('eventDate');
    });

    it('should fail validation when eventDate is a number', () => {
      const invalidData = {
        title: 'Test Event',
        details: 'This is a test event',
        eventDate: 1234567890,
      };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Event date is required and must be a string');
      expect(result.field).toBe('eventDate');
    });

    it('should fail validation when skillIds contains non-string values', () => {
      const invalidData = {
        title: 'Test Event',
        details: 'This is a test event',
        eventDate: '2024-12-31T23:59:59.000Z',
        skillIds: [123, '550e8400-e29b-41d4-a716-446655440000'],
      };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('All skill IDs must be valid UUIDs');
      expect(result.field).toBe('skillIds');
    });

    it('should fail validation when skillIds contains mixed valid and invalid UUIDs', () => {
      const invalidData = {
        title: 'Test Event',
        details: 'This is a test event',
        eventDate: '2024-12-31T23:59:59.000Z',
        skillIds: ['550e8400-e29b-41d4-a716-446655440000', 'invalid-uuid'],
      };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('All skill IDs must be valid UUIDs');
      expect(result.field).toBe('skillIds');
    });

    it('should fail validation when mediaIds is not an array', () => {
      const invalidData = {
        title: 'Test Event',
        details: 'This is a test event',
        eventDate: '2024-12-31T23:59:59.000Z',
        mediaIds: '550e8400-e29b-41d4-a716-446655440000',
      };
      const result = validateCreateEventInput(invalidData);
      expect(result.error).toBe('Media IDs must be an array');
      expect(result.field).toBe('mediaIds');
    });

    it('should pass validation with empty skillIds array', () => {
      const validData = {
        title: 'Test Event',
        details: 'This is a test event',
        eventDate: '2024-12-31T23:59:59.000Z',
        skillIds: [],
      };
      const result = validateCreateEventInput(validData);
      expect(result.error).toBeNull();
    });

    it('should pass validation with empty mediaIds array', () => {
      const validData = {
        title: 'Test Event',
        details: 'This is a test event',
        eventDate: '2024-12-31T23:59:59.000Z',
        mediaIds: [],
      };
      const result = validateCreateEventInput(validData);
      expect(result.error).toBeNull();
    });
  });

  describe('validateUpdateEventInput - Edge Cases', () => {
    it('should fail validation when provided title is not a string', () => {
      const invalidData = { title: 123 };
      const result = validateUpdateEventInput(invalidData);
      expect(result.error).toBe('Title must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when provided details is only whitespace', () => {
      const invalidData = { details: '   ' };
      const result = validateUpdateEventInput(invalidData);
      expect(result.error).toBe('Details must be a non-empty string');
      expect(result.field).toBe('details');
    });

    it('should fail validation when provided details is not a string', () => {
      const invalidData = { details: null };
      const result = validateUpdateEventInput(invalidData);
      expect(result.error).toBe('Details must be a non-empty string');
      expect(result.field).toBe('details');
    });

    it('should fail validation when provided eventDate is not a string', () => {
      const invalidData = { eventDate: new Date() };
      const result = validateUpdateEventInput(invalidData);
      expect(result.error).toBe('Event date must be a valid ISO date string');
      expect(result.field).toBe('eventDate');
    });

    it('should fail validation when provided skillIds is not an array', () => {
      const invalidData = { skillIds: 'not-an-array' };
      const result = validateUpdateEventInput(invalidData);
      expect(result.error).toBe('Skill IDs must be an array');
      expect(result.field).toBe('skillIds');
    });

    it('should fail validation when provided mediaIds contains invalid UUID', () => {
      const invalidData = { mediaIds: ['invalid-uuid'] };
      const result = validateUpdateEventInput(invalidData);
      expect(result.error).toBe('All media IDs must be valid UUIDs');
      expect(result.field).toBe('mediaIds');
    });
  });
});

describe('Content Validator - Additional Course Validation Tests', () => {
  describe('validateCreateCourseInput - Edge Cases', () => {
    it('should fail validation when title is only whitespace', () => {
      const invalidData = {
        title: '   ',
        content: 'This is test course content',
      };
      const result = validateCreateCourseInput(invalidData);
      expect(result.error).toBe('Title is required and must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when title is not a string', () => {
      const invalidData = {
        title: 123,
        content: 'This is test course content',
      };
      const result = validateCreateCourseInput(invalidData);
      expect(result.error).toBe('Title is required and must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when content is empty string', () => {
      const invalidData = {
        title: 'Test Course',
        content: '',
      };
      const result = validateCreateCourseInput(invalidData);
      expect(result.error).toBe('Content is required and must be a non-empty string');
      expect(result.field).toBe('content');
    });

    it('should fail validation when content is only whitespace', () => {
      const invalidData = {
        title: 'Test Course',
        content: '   ',
      };
      const result = validateCreateCourseInput(invalidData);
      expect(result.error).toBe('Content is required and must be a non-empty string');
      expect(result.field).toBe('content');
    });

    it('should fail validation when content is not a string', () => {
      const invalidData = {
        title: 'Test Course',
        content: null,
      };
      const result = validateCreateCourseInput(invalidData);
      expect(result.error).toBe('Content is required and must be a non-empty string');
      expect(result.field).toBe('content');
    });

    it('should fail validation when mediaIds is not an array', () => {
      const invalidData = {
        title: 'Test Course',
        content: 'This is test course content',
        mediaIds: 'not-an-array',
      };
      const result = validateCreateCourseInput(invalidData);
      expect(result.error).toBe('Media IDs must be an array');
      expect(result.field).toBe('mediaIds');
    });

    it('should fail validation when skillIds contains non-string values', () => {
      const invalidData = {
        title: 'Test Course',
        content: 'This is test course content',
        skillIds: [123, null, '550e8400-e29b-41d4-a716-446655440000'],
      };
      const result = validateCreateCourseInput(invalidData);
      expect(result.error).toBe('All skill IDs must be valid UUIDs');
      expect(result.field).toBe('skillIds');
    });

    it('should pass validation with multiple valid UUIDs', () => {
      const validData = {
        title: 'Test Course',
        content: 'This is test course content',
        skillIds: [
          '550e8400-e29b-41d4-a716-446655440000',
          '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
          '6ba7b811-9dad-11d1-80b4-00c04fd430c8',
        ],
        mediaIds: [
          '550e8400-e29b-41d4-a716-446655440001',
          '6ba7b810-9dad-11d1-80b4-00c04fd430c9',
        ],
      };
      const result = validateCreateCourseInput(validData);
      expect(result.error).toBeNull();
    });
  });

  describe('validateUpdateCourseInput - Edge Cases', () => {
    it('should fail validation when provided content is only whitespace', () => {
      const invalidData = { content: '   ' };
      const result = validateUpdateCourseInput(invalidData);
      expect(result.error).toBe('Content must be a non-empty string');
      expect(result.field).toBe('content');
    });

    it('should fail validation when provided content is not a string', () => {
      const invalidData = { content: 123 };
      const result = validateUpdateCourseInput(invalidData);
      expect(result.error).toBe('Content must be a non-empty string');
      expect(result.field).toBe('content');
    });

    it('should fail validation when provided skillIds contains null', () => {
      const invalidData = { skillIds: [null, '550e8400-e29b-41d4-a716-446655440000'] };
      const result = validateUpdateCourseInput(invalidData);
      expect(result.error).toBe('All skill IDs must be valid UUIDs');
      expect(result.field).toBe('skillIds');
    });

    it('should fail validation when provided mediaIds is not an array', () => {
      const invalidData = { mediaIds: 'not-an-array' };
      const result = validateUpdateCourseInput(invalidData);
      expect(result.error).toBe('Media IDs must be an array');
      expect(result.field).toBe('mediaIds');
    });

    it('should pass validation with only skillIds provided', () => {
      const validData = {
        skillIds: ['550e8400-e29b-41d4-a716-446655440000'],
      };
      const result = validateUpdateCourseInput(validData);
      expect(result.error).toBeNull();
    });
  });
});

describe('Content Validator - Additional News Validation Tests', () => {
  describe('validateCreateNewsInput - Edge Cases', () => {
    it('should fail validation when title is only whitespace', () => {
      const invalidData = {
        title: '   ',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Title is required and must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when title is not a string', () => {
      const invalidData = {
        title: 123,
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Title is required and must be a non-empty string');
      expect(result.field).toBe('title');
    });

    it('should fail validation when content is only whitespace', () => {
      const invalidData = {
        title: 'Test News',
        content: '   ',
        sourceUrl: 'https://example.com/news',
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Content is required and must be a non-empty string');
      expect(result.field).toBe('content');
    });

    it('should fail validation when content is not a string', () => {
      const invalidData = {
        title: 'Test News',
        content: null,
        sourceUrl: 'https://example.com/news',
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Content is required and must be a non-empty string');
      expect(result.field).toBe('content');
    });

    it('should fail validation when sourceUrl is not a string', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: null,
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Source URL is required and must be a valid URL');
      expect(result.field).toBe('sourceUrl');
    });

    it('should fail validation when summary is empty string', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        summary: '',
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Summary must be a non-empty string if provided');
      expect(result.field).toBe('summary');
    });

    it('should fail validation when summary is only whitespace', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        summary: '   ',
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Summary must be a non-empty string if provided');
      expect(result.field).toBe('summary');
    });

    it('should fail validation when summary is not a string', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        summary: 123,
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Summary must be a non-empty string if provided');
      expect(result.field).toBe('summary');
    });

    it('should fail validation when readTime is empty string', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        readTime: '',
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Read time must be a non-empty string if provided');
      expect(result.field).toBe('readTime');
    });

    it('should fail validation when readTime is only whitespace', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        readTime: '   ',
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Read time must be a non-empty string if provided');
      expect(result.field).toBe('readTime');
    });

    it('should fail validation when readTime is not a string', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        readTime: 5,
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Read time must be a non-empty string if provided');
      expect(result.field).toBe('readTime');
    });

    it('should fail validation when authorId is not a string', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        authorId: 123,
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Author ID must be a valid UUID if provided');
      expect(result.field).toBe('authorId');
    });

    it('should fail validation when keyFacts is not an array', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        keyFacts: 'not-an-array',
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Key facts must be an array');
      expect(result.field).toBe('keyFacts');
    });

    it('should fail validation when keyFacts contains null object', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        keyFacts: [null],
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each key fact must have a non-empty content string');
      expect(result.field).toBe('keyFacts');
    });

    it('should fail validation when keyFacts contains object without content', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        keyFacts: [{ title: 'Some title' }],
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each key fact must have a non-empty content string');
      expect(result.field).toBe('keyFacts');
    });

    it('should fail validation when keyFacts contains object with non-string content', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        keyFacts: [{ content: 123 }],
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each key fact must have a non-empty content string');
      expect(result.field).toBe('keyFacts');
    });

    it('should fail validation when furtherReading is not an array', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        furtherReading: 'not-an-array',
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Further reading must be an array');
      expect(result.field).toBe('furtherReading');
    });

    it('should fail validation when furtherReading contains null', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        furtherReading: [null],
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each further reading item must be an object');
      expect(result.field).toBe('furtherReading');
    });

    it('should fail validation when furtherReading contains non-object', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        furtherReading: ['string-instead-of-object'],
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each further reading item must be an object');
      expect(result.field).toBe('furtherReading');
    });

    it('should fail validation when furtherReading has title with only whitespace', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        furtherReading: [{ title: '   ', url: 'https://example.com' }],
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each further reading item must have a non-empty title');
      expect(result.field).toBe('furtherReading');
    });

    it('should fail validation when furtherReading has non-string title', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        furtherReading: [{ title: 123, url: 'https://example.com' }],
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each further reading item must have a non-empty title');
      expect(result.field).toBe('furtherReading');
    });

    it('should fail validation when furtherReading has non-string url', () => {
      const invalidData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        furtherReading: [{ title: 'Test', url: 123 }],
      };
      const result = validateCreateNewsInput(invalidData);
      expect(result.error).toBe('Each further reading item must have a valid URL');
      expect(result.field).toBe('furtherReading');
    });

    it('should pass validation with empty keyFacts array', () => {
      const validData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        keyFacts: [],
      };
      const result = validateCreateNewsInput(validData);
      expect(result.error).toBeNull();
    });

    it('should pass validation with empty furtherReading array', () => {
      const validData = {
        title: 'Test News',
        content: 'This is test news content',
        sourceUrl: 'https://example.com/news',
        furtherReading: [],
      };
      const result = validateCreateNewsInput(validData);
      expect(result.error).toBeNull();
    });

    it('should pass validation with different URL protocols', () => {
      const testUrls = [
        'https://example.com/news',
        'http://example.com/news',
        'ftp://example.com/news',
        'mailto:test@example.com',
      ];

      testUrls.forEach(url => {
        const validData = {
          title: 'Test News',
          content: 'This is test news content',
          sourceUrl: url,
        };
        const result = validateCreateNewsInput(validData);
        expect(result.error).toBeNull();
      });
    });
  });

  describe('validateUpdateNewsInput - Edge Cases', () => {
    it('should fail validation when provided summary is not a string', () => {
      const invalidData = { summary: 123 };
      const result = validateUpdateNewsInput(invalidData);
      expect(result.error).toBe('Summary must be a non-empty string if provided');
      expect(result.field).toBe('summary');
    });

    it('should fail validation when provided readTime is not a string', () => {
      const invalidData = { readTime: 123 };
      const result = validateUpdateNewsInput(invalidData);
      expect(result.error).toBe('Read time must be a non-empty string if provided');
      expect(result.field).toBe('readTime');
    });

    it('should fail validation when provided authorId is not a string', () => {
      const invalidData = { authorId: 123 };
      const result = validateUpdateNewsInput(invalidData);
      expect(result.error).toBe('Author ID must be a valid UUID if provided');
      expect(result.field).toBe('authorId');
    });

    it('should fail validation when provided keyFacts contains object with whitespace content', () => {
      const invalidData = {
        keyFacts: [{ content: '   ' }],
      };
      const result = validateUpdateNewsInput(invalidData);
      expect(result.error).toBe('Each key fact must have a non-empty content string');
      expect(result.field).toBe('keyFacts');
    });

    it('should fail validation when provided furtherReading contains object without title', () => {
      const invalidData = {
        furtherReading: [{ url: 'https://example.com' }],
      };
      const result = validateUpdateNewsInput(invalidData);
      expect(result.error).toBe('Each further reading item must have a non-empty title');
      expect(result.field).toBe('furtherReading');
    });

    it('should pass validation with single field updates', () => {
      const testCases = [
        { title: 'Updated Title' },
        { content: 'Updated content' },
        { sourceUrl: 'https://updated.example.com' },
        { summary: 'Updated summary' },
        { readTime: '10 min' },
        { authorId: '550e8400-e29b-41d4-a716-446655440000' },
        { skillIds: ['550e8400-e29b-41d4-a716-446655440000'] },
        { mediaIds: ['550e8400-e29b-41d4-a716-446655440000'] },
        { keyFacts: [{ content: 'Updated key fact' }] },
        { furtherReading: [{ title: 'Updated Article', url: 'https://updated.example.com' }] },
      ];

      testCases.forEach(testCase => {
        const result = validateUpdateNewsInput(testCase);
        expect(result.error).toBeNull();
      });
    });
  });
});
