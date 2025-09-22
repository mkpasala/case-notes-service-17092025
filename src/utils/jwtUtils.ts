import jwt, { SignOptions } from 'jsonwebtoken';
import { Role } from '../types';
import { JWT_SECRET } from '../middleware/jwtAuth';

export interface TokenPayload {
  sub: string;
  tenantId: string;
  roles: Role[];
}

export interface TokenOptions {
  expiresIn?: string | number;
  issuer?: string;
  audience?: string;
}

/**
 * Generate a JWT token with the given payload
 * @param payload - The token payload containing user information
 * @param options - Optional token configuration
 * @returns The signed JWT token
 */
export function generateToken(payload: TokenPayload, options: TokenOptions = {}): string {
  const defaultOptions: any = {
    expiresIn: '1h',
    issuer: 'case-notes-service',
    audience: 'case-notes-api'
  };

  const tokenOptions = { ...defaultOptions, ...options };

  return jwt.sign(payload, JWT_SECRET, tokenOptions);
}

/**
 * Generate a long-lived token (for testing purposes)
 * @param payload - The token payload containing user information
 * @returns The signed JWT token with extended expiration
 */
export function generateLongLivedToken(payload: TokenPayload): string {
  return generateToken(payload, { expiresIn: '30d' });
}

/**
 * Decode a token without verifying (useful for debugging)
 * @param token - The JWT token to decode
 * @returns The decoded token payload or null if invalid
 */
export function decodeToken(token: string): any {
  try {
    return jwt.decode(token);
  } catch {
    return null;
  }
}

/**
 * Create sample tokens for different user roles (useful for testing)
 */
export const sampleTokens = {
  admin: () => generateToken({
    sub: 'admin-user-001',
    tenantId: 'tenant-001',
    roles: ['admin']
  }),
  
  caseWorker: () => generateToken({
    sub: 'case-worker-001',
    tenantId: 'tenant-001', 
    roles: ['case_worker']
  }),
  
  viewer: () => generateToken({
    sub: 'viewer-001',
    tenantId: 'tenant-001',
    roles: ['viewer']
  }),
  
  multiRole: () => generateToken({
    sub: 'multi-role-001',
    tenantId: 'tenant-001',
    roles: ['case_worker', 'viewer']
  })
};
