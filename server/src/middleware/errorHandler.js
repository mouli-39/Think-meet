import { logger } from "../config/logger.js"
import { env } from "../config/env.js"
import { error } from "../utils/apiResponse.js"

export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message)
    this.statusCode = statusCode
    this.details = details
  }
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json(error({
      message: err.message,
      statusCode: err.statusCode,
      details: err.details,
    }))
  }

  if (err.name === "ZodError") {
    return res.status(400).json(error({
      message: "Validation failed",
      statusCode: 400,
      details: err.errors,
    }))
  }

  logger.error(err)

  return res.status(500).json(error({
    message: env.isDev ? err.message : "Internal Server Error",
    statusCode: 500,
  }))
}
