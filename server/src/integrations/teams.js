import { BaseIntegration } from "./base.js"

export class TeamsIntegration extends BaseIntegration {
  async createMeeting({ title, description, startDateTime, duration, timezone }) {
    const res = await fetch("https://graph.microsoft.com/v1.0/me/onlineMeetings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        subject: title,
        description,
        startDateTime,
        endDateTime: new Date(new Date(startDateTime).getTime() + duration * 60_000).toISOString(),
        timeZone: timezone,
      }),
    })

    if (!res.ok) throw new Error(`Teams API error: ${res.statusText}`)
    const data = await res.json()

    return {
      joinUrl: data.joinUrl,
      providerId: data.id,
      conferenceData: data,
    }
  }

  async joinMeeting(providerId) {
    return { url: `https://teams.microsoft.com/l/meetup-join/${providerId}` }
  }
}
