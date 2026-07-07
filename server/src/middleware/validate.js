export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.parse(req.body)
    req.body = result
    next()
  }
}

export function validateQuery(schema) {
  return (req, _res, next) => {
    const result = schema.parse(req.query)
    req.query = result
    next()
  }
}
