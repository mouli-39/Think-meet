import * as authService from "./auth.service.js"
import { success } from "../../utils/apiResponse.js"

export async function register(req, res) {
  const result = await authService.registerUser(req.body)
  res.status(201).json(success({ data: result, message: "Registration successful", statusCode: 201 }))
}

export async function login(req, res) {
  const result = await authService.loginUser(req.body)
  res.json(success({ data: result, message: "Login successful" }))
}
