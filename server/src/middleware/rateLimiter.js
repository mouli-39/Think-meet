const store = new Map()

export function rateLimiter({ windowMs = 60_000, max = 100 } = {}) {
  return (req, res, next) => {
    const key = req.ip || req.headers["x-forwarded-for"] || "unknown"
    const now = Date.now()
    const entry = store.get(key)

    if (!entry || now - entry.start > windowMs) {
      store.set(key, { count: 1, start: now })
      return next()
    }

    entry.count++
    if (entry.count > max) {
      return res.status(429).json({
        success: false,
        message: "Too many requests. Please try again later.",
        statusCode: 429,
      })
    }

    next()
  }
}
