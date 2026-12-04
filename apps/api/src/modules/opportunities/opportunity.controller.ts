import type { Request, Response } from "express";
import * as service from "./opportunity.service.js";
import {
  createOpportunitySchema,
  updateOpportunitySchema,
} from "./opportunity.validation.js";

const getId = (req: Request) => String(req.params.id);

export async function create(req: Request, res: Response) {
  const parsed = createOpportunitySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  }

  try {
    const opportunity = await service.createOpportunity({
      ...parsed.data,
      ownerId: req.auth!.userId,
    });
    return res.status(201).json({ success: true, data: opportunity });
  } catch (error) {
    console.error(error);
    return res.status(400).json({
      success: false,
      message: "Could not create opportunity. Check company, contact, pipeline, stage and team member IDs.",
    });
  }
}

export async function list(req: Request, res: Response) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const result = await service.listOpportunities(
      req.auth!.userId,
      req.auth!.roles,
      page,
      limit
    );
    return res.json({ success: true, data: result.items, pagination: result.pagination });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not fetch opportunities" });
  }
}

export async function get(req: Request, res: Response) {
  try {
    const opportunity = await service.getOpportunity(getId(req));
    if (!opportunity) return res.status(404).json({ success: false, message: "Opportunity not found" });

    const allowed =
      req.auth!.roles.includes("CRM_ADMIN") ||
      req.auth!.roles.includes("SALES_MANAGER") ||
      opportunity.ownerId === req.auth!.userId ||
      opportunity.teamMembers.some((member) => member.userId === req.auth!.userId);

    if (!allowed) return res.status(403).json({ success: false, message: "Access denied" });
    return res.json({ success: true, data: opportunity });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not fetch opportunity" });
  }
}

export async function update(req: Request, res: Response) {
  const parsed = updateOpportunitySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  }

  try {
    const existing = await service.getOpportunity(getId(req));
    if (!existing) return res.status(404).json({ success: false, message: "Opportunity not found" });

    const allowed =
      req.auth!.roles.includes("CRM_ADMIN") ||
      req.auth!.roles.includes("SALES_MANAGER") ||
      existing.ownerId === req.auth!.userId;

    if (!allowed) return res.status(403).json({ success: false, message: "Access denied" });

    const opportunity = await service.updateOpportunity(getId(req), parsed.data);
    return res.json({ success: true, data: opportunity });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ success: false, message: "Could not update opportunity" });
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const existing = await service.getOpportunity(getId(req));
    if (!existing) return res.status(404).json({ success: false, message: "Opportunity not found" });

    const allowed =
      req.auth!.roles.includes("CRM_ADMIN") ||
      req.auth!.roles.includes("SALES_MANAGER") ||
      existing.ownerId === req.auth!.userId;

    if (!allowed) return res.status(403).json({ success: false, message: "Access denied" });

    await service.deleteOpportunity(getId(req));
    return res.json({ success: true, message: "Opportunity deleted" });
  } catch (error) {
    console.error(error);
    return res.status(409).json({ success: false, message: "Could not delete opportunity" });
  }
}