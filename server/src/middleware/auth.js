import { verifyAccessToken } from "../utils/tokens.js"
import { AppError } from "./errorHandler.js"

export function authenticate(req, _res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith("Bearer ")) {
    throw new AppError("Authentication required", 401)
  }

  const token = header.split(" ")[1]
  try {
    const payload = verifyAccessToken(token)
    req.user = { id: payload.sub, email: payload.email }
    next()
  } catch {
    throw new AppError("Invalid or expired token", 401)
  }
}
