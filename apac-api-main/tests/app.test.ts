import request from 'supertest';
import app from '../src/app';

describe('App Configuration', () => {
  describe('Development Mode', () => {
    const originalEnv = process.env.NODE_ENV;
    
    beforeEach(() => {
      jest.resetModules();
    });
    
    afterEach(() => {
      process.env.NODE_ENV = originalEnv;
    });
    
    it('should include dev routes in development mode', async () => {
      process.env.NODE_ENV = 'development';
      const { default: devApp } = await import('../src/app');
      
      const response = await request(devApp)
        .get('/api/dev/verifications');
      
      expect(response.status).toBe(200);
    });
    
    it('should not include dev routes in production mode', async () => {
      process.env.NODE_ENV = 'production';
      const { default: prodApp } = await import('../src/app');
      
      const response = await request(prodApp)
        .get('/api/dev/verifications');
      
      expect(response.status).toBe(404);
    });
  });

  describe('Health Check Endpoint', () => {
    it('should return OK with 200 status', async () => {
      const response = await request(app)
        .get('/ok');
      
      expect(response.status).toBe(200);
      expect(response.text).toBe('OK');
    });
  });

  describe('CORS Configuration', () => {
    it('should have CORS enabled with correct origin', async () => {
      const response = await request(app)
        .get('/ok')
        .set('Origin', 'http://localhost:3000');
      
      expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
      expect(response.headers['access-control-allow-credentials']).toBe('true');
    });

    it('should handle preflight requests', async () => {
      const response = await request(app)
        .options('/api/auth/login')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'POST');
      
      expect(response.status).toBe(204);
      expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    });
  });

  describe('Deployment Easter Egg', () => {
    it('should return deployment message', async () => {
      const response = await request(app)
        .get('/api/deploy');
      
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Deployment easter egg!!!' });
    });
  });
});