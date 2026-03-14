import type { MemberRole, SchoolType } from '../constants/enums';

export interface Family {
  id: string;
  name: string;
  inviteCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyMember {
  id: string;
  familyId: string;
  userId: string | null;
  name: string;
  role: MemberRole;
  birthDate: string | null;
  schoolType: SchoolType | null;
  schoolName: string | null;
  grade: string | null;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFamilyRequest {
  name: string;
}

export interface JoinFamilyRequest {
  inviteCode: string;
}

export interface CreateMemberRequest {
  name: string;
  role: MemberRole;
  birthDate?: string;
  schoolType?: SchoolType;
  schoolName?: string;
  grade?: string;
  color: string;
}

export interface UpdateMemberRequest {
  name?: string;
  birthDate?: string;
  schoolType?: SchoolType;
  schoolName?: string;
  grade?: string;
  color?: string;
}

export interface FamilyWithMembers extends Family {
  members: FamilyMember[];
}
