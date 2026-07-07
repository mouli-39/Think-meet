import { Router } from "express"
import * as dashboardController from "./dashboard.controller.js"
import { asyncHandler } from "../../middleware/asyncHandler.js"
import { authenticate } from "../../middleware/auth.js"

const router = Router()
router.use(authenticate)
router.get("/stats", asyncHandler(dashboardController.getStats))

export default router
