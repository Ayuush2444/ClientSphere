import type { Request, Response } from "express";
import * as service from "./pipeline.service.js";
import {
  createPipelineSchema,
  updatePipelineSchema,
} from "./pipeline.validation.js";

const getId = (req: Request) => String(req.params.id);

export async function create(req: Request, res: Response) {
  const parsed = createPipelineSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  }

  try {
    const pipeline = await service.createPipeline(parsed.data);
    return res.status(201).json({ success: true, data: pipeline });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ success: false, message: "Could not create pipeline" });
  }
}

export async function list(_req: Request, res: Response) {
  const pipelines = await service.listPipelines();
  return res.json({ success: true, data: pipelines });
}

export async function get(req: Request, res: Response) {
  const pipeline = await service.getPipeline(getId(req));
  if (!pipeline) return res.status(404).json({ success: false, message: "Pipeline not found" });
  return res.json({ success: true, data: pipeline });
}

export async function update(req: Request, res: Response) {
  const parsed = updatePipelineSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  }

  try {
    const pipeline = await service.updatePipeline(getId(req), parsed.data);
    return res.json({ success: true, data: pipeline });
  } catch {
    return res.status(404).json({ success: false, message: "Pipeline not found" });
  }
}

export async function remove(req: Request, res: Response) {
  try {
    await service.deletePipeline(getId(req));
    return res.json({ success: true, message: "Pipeline deleted" });
  } catch {
    return res.status(409).json({ success: false, message: "Pipeline is missing or still in use" });
  }
}