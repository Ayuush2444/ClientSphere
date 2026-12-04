import prisma from "../../lib/prisma.js";
import { Prisma } from "../../../generated/prisma/client.js";
export async function createOpportunity(
  data: {
    name: string;
    description?: string;
    amount: number;
    currency: string;
    status: Prisma.OpportunityCreateInput["status"];
    expectedCloseDate?: Date;
    companyId?: string;
    contactId?: string;
    pipelineId: string;
    stageId: string;
    teamMemberIds: string[];
    ownerId: string;
  }
) {
  const { teamMemberIds, ownerId, ...fields } = data;

  return prisma.opportunity.create({
    data: {
      ...fields,
      amount: new Prisma.Decimal(data.amount),
      ownerId,
      teamMembers: {
        create: [...new Set(teamMemberIds)]
          .filter((id) => id !== ownerId)
          .map((userId) => ({ userId })),
      },
    },
    include: {
      company: true,
      contact: true,
      pipeline: true,
      stage: true,
      teamMembers: { include: { user: true } },
    },
  });
}

export async function listOpportunities(
  userId: string,
  roles: string[],
  page: number,
  limit: number
) {
  const where: Prisma.OpportunityWhereInput = {};

  if (!roles.includes("CRM_ADMIN") && !roles.includes("SALES_MANAGER")) {
    where.OR = [
      { ownerId: userId },
      { teamMembers: { some: { userId } } },
    ];
  }

  const [items, total] = await prisma.$transaction([
    prisma.opportunity.findMany({
      where,
      include: {
        company: true,
        contact: true,
        pipeline: true,
        stage: true,
        teamMembers: { include: { user: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.opportunity.count({ where }),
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

export async function getOpportunity(id: string) {
  return prisma.opportunity.findUnique({
    where: { id },
    include: {
      company: true,
      contact: true,
      pipeline: true,
      stage: true,
      teamMembers: { include: { user: true } },
      activities: true,
    },
  });
}

export async function updateOpportunity(
  id: string,
  data: {
    name?: string;
    description?: string;
    amount?: number;
    currency?: string;
    status?: Prisma.OpportunityUpdateInput["status"];
    expectedCloseDate?: Date;
    companyId?: string;
    contactId?: string;
    pipelineId?: string;
    stageId?: string;
    teamMemberIds?: string[];
  }
) {
  const { teamMemberIds, ...fields } = data;

  return prisma.$transaction(async (tx) => {
    await tx.opportunity.update({
      where: { id },
      data: {
        ...fields,
        ...(fields.amount !== undefined
          ? { amount: new Prisma.Decimal(fields.amount) }
          : {}),
      },
    });

    if (teamMemberIds !== undefined) {
      await tx.opportunityTeamMember.deleteMany({
        where: { opportunityId: id },
      });

      if (teamMemberIds.length) {
        await tx.opportunityTeamMember.createMany({
          data: [...new Set(teamMemberIds)].map((userId) => ({
            opportunityId: id,
            userId,
          })),
        });
      }
    }

    return tx.opportunity.findUnique({
      where: { id },
      include: {
        teamMembers: { include: { user: true } },
        company: true,
        contact: true,
        pipeline: true,
        stage: true,
      },
    });
  });
}

export async function deleteOpportunity(id: string) {
  return prisma.opportunity.delete({ where: { id } });
}