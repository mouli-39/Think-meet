import { Router } from "express"
import * as meetingsController from "./meetings.controller.js"
import { asyncHandler } from "../../middleware/asyncHandler.js"
import { authenticate } from "../../middleware/auth.js"

const router = Router()
router.use(authenticate)
router.get("/", asyncHandler(meetingsController.list))
router.get("/:id", asyncHandler(meetingsController.getById))

export default router
