import request from 'supertest';
import { createApp } from '../src/app';
import { generateToken, sampleTokens } from '../src/utils/jwtUtils';
import jwt from 'jsonwebtoken';

describe('JWT Authentication', () => {
  const app = createApp();

  describe('POST /api/auth/login', () => {
    test('should generate token with valid payload', async () => {
      const payload = {
        username: 'test-user',
        tenantId: 'tenant-001',
        roles: ['admin']
      };

      const res = await request(app)
        .post('/api/auth/login')
        .send(payload);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('access_token');
      expect(res.body).toHaveProperty('token_type', 'Bearer');
      expect(res.body).toHaveProperty('expires_in', '1h');
      expect(res.body.user).toEqual({
        username: 'test-user',
        tenantId: 'tenant-001',
        roles: ['admin']
      });
    });

    test('should generate long-lived token when requested', async () => {
      const payload = {
        username: 'test-user',
        tenantId: 'tenant-001',
        roles: ['viewer'],
        longLived: true
      };

      const res = await request(app)
        .post('/api/auth/login')
        .send(payload);

      expect(res.status).toBe(200);
      expect(res.body.expires_in).toBe('30d');
    });

    test('should reject invalid roles', async () => {
      const payload = {
        username: 'test-user',
        tenantId: 'tenant-001',
        roles: ['invalid_role']
      };

      const res = await request(app)
        .post('/api/auth/login')
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Invalid roles');
    });

    test('should reject missing required fields', async () => {
      const payload = {
        username: 'test-user'
        // missing tenantId and roles
      };

      const res = await request(app)
        .post('/api/auth/login')
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Missing required fields');
    });
  });

  describe('GET /api/auth/sample-tokens', () => {
    test('should return sample tokens for all roles', async () => {
      const res = await request(app)
        .get('/api/auth/sample-tokens');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('tokens');
      expect(res.body.tokens).toHaveProperty('admin');
      expect(res.body.tokens).toHaveProperty('case_worker');
      expect(res.body.tokens).toHaveProperty('viewer');
      expect(res.body.tokens).toHaveProperty('multi_role');
      expect(res.body).toHaveProperty('usage');
    });
  });

  describe('POST /api/auth/verify', () => {
    test('should verify valid token', async () => {
      const token = generateToken({
        sub: 'test-user',
        tenantId: 'tenant-001',
        roles: ['admin']
      });

      const res = await request(app)
        .post('/api/auth/verify')
        .send({ token });

      expect(res.status).toBe(200);
      expect(res.body.valid).toBe(true);
      expect(res.body.decoded).toHaveProperty('sub', 'test-user');
      expect(res.body.decoded).toHaveProperty('tenantId', 'tenant-001');
      expect(res.body.decoded.roles).toContain('admin');
    });

    test('should reject invalid token', async () => {
      const res = await request(app)
        .post('/api/auth/verify')
        .send({ token: 'invalid.token.here' });

      expect(res.status).toBe(401);
      expect(res.body.valid).toBe(false);
      expect(res.body.message).toBeDefined();
    });

    test('should reject missing token', async () => {
      const res = await request(app)
        .post('/api/auth/verify')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Token is required');
    });
  });

  describe('JWT Middleware Protection', () => {
    test('should reject requests without authorization header', async () => {
      const res = await request(app)
        .get('/api/notes');

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Authorization header required');
    });

    test('should reject malformed authorization header', async () => {
      const res = await request(app)
        .get('/api/notes')
        .set('Authorization', 'InvalidFormat');

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Authorization header must be in format: Bearer <token>');
    });

    test('should reject invalid JWT token', async () => {
      const res = await request(app)
        .get('/api/notes')
        .set('Authorization', 'Bearer invalid.jwt.token');

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid token');
    });

    test('should accept valid JWT token', async () => {
      const token = sampleTokens.admin();
      
      const res = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${token}`);

      // Should not be 401 (may be other errors like missing data, but auth should pass)
      expect(res.status).not.toBe(401);
    });

    test('should reject expired token', async () => {
      // Create an expired token
      const expiredToken = jwt.sign(
        {
          sub: 'test-user',
          tenantId: 'tenant-001', 
          roles: ['admin'],
          exp: Math.floor(Date.now() / 1000) - 3600 // Expired 1 hour ago
        },
        process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production'
      );

      const res = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Token expired');
    });

    test('should reject token with invalid payload structure', async () => {
      // Create token missing required fields
      const invalidToken = jwt.sign(
        {
          sub: 'test-user'
          // missing tenantId and roles
        },
        process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production'
      );

      const res = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${invalidToken}`);

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid token payload structure');
    });

    test('should reject token with invalid roles', async () => {
      // Create token with invalid roles
      const invalidToken = jwt.sign(
        {
          sub: 'test-user',
          tenantId: 'tenant-001',
          roles: ['invalid_role']
        },
        process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production'
      );

      const res = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${invalidToken}`);

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid roles in token');
    });
  });
});
