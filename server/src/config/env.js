import "dotenv/config"

function required(key) {
  const value = process.env[key]
  if (!value) throw new Error(`Missing required env variable: ${key}`)
  return value
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT || "4000", 10),
  DATABASE_URL: required("DATABASE_URL"),
  REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",
  JWT_SECRET: required("JWT_SECRET"),
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || "http://localhost:5001",
  AI_SERVICE_KEY: process.env.AI_SERVICE_KEY || "",
  N8N_API_KEY: process.env.N8N_API_KEY || "",
  N8N_WEBHOOK_BASE_URL: process.env.N8N_WEBHOOK_BASE_URL || "http://localhost:5678",
  isDev: process.env.NODE_ENV !== "production",
}
