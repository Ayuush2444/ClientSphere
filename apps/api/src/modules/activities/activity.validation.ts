import { z } from "zod";
import {
  ActivityType,
  ActivityStatus,
} from "../../../generated/prisma/client.js";

export const createActivitySchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().max(2000).optional(),
  type: z.nativeEnum(ActivityType),
  status: z.nativeEnum(ActivityStatus).default(ActivityStatus.PLANNED),
  dueDate: z.coerce.date().optional(),
  leadId: z.string().uuid().optional(),
  contactId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional(),
  opportunityId: z.string().uuid().optional(),
  assignedToId: z.string().uuid().optional(),
});

export const updateActivitySchema = createActivitySchema.partial();