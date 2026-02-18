import { Request, Response } from 'express';
import { getVerificationToken, getAllVerifications } from '../src/modules/dev/dev.controller';
import { devVerificationStore } from '../src/modules/dev/verification.store';

describe('Dev Controller', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;
  const originalEnv = process.env.NODE_ENV;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnThis();
    
    mockRequest = {
      params: {}
    };
    
    mockResponse = {
      json: jsonMock,
      status: statusMock
    };

    // Clear the store before each test
    devVerificationStore['verifications'].clear();
  });

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  describe('getVerificationToken', () => {
    it('should return 403 when not in development mode', () => {
      process.env.NODE_ENV = 'production';
      mockRequest.params = { email: 'test@example.com' };

      getVerificationToken(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'This endpoint is only available in development' });
    });

    it('should return 400 when email parameter is missing', () => {
      process.env.NODE_ENV = 'development';
      mockRequest.params = {};

      getVerificationToken(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Email parameter is required' });
    });

    it('should return 404 when no verification token exists', () => {
      process.env.NODE_ENV = 'development';
      mockRequest.params = { email: 'nonexistent@example.com' };

      getVerificationToken(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'No verification token found for this email' });
    });

    it('should return verification token when it exists', () => {
      process.env.NODE_ENV = 'development';
      mockRequest.params = { email: 'test@example.com' };
      
      // Add a verification to the store
      devVerificationStore.addVerification('test@example.com', 'test-token-123');

      getVerificationToken(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({
        email: 'test@example.com',
        token: 'test-token-123',
        createdAt: expect.any(Date),
        verificationUrl: '/api/auth/verify-email?token=test-token-123'
      });
    });
  });

  describe('getAllVerifications', () => {
    it('should return 403 when not in development mode', () => {
      process.env.NODE_ENV = 'production';

      getAllVerifications(mockRequest as Request, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'This endpoint is only available in development' });
    });

    it('should return all verifications in development mode', () => {
      process.env.NODE_ENV = 'development';
      
      // Add multiple verifications
      devVerificationStore.addVerification('test1@example.com', 'token-1');
      devVerificationStore.addVerification('test2@example.com', 'token-2');

      getAllVerifications(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({
        count: 2,
        verifications: expect.arrayContaining([
          expect.objectContaining({
            email: 'test1@example.com',
            token: 'token-1',
            verificationUrl: '/api/auth/verify-email?token=token-1'
          }),
          expect.objectContaining({
            email: 'test2@example.com',
            token: 'token-2',
            verificationUrl: '/api/auth/verify-email?token=token-2'
          })
        ])
      });
    });

    it('should return empty array when no verifications exist', () => {
      process.env.NODE_ENV = 'development';

      getAllVerifications(mockRequest as Request, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({
        count: 0,
        verifications: []
      });
    });
  });
});