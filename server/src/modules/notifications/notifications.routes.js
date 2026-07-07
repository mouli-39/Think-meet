import { Router } from "express"
import * as notificationsController from "./notifications.controller.js"
import { asyncHandler } from "../../middleware/asyncHandler.js"
import { authenticate } from "../../middleware/auth.js"

const router = Router()
router.use(authenticate)
router.get("/", asyncHandler(notificationsController.list))
router.patch("/:id/read", asyncHandler(notificationsController.markRead))
router.patch("/read-all", asyncHandler(notificationsController.markAllRead))

export default router
