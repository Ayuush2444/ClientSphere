import prisma from "../../lib/prisma.js";
import type { Prisma } from "../../../generated/prisma/client.js";

export async function createActivity(data: Prisma.ActivityUncheckedCreateInput) {
  return prisma.activity.create({
    data,
    include: {
      assignedTo: true,
      lead: true,
      contact: true,
      company: true,
      opportunity: true,
    },
  });
}

export async function listActivities(userId: string, roles: string[]) {
  const where: Prisma.ActivityWhereInput = {};

  if (!roles.includes("CRM_ADMIN") && !roles.includes("SALES_MANAGER")) {
    where.OR = [
      { assignedToId: userId },
      { createdById: userId },
    ];
  }

  return prisma.activity.findMany({
    where,
    include: {
      assignedTo: true,
      lead: true,
      contact: true,
      company: true,
      opportunity: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getActivity(id: string) {
  return prisma.activity.findUnique({ where: { id } });
}

export async function updateActivity(
  id: string,
  data: Prisma.ActivityUncheckedUpdateInput
) {
  return prisma.activity.update({ where: { id }, data });
}

export async function deleteActivity(id: string) {
  return prisma.activity.delete({ where: { id } });
}