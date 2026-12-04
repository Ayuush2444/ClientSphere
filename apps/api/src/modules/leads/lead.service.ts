
import prisma from "../../lib/prisma.js";
import type { Prisma } from "../../../generated/prisma/client.js";

export async function createLead(data: Prisma.LeadUncheckedCreateInput) {
  return prisma.lead.create({ data });
}

export async function listLeads(
  userId: string,
  roles: string[],
  page = 1,
  limit = 20,
  search?: string,
  status?: string
) {
  const where: Prisma.LeadWhereInput = {};

  if (!roles.includes("CRM_ADMIN") && !roles.includes("SALES_MANAGER")) {
    where.OR = [
      { assignedToId: userId },
      { createdById: userId },
    ];
  }

  if (search) {
    where.AND = [{
      OR: [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ],
    }];
  }

  if (status) {
    where.status = status as Prisma.EnumLeadStatusFilter["equals"];
  }

  const [items, total] = await prisma.$transaction([
    prisma.lead.findMany({
      where,
      include: { company: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.lead.count({ where }),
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

export async function getLeadById(id: string) {
  return prisma.lead.findUnique({
    where: { id },
    include: { company: true, activities: true },
  });
}

export async function updateLead(
  id: string,
  data: Prisma.LeadUncheckedUpdateInput
) {
  return prisma.lead.update({ where: { id }, data });
}

export async function deleteLead(id: string) {
  return prisma.lead.delete({ where: { id } });
}
