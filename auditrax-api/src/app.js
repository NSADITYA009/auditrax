import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { env } from "./config/env.js";
import healthRouter from "./routes/health.js";
import authRouter from "./routes/auth.js";
import isoRequirementsRouter from "./routes/isoRequirements.js";
import dataSourcesRouter from "./routes/dataSources.js";
import documentsRouter from "./routes/documents.js";
import assessmentsRouter from "./routes/assessments.js";
import evaluationsRouter from "./routes/evaluations.js";
import dashboardRouter from "./routes/dashboard.js";
import reportsRouter from "./routes/reports.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(morgan("dev"));

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    })
  );

  app.use(express.json({ limit: "1mb" }));

  app.get("/", (req, res) => {
    res.json({
      message: "Auditrax API running",
      status: "ok",
      service: "auditrax-api",
    });
  });

  app.use("/health", healthRouter);
  app.use("/auth", authRouter);
  app.use("/iso-requirements", isoRequirementsRouter);
  app.use("/data-sources", dataSourcesRouter);
  app.use("/documents", documentsRouter);
  app.use("/assessments", assessmentsRouter);
  app.use("/evaluations", evaluationsRouter);
  app.use("/dashboard", dashboardRouter);
  app.use("/reports", reportsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
