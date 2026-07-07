import postgres from "postgres"
import { drizzle } from "drizzle-orm/postgres-js"
import * as schema from "../../db/schema/index.js"
import { env } from "./env.js"
import { logger } from "./logger.js"

let _client = null
let _db = null
let _connecting = false

export async function getDb() {
  if (_db) return _db

  if (_connecting) {
    logger.warn("Database connection already in progress — waiting")
    return null
  }

  _connecting = true
  try {
    if (_client === null) {
      _client = postgres(env.DATABASE_URL, {
        prepare: false,
        max: 10,
        idle_timeout: 60,
        connect_timeout: 30,
      })
      await _client`SELECT 1`
      _db = drizzle(_client, { schema })
      logger.info("PostgreSQL connected")
    }
    return _db
  } catch (err) {
    logger.error({ err: err.message, stack: err.stack }, "PostgreSQL connection failed")
    _client = null
    _db = null
    return null
  } finally {
    _connecting = false
  }
}

export async function testConnection() {
  const db = await getDb()
  if (!db) throw new Error("Database not available")
}
