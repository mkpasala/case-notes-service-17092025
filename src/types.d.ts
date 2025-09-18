import { Request } from 'express';

export type Role = 'admin' | 'case_worker' | 'viewer';

export interface JwtSimPayload {
  sub: string;
  tenantId: string;
  roles: Role[];
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtSimPayload;
    }
  }
}
