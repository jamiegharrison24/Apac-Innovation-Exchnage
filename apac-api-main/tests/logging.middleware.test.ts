import { Request, Response, NextFunction } from 'express';
import { loggingMiddleware } from '../src/middleware/dev/logging.middleware';

describe('Logging Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;
  let consoleLogSpy: jest.SpyInstance;

  beforeEach(() => {
    mockRequest = {
      method: 'GET',
      url: '/test',
      headers: { 'content-type': 'application/json' },
      body: { test: 'data' },
      query: { page: '1' },
      params: { id: '123' }
    };

    mockResponse = {
      statusCode: 200,
      json: jest.fn(),
      send: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    nextFunction = jest.fn();
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  it('should log incoming request in yellow', () => {
    loggingMiddleware(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('→ GET /test')
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('\x1b[33m') // yellow color
    );
    expect(nextFunction).toHaveBeenCalled();
  });

  it('should log successful response in green', () => {
    loggingMiddleware(mockRequest as Request, mockResponse as Response, nextFunction);

    const responseData = { success: true };
    mockResponse.json!(responseData);

    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('✓ GET /test')
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('\x1b[32m') // green color
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('200')
    );
  });

  it('should log error response in red with full details', () => {
    mockResponse.statusCode = 404;
    
    loggingMiddleware(mockRequest as Request, mockResponse as Response, nextFunction);

    const errorData = { error: 'Not found' };
    mockResponse.json!(errorData);

    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('✗ GET /test')
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('\x1b[31m') // red color
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('ERROR DETAILS')
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('Headers:'),
      mockRequest.headers
    );
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('Body:'),
      mockRequest.body
    );
  });

  it('should handle res.send method', () => {
    loggingMiddleware(mockRequest as Request, mockResponse as Response, nextFunction);

    const responseData = 'OK';
    mockResponse.send!(responseData);

    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('✓ GET /test')
    );
  });

  it('should prevent double logging', () => {
    loggingMiddleware(mockRequest as Request, mockResponse as Response, nextFunction);

    const responseData = { success: true };
    mockResponse.json!(responseData);
    mockResponse.send!(responseData);

    // Count how many times success log appears
    const successLogs = consoleLogSpy.mock.calls.filter(call => 
      call[0].includes('✓ GET /test')
    );
    
    expect(successLogs).toHaveLength(1);
  });

  it('should not log body if empty', () => {
    mockRequest.body = {};
    mockRequest.query = {};
    mockRequest.params = {};
    
    mockResponse.statusCode = 400;
    
    loggingMiddleware(mockRequest as Request, mockResponse as Response, nextFunction);
    mockResponse.json!({ error: 'Bad request' });

    const bodyCalls = consoleLogSpy.mock.calls.filter(call => 
      call[0]?.includes('Body:')
    );
    const queryCalls = consoleLogSpy.mock.calls.filter(call => 
      call[0]?.includes('Query:')
    );
    const paramsCalls = consoleLogSpy.mock.calls.filter(call => 
      call[0]?.includes('Params:')
    );
    
    expect(bodyCalls).toHaveLength(0);
    expect(queryCalls).toHaveLength(0);
    expect(paramsCalls).toHaveLength(0);
  });

  it('should calculate and log response duration', (done) => {
    loggingMiddleware(mockRequest as Request, mockResponse as Response, nextFunction);

    setTimeout(() => {
      mockResponse.json!({ success: true });
      
      const durationLog = consoleLogSpy.mock.calls.find(call => 
        call[0].includes('ms')
      );
      
      expect(durationLog).toBeDefined();
      expect(durationLog[0]).toMatch(/\d+ms/);
      done();
    }, 10);
  });
});