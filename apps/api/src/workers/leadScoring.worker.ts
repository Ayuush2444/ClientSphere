import "dotenv/config";
import { Worker } from "bullmq";
import { Redis } from "ioredis";
import prisma from "../lib/prisma.js";

const connection = new Redis(
  process.env.REDIS_URL || "redis://127.0.0.1:6379",
  { maxRetriesPerRequest: null }
);

const worker = new Worker(
  "lead-scoring",
  async (job) => {
    const lead = await prisma.lead.findUnique({
      where: { id: job.data.leadId },
    });

    if (!lead) {
      throw new Error("Lead not found");
    }

    const response = await fetch(
      `${process.env.INTELLIGENCE_URL || "http://127.0.0.1:8000"}/score-lead`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: lead.firstName,
          lastName: lead.lastName,
          email: lead.email,
          phone: lead.phone,
          source: lead.source,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Intelligence service failed: ${response.status}`);
    }

    const result = await response.json() as { score: number };

    await prisma.lead.update({
      where: { id: lead.id },
      data: { score: result.score },
    });

    return result;
  },
  { connection, concurrency: 5 }
);

worker.on("completed", (job) => {
  console.log(`Lead scoring completed: ${job.id}`);
});

worker.on("failed", (job, error) => {
  console.error(`Lead scoring failed: ${job?.id}`, error.message);
});

console.log("ClientSphere lead scoring worker started");

async function shutdown() {
  await worker.close();
  await connection.quit();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
