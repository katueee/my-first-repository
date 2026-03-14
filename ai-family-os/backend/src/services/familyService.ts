import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { NotFoundError } from '../utils/errors';
import type { CreateMemberInput, UpdateMemberInput } from '@family-os/shared';

const prisma = new PrismaClient();

function generateInviteCode(): string {
  return uuidv4().substring(0, 8).toUpperCase();
}

export async function createFamily(name: string, userId: string) {
  const family = await prisma.family.create({
    data: {
      name,
      inviteCode: generateInviteCode(),
      members: {
        create: {
          userId,
          name: '', // 後からプロフィールで更新
          role: 'PARENT',
          color: '#4A90D9',
        },
      },
    },
    include: { members: true },
  });

  return family;
}

export async function getFamily(familyId: string) {
  const family = await prisma.family.findUnique({
    where: { id: familyId },
    include: { members: true },
  });

  if (!family) throw new NotFoundError('家族', familyId);
  return family;
}

export async function joinFamily(inviteCode: string, userId: string) {
  const family = await prisma.family.findUnique({
    where: { inviteCode },
    include: { members: true },
  });

  if (!family) throw new NotFoundError('招待コード');

  const existingMember = family.members.find((m) => m.userId === userId);
  if (existingMember) return family;

  const member = await prisma.familyMember.create({
    data: {
      familyId: family.id,
      userId,
      name: '',
      role: 'PARENT',
      color: '#E91E63',
    },
  });

  return { ...family, members: [...family.members, member] };
}

export async function addMember(familyId: string, data: CreateMemberInput) {
  return prisma.familyMember.create({
    data: {
      familyId,
      name: data.name,
      role: data.role,
      birthDate: data.birthDate ? new Date(data.birthDate) : null,
      schoolType: data.schoolType,
      schoolName: data.schoolName,
      grade: data.grade,
      color: data.color,
    },
  });
}

export async function updateMember(memberId: string, data: UpdateMemberInput) {
  return prisma.familyMember.update({
    where: { id: memberId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.birthDate !== undefined && { birthDate: new Date(data.birthDate) }),
      ...(data.schoolType !== undefined && { schoolType: data.schoolType }),
      ...(data.schoolName !== undefined && { schoolName: data.schoolName }),
      ...(data.grade !== undefined && { grade: data.grade }),
      ...(data.color !== undefined && { color: data.color }),
    },
  });
}

export async function deleteMember(memberId: string) {
  await prisma.familyMember.delete({ where: { id: memberId } });
}

export async function getMembers(familyId: string) {
  return prisma.familyMember.findMany({
    where: { familyId },
    orderBy: { createdAt: 'asc' },
  });
}

export async function getUserFamilies(userId: string) {
  const memberships = await prisma.familyMember.findMany({
    where: { userId },
    include: { family: { include: { members: true } } },
  });

  return memberships.map((m) => m.family);
}
