import { chromium } from "playwright"
import path from "path"
import { logger } from "../config/logger.js"
import * as recorder from "./recorder.js"

const activeBots = new Map()

function detectPlatform(meetingLink) {
  const url = meetingLink.toLowerCase()
  if (url.includes("meet.google.com")) return "google_meet"
  if (url.includes("zoom.us") || url.includes("zoom.com")) return "zoom"
  if (url.includes("teams.microsoft.com") || url.includes("teams.live.com")) return "teams"
  return "custom"
}

const JOIN_SELECTORS = {
  google_meet: {
    joinButton: 'button:has-text("Join now"), button[aria-label*="Join now"], div[role="button"]:has-text("Join now")',
    micButton: 'button[aria-label*="microphone"], div[role="button"][aria-label*="Mic"]',
    camButton: 'button[aria-label*="camera"], div[role="button"][aria-label*="Camera"]',
    askToJoin: 'button:has-text("Ask to join"), button:has-text("Request to join")',
    nameInput: 'input[type="text"][placeholder*="name"], input[aria-label*="name"]',
  },
  zoom: {
    joinButton: 'button:has-text("Join"), button:has-text("Launch Meeting"), a:has-text("Join")',
    launchButton: 'button:has-text("Open Zoom"), button:has-text("Launch")',
    micButton: 'button[aria-label*="microphone"], button:has-text("Mute")',
    camButton: 'button[aria-label*="camera"], button:has-text("Stop Video")',
  },
  teams: {
    joinButton: 'button:has-text("Join now"), button:has-text("Join"), button[data-tid*="join"]',
    micButton: 'button[aria-label*="microphone"], button:has-text("Mute")',
    camButton: 'button[aria-label*="camera"], button:has-text("Turn off camera")',
  },
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function joinGoogleMeet(page, meetingLink) {
  await page.goto(meetingLink, { waitUntil: "networkidle", timeout: 30000 })
  await sleep(3000)

  try {
    const nameInput = await page.$(JOIN_SELECTORS.google_meet.nameInput)
    if (nameInput) {
      await nameInput.fill("ThinkMeet Bot")
      await sleep(500)
    }
  } catch { }

  try {
    const micBtn = await page.$(JOIN_SELECTORS.google_meet.micButton)
    if (micBtn) {
      const ariaLabel = await micBtn.getAttribute("aria-label")
      if (ariaLabel && !ariaLabel.toLowerCase().includes("muted")) {
        await micBtn.click()
        await sleep(500)
      }
    }
  } catch { }

  try {
    const camBtn = await page.$(JOIN_SELECTORS.google_meet.camButton)
    if (camBtn) {
      const ariaLabel = await camBtn.getAttribute("aria-label")
      if (ariaLabel && !ariaLabel.toLowerCase().includes("off")) {
        await camBtn.click()
        await sleep(500)
      }
    }
  } catch { }

  try {
    const joinBtn = await page.waitForSelector(JOIN_SELECTORS.google_meet.joinButton, { timeout: 15000 })
    if (joinBtn) {
      await joinBtn.click()
      logger.info("[MeetBot] Clicked join button")
    }
  } catch {
    try {
      const askBtn = await page.$(JOIN_SELECTORS.google_meet.askToJoin)
      if (askBtn) {
        await askBtn.click()
        logger.info("[MeetBot] Clicked ask to join")
      }
    } catch { }
  }
}

async function joinZoom(page, meetingLink) {
  await page.goto(meetingLink, { waitUntil: "networkidle", timeout: 30000 })
  await sleep(3000)

  try {
    const launchBtn = await page.$(JOIN_SELECTORS.zoom.launchButton)
    if (launchBtn) {
      await launchBtn.click()
      await sleep(2000)
    }
  } catch { }

  try {
    const joinBtn = await page.waitForSelector(JOIN_SELECTORS.zoom.joinButton, { timeout: 15000 })
    if (joinBtn) {
      await joinBtn.click()
      logger.info("[MeetBot] Clicked Zoom join")
    }
  } catch { }
}

async function joinTeams(page, meetingLink) {
  await page.goto(meetingLink, { waitUntil: "networkidle", timeout: 30000 })
  await sleep(5000)

  try {
    const joinBtn = await page.waitForSelector(JOIN_SELECTORS.teams.joinButton, { timeout: 20000 })
    if (joinBtn) {
      await joinBtn.click()
      logger.info("[MeetBot] Clicked Teams join")
    }
  } catch { }
}

async function joinCustom(page, meetingLink) {
  await page.goto(meetingLink, { waitUntil: "networkidle", timeout: 30000 })
  logger.info("[MeetBot] Navigated to custom meeting link")
}

const JOIN_HANDLERS = {
  google_meet: joinGoogleMeet,
  zoom: joinZoom,
  teams: joinTeams,
  custom: joinCustom,
}

export async function launchBot({ scheduleId, meetingLink, platform: explicitPlatform, duration }) {
  const platform = explicitPlatform || detectPlatform(meetingLink)
  const meetingId = recorder.generateMeetingId()

  logger.info({ scheduleId, meetingLink, platform, duration }, "[MeetBot] Launching")

  const browser = await chromium.launch({
    headless: false,
    args: [
      "--disable-blink-features=AutomationControlled",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--use-fake-ui-for-media-stream",
      "--start-maximized",
    ],
  })

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  })

  const page = await context.newPage()

  const joinHandler = JOIN_HANDLERS[platform] || joinCustom
  const botEntry = { browser, context, page, meetingId, scheduleId, platform, startedAt: new Date(), duration }

  activeBots.set(scheduleId, botEntry)

  recorder.startRecording({ meetingId, scheduleId, platform })

  try {
    await joinHandler(page, meetingLink)
    logger.info({ scheduleId, platform }, "[MeetBot] Successfully joined meeting")
  } catch (err) {
    logger.error({ scheduleId, platform, err: err.message }, "[MeetBot] Failed to join meeting")
  }

  const durationMs = (duration || 30) * 60 * 1000
  botEntry.timeout = setTimeout(() => {
    stopBot(scheduleId).catch(err => {
      logger.error({ scheduleId, err: err.message }, "[MeetBot] Error during auto-stop")
    })
  }, durationMs)

  logger.info({ scheduleId, duration }, `[MeetBot] Auto-stop scheduled in ${duration || 30} minutes`)

  return { meetingId, scheduleId, platform }
}

export async function stopBot(scheduleId) {
  const entry = activeBots.get(scheduleId)
  if (!entry) {
    logger.warn({ scheduleId }, "[MeetBot] No active bot found")
    return { stopped: false, reason: "not_found" }
  }

  logger.info({ scheduleId }, "[MeetBot] Stopping")

  if (entry.timeout) {
    clearTimeout(entry.timeout)
  }

  const recording = recorder.stopRecording(entry.meetingId)

  try {
    await entry.page.close()
  } catch { }
  try {
    await entry.context.close()
  } catch { }
  try {
    await entry.browser.close()
  } catch { }

  activeBots.delete(scheduleId)

  logger.info({ scheduleId, outputFile: recording?.outputFile }, "[MeetBot] Stopped")

  return {
    stopped: true,
    meetingId: entry.meetingId,
    outputFile: recording?.outputFile || null,
    platform: entry.platform,
    duration: Math.round((Date.now() - entry.startedAt.getTime()) / 1000),
  }
}

export function getBotStatus(scheduleId) {
  const entry = activeBots.get(scheduleId)
  if (!entry) return null
  return {
    meetingId: entry.meetingId,
    scheduleId: entry.scheduleId,
    platform: entry.platform,
    startedAt: entry.startedAt,
    elapsed: Math.round((Date.now() - entry.startedAt.getTime()) / 1000),
    duration: entry.duration,
    isRunning: true,
  }
}

export function listActiveBots() {
  return Array.from(activeBots.entries()).map(([id, entry]) => ({
    scheduleId: id,
    meetingId: entry.meetingId,
    platform: entry.platform,
    startedAt: entry.startedAt,
    elapsed: Math.round((Date.now() - entry.startedAt.getTime()) / 1000),
  }))
}
