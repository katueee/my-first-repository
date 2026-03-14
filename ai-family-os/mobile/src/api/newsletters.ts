import { apiClient } from './client';
import type { NewsletterWithExtractions } from '@family-os/shared';

export const newsletterApi = {
  getNewsletters: async (familyId: string): Promise<NewsletterWithExtractions[]> => {
    const { data } = await apiClient.get(`/families/${familyId}/newsletters`);
    return data;
  },

  getNewsletter: async (familyId: string, id: string): Promise<NewsletterWithExtractions> => {
    const { data } = await apiClient.get(`/families/${familyId}/newsletters/${id}`);
    return data;
  },

  upload: async (
    familyId: string,
    imageUri: string,
    title?: string,
    relatedMemberId?: string,
  ): Promise<NewsletterWithExtractions> => {
    const formData = new FormData();
    formData.append('image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'newsletter.jpg',
    } as unknown as Blob);
    if (title) formData.append('title', title);
    if (relatedMemberId) formData.append('relatedMemberId', relatedMemberId);

    const { data } = await apiClient.post(`/families/${familyId}/newsletters`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  analyze: async (familyId: string, id: string): Promise<NewsletterWithExtractions> => {
    const { data } = await apiClient.post(`/families/${familyId}/newsletters/${id}/analyze`);
    return data;
  },

  confirmExtraction: async (
    familyId: string,
    newsletterId: string,
    extractionId: string,
    body: { isConfirmed: boolean; registerToCalendar?: boolean },
  ) => {
    const { data } = await apiClient.put(
      `/families/${familyId}/newsletters/${newsletterId}/extractions/${extractionId}/confirm`,
      body,
    );
    return data;
  },
};
