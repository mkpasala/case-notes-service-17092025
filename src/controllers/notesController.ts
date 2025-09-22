import { Request, Response } from 'express';
import { prisma } from '../prismaClient';
import { paginate } from '../utils/pagination';
import { canAccessParticipant } from '../middleware/authorize';

function redactPII(participant: any) {
  return {
    id: participant.id,
    firstName: participant.firstName,
    lastName: participant.lastName,
    ssn: null,
    assignedStaffId: participant.assignedStaffId
  };
}

export const createNote = async (req: Request, res: Response) => {
  const user = req.user!;
  const { participantId, summary, detail } = req.body;
  if (!participantId || !summary || !detail) return res.status(400).json({ message: 'participantId, summary, detail required' });

  const allowed = await canAccessParticipant(req, participantId);
  if (!allowed) return res.status(403).json({ message: 'Not authorized' });

  const note = await prisma.caseNote.create({
    data: { participantId, tenantId: user.tenantId, createdBy: user.sub, summary, detail },
    include: { participant: true }
  });
  return res.status(201).json(note);
};

export const listNotes = async (req: Request, res: Response) => {
  const user = req.user!;
  const { page = '1', limit = '10', participantId } = req.query as any;

  const where: any = { tenantId: user.tenantId };
  if (participantId) {
    const allowed = await canAccessParticipant(req, participantId);
    if (!allowed) return res.status(403).json({ message: 'Not authorized' });
    where.participantId = participantId;
  }

  const notes = await prisma.caseNote.findMany({ where, orderBy: { createdAt: 'desc' }, include: { participant: true } });
  const processed = notes.map((n: any) => {
    if (user.roles.includes('viewer')) {
      return { id: n.id, participantId: n.participantId, summary: n.summary, createdAt: n.createdAt, createdBy: n.createdBy, participant: redactPII(n.participant) };
    }
    return n;
  });
  const p = paginate(processed, Number(page), Number(limit));
  return res.json(p);
};

export const getNote = async (req: Request, res: Response) => {
  const user = req.user!;
  const { id } = req.params;
  const note = await prisma.caseNote.findUnique({ where: { id }, include: { participant: true } });
  if (!note || note.tenantId !== user.tenantId) return res.status(403).json({ message: 'Not authorized' });

  const allowed = await canAccessParticipant(req, note.participantId);
  if (!allowed) return res.status(403).json({ message: 'Not authorized' });

  if (user.roles.includes('viewer')) {
    return res.json({ id: note.id, participantId: note.participantId, summary: note.summary, createdAt: note.createdAt, createdBy: note.createdBy, participant: redactPII(note.participant) });
  }
  return res.json(note);
};

export const updateNote = async (req: Request, res: Response) => {
  const user = req.user!;
  const { id } = req.params;
  const { summary, detail } = req.body;
  const note = await prisma.caseNote.findUnique({ where: { id } });
  if (!note || note.tenantId !== user.tenantId) return res.status(403).json({ message: 'Not authorized' });
  if (user.roles.includes('viewer')) return res.status(403).json({ message: 'Viewer cannot update' });
  const allowed = await canAccessParticipant(req, note.participantId);
  if (!allowed) return res.status(403).json({ message: 'Not authorized' });

  const updated = await prisma.caseNote.update({ where: { id }, data: { summary: summary ?? note.summary, detail: detail ?? note.detail } });
  return res.json(updated);
};

export const deleteNote = async (req: Request, res: Response) => {
  const user = req.user!;
  const { id } = req.params;
  const note = await prisma.caseNote.findUnique({ where: { id } });
  if (!note || note.tenantId !== user.tenantId) return res.status(403).json({ message: 'Not authorized' });
  if (user.roles.includes('viewer')) return res.status(403).json({ message: 'Viewer cannot delete' });
  const allowed = await canAccessParticipant(req, note.participantId);
  if (!allowed) return res.status(403).json({ message: 'Not authorized' });

  await prisma.caseNote.delete({ where: { id } });
  return res.status(204).send();
};
