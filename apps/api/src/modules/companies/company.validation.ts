import { z } from "zod";

export const createCompanySchema = z.object({
  name: z.string().trim().min(2).max(150),
  website: z.string().trim().max(255).optional(),
  industry: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(500).optional(),
});

export const updateCompanySchema = createCompanySchema.partial();