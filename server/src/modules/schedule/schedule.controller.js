import * as scheduleService from "./schedule.service.js"
import { success, paginated } from "../../utils/apiResponse.js"

export async function create(req, res) {
  const meeting = await scheduleService.createSchedule(req.user.id, req.body)
  res.status(201).json(success({ data: meeting, message: "Schedule created", statusCode: 201 }))
}

export async function list(req, res) {
  const result = await scheduleService.getSchedules(req.user.id, req.query)
  res.json(paginated(result))
}

export async function getById(req, res) {
  const meeting = await scheduleService.getScheduleById(req.user.id, req.params.id)
  res.json(success({ data: meeting }))
}

export async function update(req, res) {
  const meeting = await scheduleService.updateSchedule(req.user.id, req.params.id, req.body)
  res.json(success({ data: meeting, message: "Schedule updated" }))
}

export async function remove(req, res) {
  await scheduleService.deleteSchedule(req.user.id, req.params.id)
  res.json(success({ message: "Schedule deleted" }))
}

export async function duplicate(req, res) {
  const meeting = await scheduleService.duplicateSchedule(req.user.id, req.params.id)
  res.status(201).json(success({ data: meeting, message: "Schedule duplicated", statusCode: 201 }))
}

export async function updateStatus(req, res) {
  const meeting = await scheduleService.updateStatus(req.user.id, req.params.id, req.body.status)
  req.app.get("io")?.emit("schedule:status-update", {
    scheduleId: meeting.id,
    status: meeting.status,
    updatedAt: meeting.updatedAt,
  })
  res.json(success({ data: meeting, message: `Status updated to ${meeting.status}` }))
}
