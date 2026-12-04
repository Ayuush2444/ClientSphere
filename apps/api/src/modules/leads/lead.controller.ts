
import type { Request, Response } from "express";
import {
  createLead,
  listLeads,
  getLeadById,
  updateLead,
  deleteLead,
} from "./lead.service.js";
import { createLeadSchema, updateLeadSchema } from "./lead.validation.js";
function getParamId(req: Request): string {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
}
export async function createLeadHandler(req: Request, res: Response) {
  try {
    const parsed = createLeadSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        errors: parsed.error.flatten(),
      });
    }

    const lead = await createLead({
      ...parsed.data,
      email: parsed.data.email || null,
      createdById: req.auth!.userId,
    });

    return res.status(201).json({ success: true, data: lead });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not create lead" });
  }
}

export async function listLeadsHandler(req: Request, res: Response) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const status = typeof req.query.status === "string" ? req.query.status : undefined;

    const result = await listLeads(
      req.auth!.userId,
      req.auth!.roles,
      page,
      limit,
      search,
      status
    );

    return res.json({ success: true, data: result.items, pagination: result.pagination });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not fetch leads" });
  }
}

export async function getLeadHandler(req: Request, res: Response) {
  try {
    const lead = await getLeadById(getParamId(req));

    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    if (
      !req.auth!.roles.includes("CRM_ADMIN") &&
      !req.auth!.roles.includes("SALES_MANAGER") &&
      lead.assignedToId !== req.auth!.userId &&
      lead.createdById !== req.auth!.userId
    ) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    return res.json({ success: true, data: lead });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not fetch lead" });
  }
}

export async function updateLeadHandler(req: Request, res: Response) {
  try {
    const parsed = updateLeadSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        errors: parsed.error.flatten(),
      });
    }

    const existing = await getLeadById(getParamId(req));

    if (!existing) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    if (
      !req.auth!.roles.includes("CRM_ADMIN") &&
      !req.auth!.roles.includes("SALES_MANAGER") &&
      existing.assignedToId !== req.auth!.userId &&
      existing.createdById !== req.auth!.userId
    ) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const lead = await updateLead(getParamId(req), parsed.data);
    return res.json({ success: true, data: lead });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not update lead" });
  }
}

export async function deleteLeadHandler(req: Request, res: Response) {
  try {
    const existing = await getLeadById(getParamId(req));

    if (!existing) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    const canDelete =
      req.auth!.roles.includes("CRM_ADMIN") ||
      req.auth!.roles.includes("SALES_MANAGER") ||
      existing.createdById === req.auth!.userId;

    if (!canDelete) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    await deleteLead(getParamId(req));
    return res.json({ success: true, message: "Lead deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not delete lead" });
  }
}
