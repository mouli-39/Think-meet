import * as notificationsService from "./notifications.service.js"
import { success } from "../../utils/apiResponse.js"

export async function list(req, res) {
  const result = await notificationsService.getNotifications(req.user.id)
  res.json(success({ data: result }))
}

export async function markRead(req, res) {
  await notificationsService.markAsRead(req.user.id, req.params.id)
  res.json(success({ message: "Notification marked as read" }))
}

export async function markAllRead(req, res) {
  await notificationsService.markAllAsRead(req.user.id)
  res.json(success({ message: "All notifications marked as read" }))
}
