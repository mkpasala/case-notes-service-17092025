"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    await prisma.tenant.deleteMany();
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
                        assignedStaffId: 'cw-1',
                        notes: {
                            create: [
                                { createdBy: 'admin-1', summary: 'Initial intake', detail: 'Full intake details' },
                                { createdBy: 'cw-1', summary: 'Follow-up', detail: 'Follow-up details' }
                            ]
                        }
                    }
                ]
            }
        }
    });
    console.log('Seed completed. TenantId:', tenant.id);
}
main().finally(async () => {
    await prisma.$disconnect();
});
