import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authenticateToken } from '../src/middleware/auth.middleware';

process.env.JWT_SECRET = 'testsecret'; // make sure this is before signing tokens!

describe('authenticateToken middleware', () => {
  const payload = {
    userId: '12345',
    email: 'test@example.com',
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '1h' });

  let res: Partial<Response>;
  let next: jest.Mock;

  beforeEach(() => {
    res = {
      sendStatus: jest.fn(),
    };
    next = jest.fn();
  });

  it('should call next and set req.user if token is valid', (done) => {
    const req = {
      headers: {
        authorization: `Bearer ${token}`,
      },
    } as unknown as Request;

    authenticateToken(req, res as Response, () => {
      try {
        expect((req as any).user).toMatchObject(payload);
        done();
      } catch (err) {
        done(err);
      }
    });
  });

  it('should return 401 if token is missing', () => {
    const req = {
      headers: {},
    } as unknown as Request;

    authenticateToken(req, res as Response, next);

    expect(res.sendStatus).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 403 if token is invalid', (done) => {
    const req = {
      headers: {
        authorization: 'Bearer invalid.token.here',
      },
    } as unknown as Request;

    authenticateToken(req, res as Response, () => {
      // next should NOT be called on invalid token
      done(new Error('next() called on invalid token'));
    });

    // Wait briefly to allow async verify callback to fire
    setTimeout(() => {
      try {
        expect(res.sendStatus).toHaveBeenCalledWith(403);
        done();
      } catch (err) {
        done(err);
      }
    }, 50);
  });
});
