import { Server } from "socket.io"
import { verifyAccessToken } from "../utils/tokens.js"
import { logger } from "../config/logger.js"
import { env } from "../config/env.js"
import { promises as fs } from "fs"
import path from "path"
import { execFile } from "child_process"

const AI_TRANSCRIBE_URL = `${env.AI_SERVICE_URL}/transcribe`
const AI_UPLOAD_URL = `${env.AI_SERVICE_URL}/api/v1/upload`
const UPLOADS_DIR = path.resolve("storage", "uploads")
const TEMP_ROOT = path.resolve("storage", "temp")

const flushBuffers = new Map()   // room → Buffer[]  — chunks since last flush
const allChunks = new Map()      // room → Buffer[]  — every chunk received

// ── Helpers ────────────────────────────────────────────────────────

function getFlush(room) {
  if (!flushBuffers.has(room)) flushBuffers.set(room, [])
  return flushBuffers.get(room)
}

function getAll(room) {
  if (!allChunks.has(room)) allChunks.set(room, [])
  return allChunks.get(room)
}

function runFfmpeg(args, timeout = 30000) {
  return new Promise((resolve, reject) => {
    execFile("ffmpeg", args, { timeout }, (err, stdout, stderr) => {
      if (err) { reject(Object.assign(err, { stderr })) }
      else { resolve(stdout) }
    })
  })
}

function runFfprobe(filepath) {
  return new Promise((resolve, reject) => {
    execFile("ffprobe", [
      "-v", "quiet", "-print_format", "json",
      "-show_format", "-show_streams", filepath,
    ], { timeout: 10000 }, (err, stdout) => {
      if (err) reject(err)
      else resolve(JSON.parse(stdout))
    })
  })
}

// ── Assemble all chunks into a single valid WebM ───────────────────

async function assembleChunks(chunks, outputPath) {
  const tempDir = path.join(TEMP_ROOT, `assemble_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`)
  try {
    await fs.mkdir(tempDir, { recursive: true })

    // Write each chunk to a numbered temp file
    const paths = []
    for (let i = 0; i < chunks.length; i++) {
      const cp = path.join(tempDir, `${String(i).padStart(6, "0")}.webm`)
      await fs.writeFile(cp, chunks[i])
      paths.push(cp)
    }

    // FFmpeg concat demuxer — properly handles multiple EBML/WebM segments
    const concatFile = path.join(tempDir, "concat.txt")
    await fs.writeFile(concatFile, paths.map(p => `file '${p.replace(/\\/g, "/")}'`).join("\n"))

    await runFfmpeg([
      "-f", "concat", "-safe", "0",
      "-i", concatFile,
      "-c", "copy",
      outputPath,
    ])

    const stat = await fs.stat(outputPath)
    return stat.size
  } finally {
    try { await fs.rm(tempDir, { recursive: true, force: true }) } catch { /* ignore */ }
  }
}

// ── Flush: assemble all chunks, send to AI for real-time text ─────

async function flushAudioBuffer(io, room) {
  const newChunks = getFlush(room)
  if (newChunks.length === 0) return
  flushBuffers.set(room, [])                // clear the flush buffer
  // allChunks still has everything — use it for the next assembly

  const all = getAll(room)
  if (all.length === 0) return

  logger.info({ room, newChunks: newChunks.length, totalChunks: all.length,
    totalBytes: all.reduce((s, b) => s + b.length, 0) },
    "Flushing audio chunks for transcription")

  // Assemble ALL chunks received so far into a single valid WebM
  const assembledPath = path.join(TEMP_ROOT, `flush_${Date.now()}.webm`)
  let assembledSize = 0
  try {
    assembledSize = await assembleChunks(all, assembledPath)
    logger.info({ room, assembledSize, chunkCount: all.length },
      "Audio assembled, probing...")

    // Probe to verify the assembled file is valid
    let probe
    try { probe = await runFfprobe(assembledPath) } catch { probe = null }

    if (!probe) {
      logger.warn({ room }, "FFprobe rejected assembled audio — falling back to sending raw last chunk")
      io.to(room).emit("live:transcription", {
        text: "",
        segments: [],
        error: "Audio assembly failed validation",
        timestamp: Date.now(),
      })
      return
    }

    const fmt = probe.format || {}
    const audioStreams = (probe.streams || []).filter(s => s.codec_type === "audio")
    logger.info({ room, format: fmt.format_name, duration: fmt.duration,
      streams: (probe.streams || []).length, audioStreams: audioStreams.length,
      sampleRate: audioStreams[0]?.sample_rate, codec: audioStreams[0]?.codec_name },
      "FFprobe OK — assembled audio is valid")

    // Read and send to AI service
    const blob = await fs.readFile(assembledPath)

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)

    const res = await fetch(AI_TRANSCRIBE_URL, {
      method: "POST",
      headers: { "Content-Type": "audio/webm" },
      body: blob,
      signal: controller.signal,
    })
    clearTimeout(timeout)

    if (!res.ok) {
      const errorText = await res.text().catch(() => "Unknown")
      logger.warn({ room, status: res.status, body: errorText }, "AI transcription request failed")
      return
    }

    const json = await res.json()
    if (json.success && json.data?.text) {
      io.to(room).emit("live:transcription", {
        text: json.data.text,
        segments: json.data.segments || [],
        timestamp: Date.now(),
      })
      return
    }

    logger.warn({ room, response: json }, "AI transcription returned unsuccessful response")
  } catch (err) {
    logger.error({ room, err: err.message, stderr: err.stderr },
      "Audio flush/transcription error")
  } finally {
    try { await fs.unlink(assembledPath) } catch { /* ignore */ }
  }
}

// ── On stop: assemble + upload for full pipeline ───────────────────

async function assembleAndUpload(io, room, meetingId) {
  const chunks = getAll(room)
  if (chunks.length === 0) {
    logger.warn({ room, meetingId }, "No audio chunks to assemble")
    return
  }

  const meetingDir = path.join(UPLOADS_DIR, meetingId)
  const outputPath = path.join(meetingDir, "recording.webm")

  try {
    await fs.mkdir(meetingDir, { recursive: true })

    const assembledSize = await assembleChunks(chunks, outputPath)
    logger.info({ meetingId, assembledSize, chunkCount: chunks.length },
      "Final recording assembled, submitting for processing")

    // Verify assembled file
    const stat = await fs.stat(outputPath)
    if (stat.size === 0) throw new Error("Assembled file is empty")

    // Probe
    let probe
    try { probe = await runFfprobe(outputPath) } catch { probe = null }
    if (!probe) throw new Error("FFprobe failed on assembled recording")
    if (!(probe.streams || []).some(s => s.codec_type === "audio")) {
      throw new Error("No audio stream found in assembled recording")
    }

    // Upload to AI service pipeline
    const form = new FormData()
    const fileBuf = await fs.readFile(outputPath)
    form.append("file", new Blob([fileBuf]), "recording.webm")
    form.append("title", `Live Meeting ${new Date().toLocaleString()}`)
    form.append("user_id", "anonymous")
    form.append("meeting_type", "live")

    const uploadRes = await fetch(AI_UPLOAD_URL, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(60000),
    })

    if (!uploadRes.ok) {
      const errBody = await uploadRes.text().catch(() => "Unknown")
      throw new Error(`Upload failed (${uploadRes.status}): ${errBody}`)
    }

    const uploadJson = await uploadRes.json()
    const pipelineMeetingId = uploadJson?.data?.meeting_id
    logger.info({ meetingId, pipelineMeetingId }, "Recording submitted for processing")

    io.to(room).emit("live:processed", {
      success: true,
      meeting_id: pipelineMeetingId || meetingId,
    })
  } catch (err) {
    logger.error({ meetingId, err: err.message }, "Final assembly failed")
    io.to(room).emit("live:processed", { success: false, error: err.message })
  } finally {
    allChunks.delete(room)
    flushBuffers.delete(room)
  }
}

// ── Flush interval management ──────────────────────────────────────

const flushIntervals = new Map()

function ensureFlushInterval(io, room) {
  if (flushIntervals.has(room)) return
  const interval = setInterval(() => flushAudioBuffer(io, room), 3000)
  flushIntervals.set(room, interval)
}

function stopFlushInterval(room) {
  const interval = flushIntervals.get(room)
  if (interval) {
    clearInterval(interval)
    flushIntervals.delete(room)
  }
}

// ── Socket setup ───────────────────────────────────────────────────

export function setupSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: ["http://localhost:5173", "http://localhost:5174"],
      credentials: true,
    },
  })

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token
    if (!token) return next(new Error("Authentication required"))

    try {
      const payload = verifyAccessToken(token)
      socket.userId = payload.sub
      next()
    } catch {
      next(new Error("Invalid token"))
    }
  })

  io.on("connection", (socket) => {
    logger.info({ userId: socket.userId, id: socket.id }, "Socket connected")
    socket.join(`user:${socket.userId}`)

    socket.on("schedule:join-room", (scheduleId) => {
      socket.join(`schedule:${scheduleId}`)
      logger.info({ userId: socket.userId, scheduleId }, "Joined schedule room")
    })

    socket.on("schedule:leave-room", (scheduleId) => {
      socket.leave(`schedule:${scheduleId}`)
    })

    socket.on("live:start", (meetingId) => {
      const room = `live:${meetingId}`
      socket.join(room)
      ensureFlushInterval(io, room)
      logger.info({ userId: socket.userId, meetingId }, "Live transcription started")
    })

    socket.on("live:audio-chunk", ({ meetingId, audio }) => {
      const room = `live:${meetingId}`
      const buf = Buffer.from(audio)
      logger.debug({ room, chunkSize: buf.length }, "Audio chunk received")
      getFlush(room).push(buf)
      getAll(room).push(buf)
    })

    socket.on("live:stop", (meetingId) => {
      const room = `live:${meetingId}`
      flushAudioBuffer(io, room).finally(() => {
        stopFlushInterval(room)
        assembleAndUpload(io, room, meetingId)
      })
      socket.leave(room)
      logger.info({ userId: socket.userId, meetingId }, "Live transcription stopped")
    })

    socket.on("disconnect", () => {
      logger.info({ userId: socket.userId, id: socket.id }, "Socket disconnected")
    })
  })

  return io
}
