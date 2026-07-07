import * as meetingsService from "./meetings.service.js"
import { success, paginated } from "../../utils/apiResponse.js"

export async function list(req, res) {
  const result = await meetingsService.getMeetings(req.user.id, req.query)
  res.json(paginated(result))
}

export async function getById(req, res) {
  const meeting = await meetingsService.getMeetingById(req.user.id, req.params.id)
  res.json(success({ data: meeting }))
}
