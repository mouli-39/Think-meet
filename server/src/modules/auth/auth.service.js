import bcrypt from "bcryptjs"
import { getDb } from "../../config/db.js"
import { users } from "../../../db/schema/index.js"
import { eq } from "drizzle-orm"
import { AppError } from "../../middleware/errorHandler.js"
import { generateAccessToken, generateRefreshToken } from "../../utils/tokens.js"

function requireDb(db) {
  if (!db) throw new AppError("Database not available", 503)
  return db
}

export async function registerUser({ name, email, password }) {
  const db = requireDb(await getDb())

  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (existing.length) throw new AppError("Email already in use", 409)

  const passwordHash = await bcrypt.hash(password, 12)
  const [user] = await db.insert(users).values({ name, email, passwordHash }).returning()

  const payload = { sub: user.id, email: user.email }
  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  }
}

export async function loginUser({ email, password }) {
  const db = requireDb(await getDb())

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (!user) throw new AppError("Invalid email or password", 401)

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) throw new AppError("Invalid email or password", 401)

  const payload = { sub: user.id, email: user.email }
  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  }
}
