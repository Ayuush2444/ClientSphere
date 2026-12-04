import type { Request, Response } from "express";
import * as service from "./company.service.js";
import {
  createCompanySchema,
  updateCompanySchema,
} from "./company.validation.js";

const id = (req: Request) => String(req.params.id);

export async function create(req: Request, res: Response) {
  const parsed = createCompanySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  }

  try {
    const company = await service.createCompany({
      ...parsed.data,
      createdById: req.auth!.userId,
    });
    return res.status(201).json({ success: true, data: company });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not create company" });
  }
}

export async function list(req: Request, res: Response) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const result = await service.listCompanies(page, limit, search);

    return res.json({
      success: true,
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not fetch companies" });
  }
}

export async function get(req: Request, res: Response) {
  try {
    const company = await service.getCompany(id(req));
    if (!company) return res.status(404).json({ success: false, message: "Company not found" });
    return res.json({ success: true, data: company });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not fetch company" });
  }
}

export async function update(req: Request, res: Response) {
  const parsed = updateCompanySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  }

  try {
    const company = await service.updateCompany(id(req), parsed.data);
    return res.json({ success: true, data: company });
  } catch (error) {
    console.error(error);
    return res.status(404).json({ success: false, message: "Company not found" });
  }
}

export async function remove(req: Request, res: Response) {
  try {
    await service.deleteCompany(id(req));
    return res.json({ success: true, message: "Company deleted" });
  } catch (error) {
    console.error(error);
    return res.status(409).json({
      success: false,
      message: "Company not found or still linked to CRM records",
    });
  }
}