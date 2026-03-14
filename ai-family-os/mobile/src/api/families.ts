import { apiClient } from './client';
import type { FamilyWithMembers, FamilyMember, CreateMemberInput } from '@family-os/shared';

export const familyApi = {
  getUserFamilies: async (): Promise<FamilyWithMembers[]> => {
    const { data } = await apiClient.get('/families');
    return data;
  },

  createFamily: async (name: string): Promise<FamilyWithMembers> => {
    const { data } = await apiClient.post('/families', { name });
    return data;
  },

  joinFamily: async (inviteCode: string): Promise<FamilyWithMembers> => {
    const { data } = await apiClient.post('/families/join', { inviteCode });
    return data;
  },

  getFamily: async (familyId: string): Promise<FamilyWithMembers> => {
    const { data } = await apiClient.get(`/families/${familyId}`);
    return data;
  },

  getMembers: async (familyId: string): Promise<FamilyMember[]> => {
    const { data } = await apiClient.get(`/families/${familyId}/members`);
    return data;
  },

  addMember: async (familyId: string, member: CreateMemberInput): Promise<FamilyMember> => {
    const { data } = await apiClient.post(`/families/${familyId}/members`, member);
    return data;
  },
};
