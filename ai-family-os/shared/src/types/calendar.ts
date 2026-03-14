import type { EventCategory } from '../constants/enums';

export interface CalendarEvent {
  id: string;
  familyId: string;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string | null;
  isAllDay: boolean;
  category: EventCategory;
  relatedMemberId: string | null;
  sourceNewsletterId: string | null;
  items: string[] | null;
  recurrence: RecurrenceRule | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecurrenceRule {
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  interval: number;
  endDate?: string;
  daysOfWeek?: number[];
}

export interface CreateEventRequest {
  title: string;
  description?: string;
  startDate: string;
  endDate?: string;
  isAllDay?: boolean;
  category: EventCategory;
  relatedMemberId?: string;
  items?: string[];
}

export interface UpdateEventRequest {
  title?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  isAllDay?: boolean;
  category?: EventCategory;
  relatedMemberId?: string;
  items?: string[];
}

export interface EventQuery {
  startDate: string;
  endDate: string;
  memberId?: string;
  category?: EventCategory;
}
