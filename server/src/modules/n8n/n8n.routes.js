import { Router } from "express"
import * as n8nController from "./n8n.controller.js"
import { asyncHandler } from "../../middleware/asyncHandler.js"
import { n8nAuth } from "../../middleware/n8nAuth.js"

const router = Router()

router.use(n8nAuth)

router.post("/meetings/start", asyncHandler(n8nController.startMeeting))
router.post("/meetings/stop", asyncHandler(n8nController.stopMeeting))
router.get("/meetings/status", asyncHandler(n8nController.getStatus))
router.post("/meeting-data", asyncHandler(n8nController.getMeetingData))
router.post("/notifications", asyncHandler(n8nController.createNotification))

export default router
