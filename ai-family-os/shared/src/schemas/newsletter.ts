import { z } from 'zod';

export const confirmExtractionSchema = z.object({
  isConfirmed: z.boolean(),
  modifications: z.record(z.unknown()).optional(),
  registerToCalendar: z.boolean().default(false),
});

export type ConfirmExtractionInput = z.infer<typeof confirmExtractionSchema>;
