import { BaseIntegration } from "./base.js"

export class ZoomIntegration extends BaseIntegration {
  constructor(apiKey, apiSecret) {
    super()
    this.apiKey = apiKey
    this.apiSecret = apiSecret
  }

  async #getToken() {
    const basic = Buffer.from(`${this.apiKey}:${this.apiSecret}`).toString("base64")
    const res = await fetch("https://zoom.us/oauth/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "account_credentials", account_id: process.env.ZOOM_ACCOUNT_ID }),
    })
    const data = await res.json()
    return data.access_token
  }

  async createMeeting({ title, description, startDateTime, duration, timezone }) {
    const token = await this.#getToken()
    const res = await fetch("https://api.zoom.us/v2/users/me/meetings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        topic: title,
        agenda: description,
        start_time: new Date(startDateTime).toISOString(),
        duration,
        timezone,
        settings: { host_video: true, participant_video: true, auto_recording: "cloud" },
      }),
    })

    if (!res.ok) throw new Error(`Zoom API error: ${res.statusText}`)
    const data = await res.json()

    return {
      joinUrl: data.join_url,
      providerId: data.id.toString(),
      startUrl: data.start_url,
    }
  }

  async joinMeeting(providerId) {
    return { url: `https://zoom.us/j/${providerId}` }
  }
}
