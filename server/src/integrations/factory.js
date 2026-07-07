import { GoogleMeetIntegration } from "./googleMeet.js"
import { ZoomIntegration } from "./zoom.js"
import { TeamsIntegration } from "./teams.js"

export function getIntegration(platform, accessToken) {
  switch (platform) {
    case "google_meet": {
      const inst = new GoogleMeetIntegration()
      inst.accessToken = accessToken
      return inst
    }
    case "zoom":
      return new ZoomIntegration(process.env.ZOOM_CLIENT_ID, process.env.ZOOM_CLIENT_SECRET)
    case "teams": {
      const inst = new TeamsIntegration()
      inst.accessToken = accessToken
      return inst
    }
    default:
      return null
  }
}
