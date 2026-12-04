
import { z } from "zod";
import { LeadSource, LeadStatus } from "../../../generated/prisma/client.js";

export const createLeadSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().toLowerCase().optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional(),
  source: z.nativeEnum(LeadSource).default(LeadSource.OTHER),
  status: z.nativeEnum(LeadStatus).default(LeadStatus.NEW),
  companyId: z.string().uuid().optional(),
  assignedToId: z.string().uuid().optional(),
  score: z.number().int().min(0).max(100).default(0),
});

export const updateLeadSchema = createLeadSchema.partial();
