import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/prismaClient';
import { generateToken } from '../src/utils/jwtUtils';

function createTestToken(payload: { sub: string; tenantId: string; roles: string[] }) {
  return generateToken(payload as any);
}

describe('Case Notes API', () => {
  const app = createApp();
  beforeAll(async () => { await prisma.$connect(); });
  afterAll(async () => { await prisma.$disconnect(); });

  test('viewer cannot see PII', async () => {
    const tenant = await prisma.tenant.findFirst({});
    const participant = await prisma.participant.findFirst({ where: { tenantId: tenant!.id } });
    const token = createTestToken({ sub: 'viewer-1', tenantId: tenant!.id, roles: ['viewer'] });
    const res = await request(app).get('/api/notes').set('Authorization', `Bearer ${token}`).query({ participantId: participant!.id });
    expect(res.status).toBe(200);
    expect(res.body.data[0].participant.ssn).toBeNull();
  });

  test('case_worker cannot access unassigned', async () => {
    const tenant = await prisma.tenant.findFirst({});
    const other = await prisma.participant.create({ data: { tenantId: tenant!.id, firstName: 'X', lastName: 'Y', assignedStaffId: 'other' } });
    const token = createTestToken({ sub: 'cw-1', tenantId: tenant!.id, roles: ['case_worker'] });
    const res = await request(app).get('/api/notes').set('Authorization', `Bearer ${token}`).query({ participantId: other.id });
    expect(res.status).toBe(403);
  });

  test('pagination works', async () => {
    const tenant = await prisma.tenant.findFirst({});
    const token = createTestToken({ sub: 'admin-1', tenantId: tenant!.id, roles: ['admin'] });
    const res = await request(app).get('/api/notes').set('Authorization', `Bearer ${token}`).query({ page: 1, limit: 1 });
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(1);
  });
});
