export function success({ data = null, message = "OK", statusCode = 200 } = {}) {
  return { success: true, message, data, statusCode }
}

export function paginated({ data, total, page, limit }) {
  return {
    success: true,
    message: "OK",
    data,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  }
}

export function error({ message = "Internal Server Error", statusCode = 500, details = null } = {}) {
  return { success: false, message, statusCode, details }
}
