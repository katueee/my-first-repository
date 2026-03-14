import { apiClient } from './client';
import type { CalendarEvent, CreateEventInput, UpdateEventInput } from '@family-os/shared';

export const eventApi = {
  getEvents: async (
    familyId: string,
    startDate: string,
    endDate: string,
  ): Promise<CalendarEvent[]> => {
    const { data } = await apiClient.get(`/families/${familyId}/events`, {
      params: { startDate, endDate },
    });
    return data;
  },

  createEvent: async (familyId: string, event: CreateEventInput): Promise<CalendarEvent> => {
    const { data } = await apiClient.post(`/families/${familyId}/events`, event);
    return data;
  },

  updateEvent: async (
    familyId: string,
    eventId: string,
    event: UpdateEventInput,
  ): Promise<CalendarEvent> => {
    const { data } = await apiClient.put(`/families/${familyId}/events/${eventId}`, event);
    return data;
  },

  deleteEvent: async (familyId: string, eventId: string): Promise<void> => {
    await apiClient.delete(`/families/${familyId}/events/${eventId}`);
  },
};
