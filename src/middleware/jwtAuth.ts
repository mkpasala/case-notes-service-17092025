import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JwtPayload, Role } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

export function verifyJwt(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.header('authorization');
  
  if (!authHeader) {
    return res.status(401).json({ message: 'Authorization header required' });
  }

  const parts = authHeader.split(' ');
  
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return res.status(401).json({ message: 'Authorization header must be in format: Bearer <token>' });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    
    // Validate required fields
    if (!decoded.sub || !decoded.tenantId || !decoded.roles || !Array.isArray(decoded.roles)) {
      return res.status(401).json({ message: 'Invalid token payload structure' });
    }

    // Validate roles are valid enum values
    const validRoles: Role[] = ['admin', 'case_worker', 'viewer'];
    const hasValidRoles = decoded.roles.every((role: Role) => validRoles.includes(role));
    
    if (!hasValidRoles) {
      return res.status(401).json({ message: 'Invalid roles in token' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: 'Invalid token' });
    } else if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: 'Token expired' });
    } else {
      return res.status(401).json({ message: 'Token verification failed' });
    }
  }
}

export { JWT_SECRET };
