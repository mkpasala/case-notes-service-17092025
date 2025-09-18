import { Request } from 'express';
import { prisma } from '../prismaClient';

export async function canAccessParticipant(req: Request, participantId: string) {
  const user = req.user!;
  if (!user) return false;
  if (user.roles.includes('admin')) return true;

  const participant = await prisma.participant.findUnique({ where: { id: participantId } });
  if (!participant || participant.tenantId !== user.tenantId) return false;

  if (user.roles.includes('case_worker')) {
    return participant.assignedStaffId === user.sub;
  }
  if (user.roles.includes('viewer')) {
    return true;
  }
  return false;
}
