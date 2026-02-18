import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface CustomJwtPayload extends jwt.JwtPayload {
  userId: string;
  email: string;
}

declare module 'express' {
  export interface Request {
    user?: CustomJwtPayload;
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];

  if (!token) {
    res.sendStatus(401);
    return;
  }

  jwt.verify(token, process.env.JWT_SECRET!, (err, decoded) => {
    if (err || typeof decoded !== 'object' || !decoded) {
      res.sendStatus(403);
      return;
    }

    req.user = decoded as CustomJwtPayload;
    next();
  });
};

// Optional authentication middleware - sets user if token is valid, but doesn't block if missing
export const optionalAuthenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];

  if (!token) {
    // No token provided - continue without user
    next();
    return;
  }

  jwt.verify(token, process.env.JWT_SECRET!, (err, decoded) => {
    if (!err && typeof decoded === 'object' && decoded) {
      // Valid token - set user
      req.user = decoded as CustomJwtPayload;
    }
    // Continue regardless of token validity (for optional auth scenarios)
    next();
  });
};