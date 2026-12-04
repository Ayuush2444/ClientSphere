import cookieParser from "cookie-parser";
import authRoutes from "./modules/auth/auth.routes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import prisma from "./lib/prisma.js";
import leadRoutes from "./modules/leads/lead.routes.js";
import contactRoutes from "./modules/contacts/contact.routes.js";
import companyRoutes from "./modules/companies/company.routes.js";
import opportunityRoutes from "./modules/opportunities/opportunity.routes.js";
import pipelineRoutes from "./modules/pipelines/pipeline.routes.js";
import activityRoutes from "./modules/activities/activity.routes.js";
import automationRoutes from "./modules/automation/automation.routes.js";
import importsRoutes from "./modules/imports/imports.routes.js";
import swaggerUi from "swagger-ui-express";
import openApiSpec from "./docs/openapi.js";
import { authRateLimiter, apiRateLimiter } from "./middleware/rateLimit.js";

const app = express();
app.use("/api/v1/auth", authRateLimiter);
app.use("/api/v1", apiRateLimiter);
app.use("/api/v1/imports", importsRoutes);
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.use(helmet());
app.use("/api/v1/automation", automationRoutes);
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

// Routes MUST come after express.json()
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/leads", leadRoutes);
app.use("/api/v1/contacts", contactRoutes);
app.use("/api/v1/companies", companyRoutes);
app.use("/api/v1/opportunities", opportunityRoutes);
app.use("/api/v1/pipelines", pipelineRoutes);
app.use("/api/v1/activities", activityRoutes);
app.use(cors({
  origin: process.env.WEB_ORIGIN || "http://localhost:3000",
  credentials: true,
}));

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "ClientSphere API is running",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/v1/health/ready", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      api: "ready",
      database: "connected",
    });
  } catch (error) {
    console.error("Database readiness check failed:", error);

    res.status(503).json({
      success: false,
      api: "running",
      database: "unavailable",
    });
  }
});

export default app;
