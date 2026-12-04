import { z } from "zod";

export const createPipelineSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().max(500).optional(),
  stages: z.array(z.object({
  name: z.string().trim().min(1).max(100),
  order: z.number().int().min(0),
  probability: z.number().int().min(0).max(100).default(0),
})).min(1),
});

export const updatePipelineSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().max(500).optional(),
});