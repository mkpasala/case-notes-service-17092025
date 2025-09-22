import { Request } from 'express';

export type Role = 'admin' | 'case_worker' | 'viewer';

export interface JwtSimPayload {
  sub: string;
  tenantId: string;
  roles: Role[];
}

export interface JwtPayload {
  sub: string;
  tenantId: string;
  roles: Role[];
  iat?: number;
  exp?: number;
  iss?: string;
  aud?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
