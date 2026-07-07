import { createClient } from "redis"
import { env } from "./env.js"
import { logger } from "./logger.js"

let _redis = null
let _connected = false

export function getRedis() {
  if (!_redis) {
    _redis = createClient({ url: env.REDIS_URL, socket: { reconnectStrategy: false } })
    _redis.on("error", (err) => {
      if (!_connected) return
      logger.error(err, "Redis error")
    })
    _redis.on("connect", () => {
      _connected = true
      logger.info("Redis connected")
    })
    _redis.on("end", () => {
      _connected = false
    })
  }
  return _redis
}

export async function connectRedis() {
  try {
    await getRedis().connect()
  } catch (err) {
    logger.warn({ err: err.message }, "Redis connection failed — real-time features limited")
  }
}
