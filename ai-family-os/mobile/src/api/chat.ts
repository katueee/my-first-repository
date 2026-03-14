import { apiClient } from './client';
import type { ChatSession, ChatMessage, ChatResponse } from '@family-os/shared';

export const chatApi = {
  getSessions: async (familyId: string): Promise<ChatSession[]> => {
    const { data } = await apiClient.get(`/families/${familyId}/chat/sessions`);
    return data;
  },

  createSession: async (familyId: string): Promise<ChatSession> => {
    const { data } = await apiClient.post(`/families/${familyId}/chat/sessions`);
    return data;
  },

  getMessages: async (familyId: string, sessionId: string): Promise<ChatMessage[]> => {
    const { data } = await apiClient.get(`/families/${familyId}/chat/sessions/${sessionId}/messages`);
    return data;
  },

  sendMessage: async (familyId: string, sessionId: string, content: string): Promise<ChatResponse> => {
    const { data } = await apiClient.post(
      `/families/${familyId}/chat/sessions/${sessionId}/messages`,
      { content },
    );
    return data;
  },
};
