import { Request, Response, NextFunction } from 'express';

export function simulateJwt(req: Request, res: Response, next: NextFunction) {
  const auth = req.header('authorization') || '';
  const parts = auth.split(' ');
  if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
    try {
      const payloadJson = Buffer.from(parts[1], 'base64').toString('utf8');
      const parsed = JSON.parse(payloadJson);
      if (!parsed.sub || !parsed.tenantId || !parsed.roles) {
        return res.status(401).json({ message: 'Invalid token payload' });
      }
      req.user = { sub: parsed.sub, tenantId: parsed.tenantId, roles: parsed.roles };
    } catch {
      return res.status(401).json({ message: 'Invalid token format' });
    }
  } else {
    return res.status(401).json({ message: 'Authorization header required (Bearer <base64>)' });
  }
  next();
}
