import { BaseIntegration } from "./base.js"

export class GoogleMeetIntegration extends BaseIntegration {
  async createMeeting({ title, description, startDateTime, duration, timezone }) {
    const response = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: title,
        description,
        start: { dateTime: startDateTime, timeZone: timezone },
        end: { dateTime: new Date(new Date(startDateTime).getTime() + duration * 60_000).toISOString(), timeZone: timezone },
        conferenceData: { createRequest: { requestId: crypto.randomUUID() } },
      }),
    })

    if (!response.ok) throw new Error(`Google Meet API error: ${response.statusText}`)

    const data = await response.json()
    return {
      joinUrl: data.hangoutLink,
      providerId: data.id,
      conferenceData: data.conferenceData,
    }
  }

  async joinMeeting(providerId) {
    return { url: `https://meet.google.com/${providerId}` }
  }
}
