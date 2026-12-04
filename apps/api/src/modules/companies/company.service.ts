import prisma from "../../lib/prisma.js";
import type { Prisma } from "../../../generated/prisma/client.js";

export async function createCompany(
  data: Prisma.CompanyUncheckedCreateInput
) {
  return prisma.company.create({ data });
}

export async function listCompanies(
  page: number,
  limit: number,
  search?: string
) {
  const where: Prisma.CompanyWhereInput = search
    ? { name: { contains: search, mode: "insensitive" } }
    : {};

  const [items, total] = await prisma.$transaction([
    prisma.company.findMany({
      where,
      include: {
        contacts: { include: { contact: true } },
        _count: { select: { leads: true, opportunities: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.company.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getCompany(id: string) {
  return prisma.company.findUnique({
    where: { id },
    include: {
      contacts: { include: { contact: true } },
      leads: true,
      opportunities: true,
    },
  });
}

export async function updateCompany(
  id: string,
  data: Prisma.CompanyUpdateInput
) {
  return prisma.company.update({ where: { id }, data });
}

export async function deleteCompany(id: string) {
  return prisma.company.delete({ where: { id } });
}