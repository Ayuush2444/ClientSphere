import { z } from "zod";
import { OpportunityStatus } from "../../../generated/prisma/client.js";

export const createOpportunitySchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().max(2000).optional(),
  amount: z.number().nonnegative(),
  currency: z.string().length(3).default("INR"),
  status: z.nativeEnum(OpportunityStatus).default(OpportunityStatus.OPEN),
  expectedCloseDate: z.coerce.date().optional(),
  companyId: z.string().uuid().optional(),
  contactId: z.string().uuid().optional(),
  pipelineId: z.string().uuid(),
  stageId: z.string().uuid(),
  teamMemberIds: z.array(z.string().uuid()).default([]),
});

export const updateOpportunitySchema = createOpportunitySchema.partial();