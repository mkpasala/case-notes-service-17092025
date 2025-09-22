"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const app_1 = require("../src/app");
const prismaClient_1 = require("../src/prismaClient");
const jwtUtils_1 = require("../src/utils/jwtUtils");
function createTestToken(payload) {
    return (0, jwtUtils_1.generateToken)(payload);
}
describe('Case Notes API', () => {
    const app = (0, app_1.createApp)();
    beforeAll(async () => { await prismaClient_1.prisma.$connect(); });
    afterAll(async () => { await prismaClient_1.prisma.$disconnect(); });
    test('viewer cannot see PII', async () => {
        const tenant = await prismaClient_1.prisma.tenant.findFirst({});
        const participant = await prismaClient_1.prisma.participant.findFirst({ where: { tenantId: tenant.id } });
        const token = createTestToken({ sub: 'viewer-1', tenantId: tenant.id, roles: ['viewer'] });
        const res = await (0, supertest_1.default)(app).get('/api/notes').set('Authorization', `Bearer ${token}`).query({ participantId: participant.id });
        expect(res.status).toBe(200);
        expect(res.body.data[0].participant.ssn).toBeNull();
    });
    test('case_worker cannot access unassigned', async () => {
        const tenant = await prismaClient_1.prisma.tenant.findFirst({});
        const other = await prismaClient_1.prisma.participant.create({ data: { tenantId: tenant.id, firstName: 'X', lastName: 'Y', assignedStaffId: 'other' } });
        const token = createTestToken({ sub: 'cw-1', tenantId: tenant.id, roles: ['case_worker'] });
        const res = await (0, supertest_1.default)(app).get('/api/notes').set('Authorization', `Bearer ${token}`).query({ participantId: other.id });
        expect(res.status).toBe(403);
    });
    test('pagination works', async () => {
        const tenant = await prismaClient_1.prisma.tenant.findFirst({});
        const token = createTestToken({ sub: 'admin-1', tenantId: tenant.id, roles: ['admin'] });
        const res = await (0, supertest_1.default)(app).get('/api/notes').set('Authorization', `Bearer ${token}`).query({ page: 1, limit: 1 });
        expect(res.status).toBe(200);
        expect(res.body.data.length).toBeLessThanOrEqual(1);
    });
});
