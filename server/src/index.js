import http from "http"
import app from "./app.js"
import { env } from "./config/env.js"
import { logger } from "./config/logger.js"
import { setupSocket } from "./socket/index.js"
import { startCronJobs } from "./cron.js"

async function main() {
  logger.info("Starting ThinkMeet server...")

  const httpServer = http.createServer(app)
  const io = setupSocket(httpServer)
  app.set("io", io)

  startCronJobs(io)

  httpServer.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, `ThinkMeet API ready — http://localhost:${env.PORT}`)
  })
}

main().catch((err) => {
  logger.error(err, "Fatal startup error")
  process.exit(1)
})
