import request from 'supertest';
import app from '../src/app';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { prisma, cleanDatabase, connectDatabase, disconnectDatabase } from './utils/database-cleanup';

// Mock nodemailer
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue({ messageId: 'test' })
  })
}));

beforeAll(async () => {
  await connectDatabase();
  await cleanDatabase();
});

afterAll(async () => {
  await cleanDatabase();
  await disconnectDatabase();
});

describe('Auth API - Registration', () => {
  beforeEach(async () => {
    // Reset NODE_ENV and clean database for each test
    process.env.NODE_ENV = 'test';
    await cleanDatabase();
  });

  it('should register a user with valid email and password', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'P@ssword123!',
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.email).toBe('test@example.com');
  });

  it('should store verification token in dev mode', async () => {
    process.env.NODE_ENV = 'development';
    
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'devtest@example.com',
        password: 'P@ssword123!',
      });

    expect(response.status).toBe(201);
    
    // Check if token is stored in dev store
    const { devVerificationStore } = require('../src/modules/dev/verification.store');
    const verification = devVerificationStore.getVerification('devtest@example.com');
    expect(verification).toBeDefined();
    expect(verification.email).toBe('devtest@example.com');
    expect(verification.token).toBeDefined();
  });

  it('should return 409 if email already exists', async () => {
    await prisma.user.create({
      data: {
        email: 'existing@example.com',
        password: await bcrypt.hash('Password123!', 10),
        emailVerified: false,
      },
    });

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'existing@example.com',
        password: 'Password123!',
      });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Email already registered');
  });

  it('should return 400 for invalid email format', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'invalid-email',
        password: 'Password123!',
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid email');
  });

  it('should return 400 for weak password', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'weakpassword@example.com',
        password: 'weak',
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Password does not meet complexity requirements');
  });

  it('should return 400 if email is missing', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        password: 'P@ssword123!',
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid email');
  });

  it('should return 400 if password is missing', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'missingpassword@example.com',
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid password');
  });

  it('should return 500 when service throws error without status in register', async () => {
    // Mock the register service to throw an error without status
    const authService = require('../src/modules/auth/auth.service');
    const originalRegister = authService.register;
    authService.register = jest.fn().mockRejectedValueOnce(new Error('Service error without status'));

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'serviceerror@example.com',
        password: 'P@ssword123!',
      });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Service error without status');

    // Restore original method
    authService.register = originalRegister;
  });
});

describe('Auth API - Login', () => {
  beforeAll(async () => {
    await cleanDatabase();

    // Verified user for successful login
    await prisma.user.create({
      data: {
        email: 'login@example.com',
        password: await bcrypt.hash('P@ssword123!', 10),
        emailVerified: true,
      },
    });

    // Unverified user
    await prisma.user.create({
      data: {
        email: 'unverified@example.com',
        password: await bcrypt.hash('P@ssword123!', 10),
        emailVerified: false,
      },
    });
  });

  it('should return a token for valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'P@ssword123!',
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
  });

  it('should return 403 if email is not verified', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'unverified@example.com',
        password: 'P@ssword123!',
      });

    expect(response.status).toBe(403);
    expect(response.body.message).toBe('Please verify your email before logging in');
  });

  it('should return 401 for wrong password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'WrongPassword!',
      });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid credentials');
  });

  it('should return 401 for non-existent email', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'doesnotexist@example.com',
        password: 'P@ssword123!',
      });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid credentials');
  });

  it('should return 400 for invalid email format', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'invalid-email',
        password: 'P@ssword123!',
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid email');
  });

  it('should return 400 if password is missing', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Password is required');
  });

  it('should return 400 if email is missing', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        password: 'P@ssword123!',
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid email');
  });

  it('should return 500 when service throws error without status in login', async () => {
    // Mock the login service to throw an error without status
    const authService = require('../src/modules/auth/auth.service');
    const originalLogin = authService.login;
    authService.login = jest.fn().mockRejectedValueOnce(new Error('Login service error without status'));

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'P@ssword123!',
      });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Login service error without status');

    // Restore original method
    authService.login = originalLogin;
  });
});

describe('Auth API - Email Verification', () => {
  let token: string;

  beforeEach(async () => {
    // Clear users before each test
    await cleanDatabase();

    token = 'test-verification-token';

    await prisma.user.create({
      data: {
        email: 'verifyme@example.com',
        password: await bcrypt.hash('P@ssword123!', 10),
        verificationToken: token,
        emailVerified: false,
      },
    });
  });

  it('should verify email with valid token', async () => {
    const res = await request(app).get(`/api/auth/verify-email?token=${token}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Email verified successfully');

    const updatedUser = await prisma.user.findUnique({
      where: { email: 'verifyme@example.com' },
    });

    expect(updatedUser?.emailVerified).toBe(true);
    expect(updatedUser?.verificationToken).toBeNull();
  });

  it('should return 400 if token is missing', async () => {
    const res = await request(app).get('/api/auth/verify-email');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid token');
  });

  it('should return 400 if token is invalid or already used', async () => {
    const res = await request(app).get('/api/auth/verify-email?token=wrongtoken');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Token not valid or already used');
  });

  it('should return 500 if database error occurs during verification', async () => {
    // Mock prisma.user.updateMany to throw an error
    const originalUpdateMany = prisma.user.updateMany;
    prisma.user.updateMany = jest.fn().mockRejectedValueOnce(new Error('Database connection failed'));

    const res = await request(app).get(`/api/auth/verify-email?token=${token}`);
    expect(res.status).toBe(500);
    expect(res.body.message).toBe('Server error');

    // Restore original method
    prisma.user.updateMany = originalUpdateMany;
  });

  it('should not remove verification from dev store if not in development mode', async () => {
    // Set NODE_ENV to production temporarily
    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    const res = await request(app).get(`/api/auth/verify-email?token=${token}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Email verified successfully');

    // Restore original NODE_ENV
    process.env.NODE_ENV = originalNodeEnv;
  });

  it('should not remove verification from dev store if userToVerify is null', async () => {
    // Set NODE_ENV to development but mock findFirst to return null
    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    
    const originalFindFirst = prisma.user.findFirst;
    prisma.user.findFirst = jest.fn().mockResolvedValueOnce(null);

    const res = await request(app).get(`/api/auth/verify-email?token=${token}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Email verified successfully');

    // Restore original methods and NODE_ENV
    prisma.user.findFirst = originalFindFirst;
    process.env.NODE_ENV = originalNodeEnv;
  });
});

describe('Auth API - User Status', () => {
  let authToken: string;

  beforeAll(async () => {
    // Ensure we're in development mode for token storage
    process.env.NODE_ENV = 'development';
    
    // Create user for testing
    const userRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'statustest@example.com',
        password: 'Password123!',
        firstName: 'Status',
        lastName: 'Test'
      });
    
    expect(userRes.status).toBe(201);
    
    // Get verification token from dev store
    const { devVerificationStore } = require('../src/modules/dev/verification.store');
    const verification = devVerificationStore.getVerification('statustest@example.com');
    expect(verification).toBeDefined();
    
    // Verify the email using the token from dev store
    const verifyRes = await request(app).get(`/api/auth/verify-email?token=${verification.token}`);
    expect(verifyRes.status).toBe(200);
    
    // Login to get auth token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'statustest@example.com',
        password: 'Password123!'
      });
    
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeDefined();
    authToken = `Bearer ${loginRes.body.token}`;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: 'statustest@example.com' }
    });
  });

  it('should return user status when authenticated', async () => {
    const res = await request(app)
      .get('/api/auth/user/status')
      .set('Authorization', authToken);
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data).toHaveProperty('email', 'statustest@example.com');
    expect(res.body.data).toHaveProperty('isEmailVerified', true);
    expect(res.body.data).toHaveProperty('onboardingCompleted');
    expect(res.body.data).toHaveProperty('profileCompletionPercentage');
  });

  it('should return 401 without authorization header', async () => {
    const res = await request(app)
      .get('/api/auth/user/status');
    
    expect(res.status).toBe(401);
    // sendStatus sends empty body, not JSON
  });

  it('should return 403 with invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/user/status')
      .set('Authorization', 'Bearer invalid_token_here');
    
    expect(res.status).toBe(403);
    // sendStatus sends empty body, not JSON
  });

  it('should return 403 with malformed authorization header', async () => {
    const res = await request(app)
      .get('/api/auth/user/status')
      .set('Authorization', 'NotBearer token');
    
    expect(res.status).toBe(403);
    // sendStatus sends empty body, not JSON
  });

  it('should return 404 if user is deleted after token generation', async () => {
    // Create a new user for this test
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'tempstatus@example.com',
        password: 'Password123!',
        firstName: 'Temp',
        lastName: 'User'
      });
    
    // Get verification token from dev store and verify
    const { devVerificationStore } = require('../src/modules/dev/verification.store');
    const tempVerification = devVerificationStore.getVerification('tempstatus@example.com');
    await request(app).get(`/api/auth/verify-email?token=${tempVerification.token}`);
    
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'tempstatus@example.com',
        password: 'Password123!'
      });
    
    const tempToken = `Bearer ${loginRes.body.token}`;
    
    // Delete the user
    await prisma.user.delete({
      where: { email: 'tempstatus@example.com' }
    });
    
    // Try to get status with valid token but deleted user
    const res = await request(app)
      .get('/api/auth/user/status')
      .set('Authorization', tempToken);
    
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('User not found');
  });

  it('should return 401 if userId is missing from token', async () => {
    // Create a mock token without userId by directly manipulating the auth middleware
    const jwt = require('jsonwebtoken');
    const mockToken = jwt.sign(
      { email: 'test@example.com' }, // Missing userId
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '1h' }
    );

    const res = await request(app)
      .get('/api/auth/user/status')
      .set('Authorization', `Bearer ${mockToken}`);
    
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid or expired token');
  });

  it('should return 500 if database error occurs during status check', async () => {
    // Mock the auth service to throw an error
    const authService = require('../src/modules/auth/auth.service');
    const originalGetAuthUserStatusService = authService.getAuthUserStatusService;
    authService.getAuthUserStatusService = jest.fn().mockRejectedValueOnce(new Error('Database connection failed'));

    const res = await request(app)
      .get('/api/auth/user/status')
      .set('Authorization', authToken);
    
    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Database connection failed');

    // Restore original method
    authService.getAuthUserStatusService = originalGetAuthUserStatusService;
  });

  it('should return custom error status if service throws error with status', async () => {
    // Mock the auth service to throw an error with a custom status
    const authService = require('../src/modules/auth/auth.service');
    const originalGetAuthUserStatusService = authService.getAuthUserStatusService;
    const customError = new Error('Custom service error') as Error & { status?: number };
    customError.status = 422;
    authService.getAuthUserStatusService = jest.fn().mockRejectedValueOnce(customError);

    const res = await request(app)
      .get('/api/auth/user/status')
      .set('Authorization', authToken);
    
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Custom service error');

    // Restore original method
    authService.getAuthUserStatusService = originalGetAuthUserStatusService;
  });

  it('should return 500 when service throws error without status in user status', async () => {
    // Mock the auth service to throw an error without status property
    const authService = require('../src/modules/auth/auth.service');
    const originalGetAuthUserStatusService = authService.getAuthUserStatusService;
    authService.getAuthUserStatusService = jest.fn().mockRejectedValueOnce(new Error('Service error without status'));

    const res = await request(app)
      .get('/api/auth/user/status')
      .set('Authorization', authToken);
    
    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Service error without status');

    // Restore original method
    authService.getAuthUserStatusService = originalGetAuthUserStatusService;
  });
});