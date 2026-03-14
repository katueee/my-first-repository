import type { NewsletterStatus, ExtractionType } from '../constants/enums';

export interface Newsletter {
  id: string;
  familyId: string;
  title: string | null;
  imageUrl: string;
  thumbnailUrl: string | null;
  relatedMemberId: string | null;
  status: NewsletterStatus;
  rawText: string | null;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterExtraction {
  id: string;
  newsletterId: string;
  type: ExtractionType;
  content: ExtractionContent;
  confidence: number;
  isConfirmed: boolean;
  calendarEventId: string | null;
  createdAt: string;
}

export type ExtractionContent =
  | EventExtractionContent
  | DeadlineExtractionContent
  | ItemExtractionContent
  | FeeExtractionContent;

export interface EventExtractionContent {
  title: string;
  date: string;
  endDate?: string;
  description?: string;
}

export interface DeadlineExtractionContent {
  title: string;
  dueDate: string;
  description?: string;
}

export interface ItemExtractionContent {
  items: string[];
  eventTitle?: string;
  date?: string;
}

export interface FeeExtractionContent {
  title: string;
  amount: number;
  dueDate?: string;
  description?: string;
}

export interface NewsletterWithExtractions extends Newsletter {
  extractions: NewsletterExtraction[];
}

export interface ConfirmExtractionRequest {
  isConfirmed: boolean;
  modifications?: Record<string, unknown>;
  registerToCalendar?: boolean;
}
