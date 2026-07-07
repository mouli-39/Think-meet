import { env } from "../config/env.js"

export function n8nAuth(req, res, next) {
  const key = req.headers["x-n8n-api-key"]
  if (!key || key !== env.N8N_API_KEY) {
    return res.status(401).json({ success: false, message: "Unauthorized" })
  }
  next()
}
