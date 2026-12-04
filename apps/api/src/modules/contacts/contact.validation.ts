import { z } from "zod";

export const createContactSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().toLowerCase().optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional(),
  jobTitle: z.string().trim().max(100).optional(),
  companyIds: z.array(z.string().uuid()).default([]),
});

export const updateContactSchema = createContactSchema.partial();