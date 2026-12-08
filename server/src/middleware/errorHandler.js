import { Prisma } from "@prisma/client";
import { env } from "../config/env.js";

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: `Route ${req.method} ${req.originalUrl} not found.`,
    },
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid query or field value provided.",
      },
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json({
        success: false,
        error: {
          code: "CONFLICT",
          message: "A record with this unique value already exists.",
        },
      });
    }
    if (err.code === "P2003") {
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_REFERENCE",
          message: "Referenced record does not exist.",
        },
      });
    }
    if (err.code === "P2025") {
      return res.status(404).json({
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "Requested record was not found.",
        },
      });
    }
  }

  const statusCode = err.statusCode || 500;
  const code = err.code || "INTERNAL_SERVER_ERROR";
  const message =
    statusCode === 500 && env.nodeEnv === "production"
      ? "An unexpected error occurred."
      : err.message || "An unexpected error occurred.";

  if (statusCode >= 500 && env.nodeEnv !== "test") {
    console.error("[HemaCord API Error]", err);
  }

  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(err.details ? { details: err.details } : {}),
    },
  });
}
