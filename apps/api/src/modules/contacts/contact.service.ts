import prisma from "../../lib/prisma.js";
import type { Prisma } from "../../../generated/prisma/client.js";

export async function createContact(data: {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  jobTitle?: string;
  companyIds: string[];
  createdById: string;
}) {
  const { companyIds, ...contactData } = data;

  return prisma.$transaction(async (tx) => {
    const contact = await tx.contact.create({
      data: {
        ...contactData,
        email: contactData.email || null,
      },
    });

    if (companyIds.length) {
      await tx.contactCompany.createMany({
        data: [...new Set(companyIds)].map((companyId) => ({
          contactId: contact.id,
          companyId,
        })),
      });
    }

    return tx.contact.findUnique({
      where: { id: contact.id },
      include: { companies: { include: { company: true } } },
    });
  });
}

export async function listContacts(page: number, limit: number, search?: string) {
  const where: Prisma.ContactWhereInput = search
    ? {
        OR: [
          { firstName: { contains: search, mode: "insensitive" } },
          { lastName: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
        ],
      }
    : {};

  const [items, total] = await prisma.$transaction([
    prisma.contact.findMany({
      where,
      include: { companies: { include: { company: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.contact.count({ where }),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getContact(id: string) {
  return prisma.contact.findUnique({
    where: { id },
    include: { companies: { include: { company: true } }, opportunities: true },
  });
}

export async function updateContact(
  id: string,
  data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    jobTitle?: string;
    companyIds?: string[];
  }
) {
  const { companyIds, ...fields } = data;

  return prisma.$transaction(async (tx) => {
    await tx.contact.update({
      where: { id },
      data: {
        ...fields,
        ...(fields.email !== undefined ? { email: fields.email || null } : {}),
      },
    });

    if (companyIds !== undefined) {
      await tx.contactCompany.deleteMany({ where: { contactId: id } });

      if (companyIds.length) {
        await tx.contactCompany.createMany({
          data: [...new Set(companyIds)].map((companyId) => ({
            contactId: id,
            companyId,
          })),
        });
      }
    }

    return tx.contact.findUnique({
      where: { id },
      include: { companies: { include: { company: true } } },
    });
  });
}

export async function deleteContact(id: string) {
  return prisma.contact.delete({ where: { id } });
}