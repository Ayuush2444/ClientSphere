import type { Request, Response } from "express";
import * as service from "./contact.service.js";
import {
  createContactSchema,
  updateContactSchema,
} from "./contact.validation.js";

const id = (req: Request) => String(req.params.id);

export async function create(req: Request, res: Response) {
  const parsed = createContactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  }

  try {
    const contact = await service.createContact({
      ...parsed.data,
      email: parsed.data.email || undefined,
      createdById: req.auth!.userId,
    });
    return res.status(201).json({ success: true, data: contact });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ success: false, message: "Could not create contact. Check company IDs." });
  }
}

export async function list(req: Request, res: Response) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const result = await service.listContacts(page, limit, search);
    return res.json({ success: true, data: result.items, pagination: result });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not fetch contacts" });
  }
}

export async function get(req: Request, res: Response) {
  try {
    const contact = await service.getContact(id(req));
    if (!contact) return res.status(404).json({ success: false, message: "Contact not found" });
    return res.json({ success: true, data: contact });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Could not fetch contact" });
  }
}

export async function update(req: Request, res: Response) {
  const parsed = updateContactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.flatten() });
  }

  try {
    const contact = await service.updateContact(id(req), {
      ...parsed.data,
      ...(parsed.data.email !== undefined ? { email: parsed.data.email || "" } : {}),
    });
    return res.json({ success: true, data: contact });
  } catch (error) {
    console.error(error);
    return res.status(404).json({ success: false, message: "Contact not found or invalid company ID" });
  }
}

export async function remove(req: Request, res: Response) {
  try {
    await service.deleteContact(id(req));
    return res.json({ success: true, message: "Contact deleted" });
  } catch {
    return res.status(404).json({ success: false, message: "Contact not found" });
  }
}