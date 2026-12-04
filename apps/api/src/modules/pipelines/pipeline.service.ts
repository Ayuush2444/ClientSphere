import prisma from "../../lib/prisma.js";

export async function createPipeline(data: {
  name: string;
  description?: string;
  stages: { name: string; order: number; probability: number }[];
}) {
  const { stages, ...pipeline } = data;

  return prisma.pipeline.create({
    data: {
      ...pipeline,
      stages: {
        create: stages.map((stage) => ({
          ...stage,
          isClosed: false,
        })),
      },
    },
    include: { stages: { orderBy: { order: "asc" } } },
  });
}

export async function listPipelines() {
  return prisma.pipeline.findMany({
    include: {
      stages: { orderBy: { order: "asc" } },
      _count: { select: { opportunities: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getPipeline(id: string) {
  return prisma.pipeline.findUnique({
    where: { id },
    include: {
      stages: { orderBy: { order: "asc" } },
      opportunities: true,
    },
  });
}

export async function updatePipeline(
  id: string,
  data: { name?: string; description?: string }
) {
  return prisma.pipeline.update({ where: { id }, data });
}

export async function deletePipeline(id: string) {
  return prisma.pipeline.delete({ where: { id } });
}