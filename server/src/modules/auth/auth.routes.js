import { Router } from "express"
import * as authController from "./auth.controller.js"
import { validate } from "../../middleware/validate.js"
import { registerSchema, loginSchema } from "./auth.validation.js"
import { asyncHandler } from "../../middleware/asyncHandler.js"

const router = Router()

router.post("/register", validate(registerSchema), asyncHandler(authController.register))
router.post("/login", validate(loginSchema), asyncHandler(authController.login))

export default router
