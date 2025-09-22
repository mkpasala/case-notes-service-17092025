"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    // Delete child records first to avoid foreign key constraint errors
    await prisma.caseNote.deleteMany();
    await prisma.participant.deleteMany();
    await prisma.user.deleteMany();
    await prisma.tenant.deleteMany();
    // Create tenant
    const tenant = await prisma.tenant.create({
        data: {
            name: 'Tenant Alpha',
            users: {
                create: [
                    { sub: 'admin-1', name: 'Alice Admin', roles: 'admin' },
                    { sub: 'cw-1', name: 'Case Worker One', roles: 'case_worker' },
                    { sub: 'viewer-1', name: 'Victor Viewer', roles: 'viewer' }
                ]
            },
            participants: {
                create: [
                    {
                        firstName: 'John',
                        lastName: 'Doe',
                        ssn: '123-45-6789',
                        assignedStaffId: 'cw-1'
                    }
                ]
            }
        },
        include: { participants: true }
    });
    // Add notes for the participant
    const participant = tenant.participants[0];
    const participantId = participant.id;
    const tenantId = tenant.id;
    console.log(`TenantId: ${tenantId}, ParticipantId: ${participantId}`);
    await prisma.caseNote.create({
        data: {
            tenantId,
            participantId,
            createdBy: 'admin-1',
            summary: 'Initial intake',
            detail: 'Full intake details'
        }
    });
    await prisma.caseNote.create({
        data: {
            tenantId,
            participantId,
            createdBy: 'cw-1',
            summary: 'Follow-up',
            detail: 'Follow-up details'
        }
    });
    console.log('Seed completed. TenantId:', tenant.id);
}
main().finally(async () => {
    await prisma.$disconnect();
});
