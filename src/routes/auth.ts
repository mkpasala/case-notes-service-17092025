import { Router, Request, Response } from 'express';
import { generateToken, generateLongLivedToken, sampleTokens, decodeToken } from '../utils/jwtUtils';
import { Role } from '../types';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/jwtAuth';

const router = Router();

/**
 * POST /auth/login
 * Simple login endpoint that generates tokens based on provided credentials
 * In a real application, you would validate against a user database
 */
router.post('/login', (req: Request, res: Response) => {
  try {
    const { username, tenantId, roles, longLived } = req.body;

    // Basic validation
    if (!username || !tenantId || !roles) {
      return res.status(400).json({
        message: 'Missing required fields: username, tenantId, roles'
      });
    }

    if (!Array.isArray(roles)) {
      return res.status(400).json({
        message: 'Roles must be an array'
      });
    }

    // Validate roles
    const validRoles: Role[] = ['admin', 'case_worker', 'viewer'];
    const invalidRoles = roles.filter((role: string) => !validRoles.includes(role as Role));
    
    if (invalidRoles.length > 0) {
      return res.status(400).json({
        message: `Invalid roles: ${invalidRoles.join(', ')}. Valid roles are: ${validRoles.join(', ')}`
      });
    }

    const payload = {
      sub: username,
      tenantId,
      roles: roles as Role[]
    };

    const token = longLived 
      ? generateLongLivedToken(payload)
      : generateToken(payload);

    res.json({
      access_token: token,
      token_type: 'Bearer',
      expires_in: longLived ? '30d' : '1h',
      user: {
        username,
        tenantId,
        roles
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

/**
 * GET /auth/sample-tokens
 * Generate sample tokens for testing different user roles
 */
router.get('/sample-tokens', (_req: Request, res: Response) => {
  try {
    const tokens = {
      admin: sampleTokens.admin(),
      case_worker: sampleTokens.caseWorker(),
      viewer: sampleTokens.viewer(),
      multi_role: sampleTokens.multiRole()
    };

    res.json({
      message: 'Sample tokens for testing',
      tokens,
      usage: {
        description: 'Use these tokens in Authorization header',
        format: 'Bearer <token>',
        example: `curl -H "Authorization: Bearer ${tokens.admin}" http://localhost:3000/api/notes`
      }
    });
  } catch (error) {
    console.error('Sample tokens error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

/**
 * POST /auth/verify
 * Verify a token and return user information
 */
router.post('/verify', (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    
    res.json({
      valid: true,
      decoded
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({
        valid: false,
        message: error.message
      });
    } else {
      res.status(401).json({
        valid: false,
        message: 'Invalid token'
      });
    }
  }
});

export default router;
