import * as meService from "./me.service.js"
import { success } from "../../utils/apiResponse.js"

export async function getProfile(req, res) {
  const profile = await meService.getProfile(req.user.id)
  res.json(success({ data: profile }))
}

export async function updateProfile(req, res) {
  const profile = await meService.updateProfile(req.user.id, req.body)
  res.json(success({ data: profile, message: "Profile updated" }))
}
