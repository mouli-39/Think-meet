import { Router } from "express"
import * as meController from "./me.controller.js"
import { asyncHandler } from "../../middleware/asyncHandler.js"
import { authenticate } from "../../middleware/auth.js"

const router = Router()
router.use(authenticate)
router.get("/", asyncHandler(meController.getProfile))
router.put("/", asyncHandler(meController.updateProfile))

export default router
