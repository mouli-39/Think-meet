import * as n8nService from "./n8n.service.js"
import { success } from "../../utils/apiResponse.js"

export async function startMeeting(req, res) {
  const { scheduleId } = req.body
  if (!scheduleId) {
    return res.status(400).json({ success: false, message: "scheduleId is required" })
  }
  const result = await n8nService.startMeeting(scheduleId)
  res.json(success({ data: result, message: "Meeting start initiated" }))
}

export async function getMeetingData(req, res) {
  const { scheduleId } = req.body
  if (!scheduleId) {
    return res.status(400).json({ success: false, message: "scheduleId is required" })
  }
  const data = await n8nService.getMeetingData(scheduleId)
  res.json(success({ data }))
}

export async function createNotification(req, res) {
  const { userId, type, title, body, meetingId } = req.body
  if (!title) {
    return res.status(400).json({ success: false, message: "title is required" })
  }
  const notification = await n8nService.createNotification({ userId, type, title, body, meetingId })
  res.status(201).json(success({ data: notification, message: "Notification created", statusCode: 201 }))
}

export async function stopMeeting(req, res) {
  const { scheduleId } = req.body
  if (!scheduleId) {
    return res.status(400).json({ success: false, message: "scheduleId is required" })
  }
  const result = await n8nService.finishMeeting(scheduleId)
  res.json(success({ data: result, message: "Meeting stopped" }))
}

export async function getStatus(req, res) {
  const { scheduleId } = req.query
  if (!scheduleId) {
    return res.status(400).json({ success: false, message: "scheduleId query param is required" })
  }
  const status = n8nService.getBotStatus(scheduleId)
  if (!status) {
    return res.json(success({ data: { active: false } }))
  }
  res.json(success({ data: { ...status, active: true } }))
}
