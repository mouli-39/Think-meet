import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import { env } from "./config/env.js"
import { errorHandler } from "./middleware/errorHandler.js"
import { rateLimiter } from "./middleware/rateLimiter.js"

import authRoutes from "./modules/auth/auth.routes.js"
import scheduleRoutes from "./modules/schedule/schedule.routes.js"
import meRoutes from "./modules/me/me.routes.js"
import meetingsRoutes from "./modules/meetings/meetings.routes.js"
import notificationsRoutes from "./modules/notifications/notifications.routes.js"
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js"
import n8nRoutes from "./modules/n8n/n8n.routes.js"

const app = express()

app.use(helmet())
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],
  credentials: true,
}))
app.use(morgan(env.isDev ? "dev" : "combined"))
app.use(express.json({ limit: "10mb" }))
app.use(rateLimiter({ windowMs: 60_000, max: 200 }))

app.get("/api/v1/health", (_req, res) => {
  res.json({ success: true, message: "ThinkMeet API is running", timestamp: new Date().toISOString() })
})

app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/schedules", scheduleRoutes)
app.use("/api/v1/me", meRoutes)
app.use("/api/v1/meetings", meetingsRoutes)
app.use("/api/v1/notifications", notificationsRoutes)
app.use("/api/v1/dashboard", dashboardRoutes)
app.use("/api/v1/n8n", n8nRoutes)

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found", statusCode: 404 })
})

app.use(errorHandler)

export default app
