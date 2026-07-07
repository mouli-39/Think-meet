import { Router } from "express"
import * as scheduleController from "./schedule.controller.js"
import { validate, validateQuery } from "../../middleware/validate.js"
import { createScheduleSchema, updateScheduleSchema, statusUpdateSchema, scheduleQuerySchema } from "./schedule.validation.js"
import { asyncHandler } from "../../middleware/asyncHandler.js"
import { authenticate } from "../../middleware/auth.js"

const router = Router()

router.use(authenticate)

router.post("/", validate(createScheduleSchema), asyncHandler(scheduleController.create))
router.get("/", validateQuery(scheduleQuerySchema), asyncHandler(scheduleController.list))
router.get("/:id", asyncHandler(scheduleController.getById))
router.put("/:id", validate(updateScheduleSchema), asyncHandler(scheduleController.update))
router.delete("/:id", asyncHandler(scheduleController.remove))
router.post("/:id/duplicate", asyncHandler(scheduleController.duplicate))
router.patch("/:id/status", validate(statusUpdateSchema), asyncHandler(scheduleController.updateStatus))

export default router
