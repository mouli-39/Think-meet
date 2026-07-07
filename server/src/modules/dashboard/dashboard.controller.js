import * as dashboardService from "./dashboard.service.js"
import { success } from "../../utils/apiResponse.js"

export async function getStats(req, res) {
  const stats = await dashboardService.getDashboardStats(req.user.id)
  res.json(success({ data: stats }))
}
