import type { Request, Response } from "express";
import * as service from "./activity.service.js";
import {
  createActivitySchema,
  updateActivitySchema,
} from "./activity.validation.js";

const getId = (req: Request) => String(req.params.id);

export async function create(req: Request, res: Response) {
  const parsed = createActivitySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  }

  try {
    const activity = await service.createActivity({
      ...parsed.data,
      createdById: req.auth!.userId,
    });
    return res.status(201).json({ success: true, data: activity });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ success: false, message: "Could not create activity. Check related record IDs." });
  }
}

export async function list(req: Request, res: Response) {
  try {
    const activities = await service.listActivities(
      req.auth!.userId,
      req.auth!.roles
    );
    return res.json({ success: true, data: activities });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not fetch activities" });
  }
}

export async function get(req: Request, res: Response) {
  try {
    const activity = await service.getActivity(getId(req));
    if (!activity) return res.status(404).json({ success: false, message: "Activity not found" });

    const allowed =
      req.auth!.roles.includes("CRM_ADMIN") ||
      req.auth!.roles.includes("SALES_MANAGER") ||
      activity.createdById === req.auth!.userId ||
      activity.assignedToId === req.auth!.userId;

    if (!allowed) return res.status(403).json({ success: false, message: "Access denied" });
    return res.json({ success: true, data: activity });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not fetch activity" });
  }
}

export async function update(req: Request, res: Response) {
  const parsed = updateActivitySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  }

  try {
    const existing = await service.getActivity(getId(req));
    if (!existing) return res.status(404).json({ success: false, message: "Activity not found" });

    const allowed =
      req.auth!.roles.includes("CRM_ADMIN") ||
      req.auth!.roles.includes("SALES_MANAGER") ||
      existing.createdById === req.auth!.userId ||
      existing.assignedToId === req.auth!.userId;

    if (!allowed) return res.status(403).json({ success: false, message: "Access denied" });

    const activity = await service.updateActivity(getId(req), parsed.data);
    return res.json({ success: true, data: activity });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ success: false, message: "Could not update activity" });
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const existing = await service.getActivity(getId(req));
    if (!existing) return res.status(404).json({ success: false, message: "Activity not found" });

    const allowed =
      req.auth!.roles.includes("CRM_ADMIN") ||
      req.auth!.roles.includes("SALES_MANAGER") ||
      existing.createdById === req.auth!.userId;

    if (!allowed) return res.status(403).json({ success: false, message: "Access denied" });

    await service.deleteActivity(getId(req));
    return res.json({ success: true, message: "Activity deleted" });
  } catch (error) {
    console.error(error);
    return res.status(409).json({ success: false, message: "Could not delete activity" });
  }
}