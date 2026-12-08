import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import appointmentRoutes from "./routes/appointment.routes.js";
import authRoutes from "./routes/auth.routes.js";
import campRoutes from "./routes/camp.routes.js";
import donorRoutes from "./routes/donor.routes.js";
import portalRoutes from "./routes/portal.routes.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
      },
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  if (env.nodeEnv !== "test") {
    app.use(morgan("dev"));
  }

  app.get("/", (_req, res) => {
    res.json({
      success: true,
      service: "HemaCord Back-End API",
      health: "/api/health",
      camps: "/api/camps",
    });
  });

  app.get("/api/health", (_req, res) => {
    res.json({ success: true, status: "ok", service: "hemacord-api" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/donors", donorRoutes);
  app.use("/api/camps", campRoutes);
  app.use("/api/appointments", appointmentRoutes);
  app.use("/api", portalRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
