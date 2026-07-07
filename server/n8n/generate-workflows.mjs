import { randomUUID } from "crypto"
import { writeFileSync, mkdirSync } from "fs"
import { join, dirname } from "path"
import { fileURLToPath } from "url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT = join(__dirname, "workflows")

mkdirSync(OUT, { recursive: true })

function uid() {
  return randomUUID().replace(/-/g, "").slice(0, 16)
}

function pos(x, y) {
  return [x, y]
}

function node(name, type, parameters, position, typeVersion = 1) {
  return {
    id: uid(),
    name,
    type,
    typeVersion,
    position,
    parameters,
  }
}

function scheduleTrigger(expression, posX, posY) {
  return node("Schedule", "n8n-nodes-base.scheduleTrigger", {
    rule: {
      interval: [{ field: "cronExpression", expression }],
    },
  }, pos(posX, posY))
}

function webhookTrigger(httpMethod, path, posX, posY) {
  return node("Webhook", "n8n-nodes-base.webhook", {
    httpMethod,
    path,
    options: {},
  }, pos(posX, posY), 2)
}

function postgresNode(name, operation, query, posX, posY, credentials) {
  return node(name, "n8n-nodes-base.postgres", {
    operation,
    query,
    ...(credentials ? { credentials: { postgres: credentials } } : {}),
  }, pos(posX, posY), 2)
}

function ifNode(name, conditions, posX, posY) {
  return node(name, "n8n-nodes-base.if", {
    conditions: {
      options: {
        caseSensitive: true,
        leftValue: "",
        typeValidation: "strict",
      },
      conditions,
    },
  }, pos(posX, posY))
}

function gmailNode(name, operation, options, posX, posY) {
  return node(name, "n8n-nodes-base.gmail", {
    operation,
    ...options,
  }, pos(posX, posY), 2)
}

function httpRequest(name, url, method, body, posX, posY, extras = {}) {
  return node(name, "n8n-nodes-base.httpRequest", {
    url,
    method,
    sendBody: !!body,
    ...(body ? {
      bodyParameters: {
        parameters: Object.entries(body).map(([name, value]) => ({
          name,
          value,
        })),
      },
    } : {}),
    options: {
      ...extras,
    },
  }, pos(posX, posY), 3)
}

function noOp(name, posX, posY) {
  return node(name, "n8n-nodes-base.noOp", {}, pos(posX, posY))
}

function setNode(name, values, posX, posY) {
  return node(name, "n8n-nodes-base.set", {
    values: {
      string: Object.entries(values).map(([name, value]) => ({
        name,
        value,
      })),
    },
    options: {},
  }, pos(posX, posY))
}

function loopNode(name, posX, posY) {
  return node(name, "n8n-nodes-base.splitInBatches", {
    batchSize: 1,
    options: {},
  }, pos(posX, posY))
}

function switchNode(name, fieldName, rules, posX, posY) {
  return node(name, "n8n-nodes-base.switch", {
    dataType: "string",
    value1: `={{ $json["${fieldName}"] }}`,
    rules: {
      rules: rules.map((r, i) => ({
        id: uid(),
        value: r.value,
        outputKey: `route_${i}`,
      })),
    },
  }, pos(posX, posY))
}

function conn(from, fromIndex, to, toIndex = 0) {
  return { from, fromIndex, to, toIndex }
}

function buildWorkflow(name, nodes, connections) {
  return {
    name,
    nodes,
    connections: connections.reduce((acc, { from, fromIndex, to, toIndex }) => {
      const nodeName = nodes.find(n => n.id === from)?.name
      if (!nodeName) return acc
      if (!acc[nodeName]) acc[nodeName] = {}
      const outputKey = fromIndex === undefined ? "main" : `main`
      if (!acc[nodeName][outputKey]) acc[nodeName][outputKey] = []
      const targetName = nodes.find(n => n.id === to)?.name
      if (targetName) {
        acc[nodeName][outputKey].push([{ node: targetName, type: "main", index: toIndex || 0 }])
      }
      return acc
    }, {}),
    settings: {
      executionOrder: "v1",
      saveDataErrorExecution: "all",
      saveDataSuccessExecution: "all",
      saveManualExecutions: true,
    },
    staticData: null,
    tags: [],
  }
}

// ============================================================
// WORKFLOW 1: Meeting Reminder
// ============================================================
;(() => {
  const nodes = []
  const c = []

  const s1 = scheduleTrigger("*/1 * * * *", 0, 0)
  nodes.push(s1)

  const pg1 = postgresNode("Get upcoming meetings", "executeQuery",
    `SELECT s.*, u.email, u.name FROM schedules s JOIN users u ON u.id = s.user_id WHERE s.status = 'scheduled' AND s.scheduled_date BETWEEN NOW() AND NOW() + INTERVAL '15 minutes' AND s.reminder_sent = false AND s.email_notification = true`,
    300, 0
  )
  nodes.push(pg1)
  c.push(conn(s1.id, 0, pg1.id, 0))

  const if1 = ifNode("Has meetings?", [
    {
      id: uid(),
      leftValue: "={{ $items.length }}",
      rightValue: "0",
      operator: { type: "number", operation: "larger" },
    },
  ], 600, 0)
  nodes.push(if1)
  c.push(conn(pg1.id, 0, if1.id, 0))

  const loop1 = loopNode("Loop meetings", 900, 0)
  nodes.push(loop1)
  c.push(conn(if1.id, 0, loop1.id, 0))

  const gmail1 = gmailNode("Send reminder email", "send", {
    to: "={{ $json.email }}",
    subject: "=⏰ Reminder: {{ $json.title }} starts in 15 minutes",
    htmlBody: `=<div style="font-family: sans-serif; max-width: 600px;">
<h2>Meeting Reminder</h2>
<p><strong>{{ $json.title }}</strong> starts in 15 minutes.</p>
<p><strong>Platform:</strong> {{ $json.platform }}</p>
<p><strong>Link:</strong> <a href="{{ $json.meeting_link }}">{{ $json.meeting_link }}</a></p>
<p><strong>Duration:</strong> {{ $json.duration }} minutes</p>
<hr><p style="color: #888;">ThinkMeet AI Meeting Assistant</p>
</div>`,
    options: {},
  }, 1200, 0)
  nodes.push(gmail1)
  c.push(conn(loop1.id, 0, gmail1.id, 0))

  const http1 = httpRequest("Create notification", "={{ $env.BACKEND_API_URL }}/n8n/notifications", "POST",
    { userId: "={{ $json.user_id }}", type: "reminder", title: "={{ $json.title }}", body: "=\"{{ $json.title }} starts in 15 minutes\"" },
    1500, 0
  )
  nodes.push(http1)
  c.push(conn(gmail1.id, 0, http1.id, 0))

  const pg2 = postgresNode("Mark reminder sent", "executeQuery",
    "=UPDATE schedules SET reminder_sent = true WHERE id = '{{ $json.id }}'",
    1800, 0
  )
  nodes.push(pg2)
  c.push(conn(http1.id, 0, pg2.id, 0))

  const noop1 = noOp("Done", 2100, 0)
  nodes.push(noop1)
  c.push(conn(pg2.id, 0, noop1.id, 0))
  c.push(conn(if1.id, 1, noop1.id, 0))

  const wf = buildWorkflow("01 - Meeting Reminder", nodes, c)
  writeFileSync(join(OUT, "01-meeting-reminder.json"), JSON.stringify(wf, null, 2))
})()

// ============================================================
// WORKFLOW 2: Meeting Start
// ============================================================
;(() => {
  const nodes = []
  const c = []

  const s1 = scheduleTrigger("*/1 * * * *", 0, 0)
  nodes.push(s1)

  const pg1 = postgresNode("Get due meetings", "executeQuery",
    `SELECT * FROM schedules WHERE status = 'scheduled' AND scheduled_date <= NOW() AND scheduled_date >= NOW() - INTERVAL '1 minute'`,
    300, 0
  )
  nodes.push(pg1)
  c.push(conn(s1.id, 0, pg1.id, 0))

  const if1 = ifNode("Has due meetings?", [
    {
      id: uid(),
      leftValue: "={{ $items.length }}",
      rightValue: "0",
      operator: { type: "number", operation: "larger" },
    },
  ], 600, 0)
  nodes.push(if1)
  c.push(conn(pg1.id, 0, if1.id, 0))

  const loop1 = loopNode("Loop due meetings", 900, 0)
  nodes.push(loop1)
  c.push(conn(if1.id, 0, loop1.id, 0))

  const http1 = httpRequest("Call meetings/start", "={{ $env.BACKEND_API_URL }}/n8n/meetings/start", "POST",
    { scheduleId: "={{ $json.id }}" },
    1200, 0,
    { header: { parameters: [{ name: "X-N8N-Api-Key", value: "={{ $env.N8N_API_KEY }}" }] } }
  )
  nodes.push(http1)
  c.push(conn(loop1.id, 0, http1.id, 0))

  const noop1 = noOp("Done", 1500, 0)
  nodes.push(noop1)
  c.push(conn(http1.id, 0, noop1.id, 0))
  c.push(conn(if1.id, 1, noop1.id, 0))

  const wf = buildWorkflow("02 - Meeting Start", nodes, c)
  writeFileSync(join(OUT, "02-meeting-start.json"), JSON.stringify(wf, null, 2))
})()

// ============================================================
// WORKFLOW 3: AI Completion
// ============================================================
;(() => {
  const nodes = []
  const c = []

  const w1 = webhookTrigger("POST", "summary-ready", 0, 0)
  nodes.push(w1)

  const sw1 = switchNode("Event type", "event", [
    { value: "meeting.completed" },
    { value: "meeting.failed" },
  ], 300, 0)
  nodes.push(sw1)
  c.push(conn(w1.id, 0, sw1.id, 0))

  const http1 = httpRequest("Get meeting data", "={{ $env.AI_SERVICE_URL }}/n8n/webhook/meeting-complete", "POST",
    { meeting_id: "={{ $json.meeting_id }}" },
    600, -300
  )
  nodes.push(http1)
  c.push(conn(sw1.id, 0, http1.id, 0))

  const pgUser = postgresNode("Get user email", "executeQuery",
    "=SELECT u.email, u.name FROM users u JOIN ai_meetings a ON a.user_id = u.id WHERE a.meeting_id = '{{ $json.data.meeting.meeting_id }}'",
    900, -300
  )
  nodes.push(pgUser)
  c.push(conn(http1.id, 0, pgUser.id, 0))

  const http2 = httpRequest("Get PDF", "={{ $env.AI_SERVICE_URL }}/downloads/{{ $json.data.meeting.meeting_id }}/summary_pdf?user_id=system",
    "GET", null, 1200, -300, {
      response: { response: { responseFormat: "file" } },
    }
  )
  nodes.push(http2)
  c.push(conn(pgUser.id, 0, http2.id, 0))

  const gmail1 = gmailNode("Send summary email", "send", {
    to: "={{ $json.email }}",
    subject: "=📄 Meeting Summary: {{ $json.data.meeting.title }}",
    htmlBody: `=<div style="font-family: sans-serif; max-width: 600px;">
<h2>Meeting Summary Ready</h2>
<p><strong>{{ $json.data.meeting.title }}</strong></p>
<p>{{ $json.data.summary.executive_summary }}</p>
<h3>Action Items</h3>
<ul>
{{ range $json.data.summary.action_items }}<li>{{ .task }} — {{ .owner }}</li>{{ end }}
</ul>
<hr><p style="color: #888;">ThinkMeet AI Meeting Assistant</p>
</div>`,
    attachments: [{ type: "file", file: "={{ $binary }}" }],
    options: {},
  }, 1500, -300)
  nodes.push(gmail1)
  c.push(conn(http2.id, 0, gmail1.id, 0))

  const noop1 = noOp("End completed", 1800, -300)
  nodes.push(noop1)
  c.push(conn(gmail1.id, 0, noop1.id, 0))

  const pgUserFail = postgresNode("Get user email (fail)", "executeQuery",
    "=SELECT u.email, u.name FROM users u JOIN ai_meetings a ON a.user_id = u.id WHERE a.meeting_id = '{{ $json.meeting_id }}'",
    600, 200
  )
  nodes.push(pgUserFail)
  c.push(conn(sw1.id, 1, pgUserFail.id, 0))

  const gmailFail = gmailNode("Send failure email", "send", {
    to: "={{ $json.email }}",
    subject: "=⚠️ Meeting Processing Failed: {{ $json.meeting_id }}",
    htmlBody: `=<div style="font-family: sans-serif;">
<h2>Meeting Processing Failed</h2>
<p>Meeting ID: {{ $json.meeting_id }}</p>
<p>The AI processing pipeline encountered an error. Please try uploading the file again.</p>
<hr><p style="color: #888;">ThinkMeet AI Meeting Assistant</p>
</div>`,
    options: {},
  }, 900, 200)
  nodes.push(gmailFail)
  c.push(conn(pgUserFail.id, 0, gmailFail.id, 0))

  const noop2 = noOp("End failed", 1200, 200)
  nodes.push(noop2)
  c.push(conn(gmailFail.id, 0, noop2.id, 0))

  const wf = buildWorkflow("03 - AI Completion", nodes, c)
  writeFileSync(join(OUT, "03-ai-completion.json"), JSON.stringify(wf, null, 2))
})()

// ============================================================
// WORKFLOW 4: Failure Handler
// ============================================================
;(() => {
  const nodes = []
  const c = []

  const w1 = webhookTrigger("POST", "failure", 0, 0)
  nodes.push(w1)

  const gmail1 = gmailNode("Notify admin", "send", {
    to: "={{ $env.ADMIN_EMAIL }}",
    subject: "=⚠️ ThinkMeet Workflow Failed: {{ $json.workflow }}",
    htmlBody: `=<div style="font-family: sans-serif;">
<h2>Workflow Failure</h2>
<p><strong>Workflow:</strong> {{ $json.workflow }}</p>
<p><strong>Node:</strong> {{ $json.node }}</p>
<p><strong>Error:</strong> {{ $json.error }}</p>
<p><strong>Schedule ID:</strong> {{ $json.schedule_id }}</p>
<p><strong>Meeting ID:</strong> {{ $json.meeting_id }}</p>
<hr><p style="color: #888;">ThinkMeet AI Meeting Assistant</p>
</div>`,
    options: {},
  }, 300, 0)
  nodes.push(gmail1)
  c.push(conn(w1.id, 0, gmail1.id, 0))

  const noop1 = noOp("Done", 600, 0)
  nodes.push(noop1)
  c.push(conn(gmail1.id, 0, noop1.id, 0))

  const wf = buildWorkflow("04 - Failure Handler", nodes, c)
  writeFileSync(join(OUT, "04-failure-handler.json"), JSON.stringify(wf, null, 2))
})()

// ============================================================
// WORKFLOW 5: Daily Analytics
// ============================================================
;(() => {
  const nodes = []
  const c = []

  const s1 = scheduleTrigger("0 8 * * *", 0, 0)
  nodes.push(s1)

  const pg1 = postgresNode("Get schedule stats", "executeQuery",
    `SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = 'completed') as completed, COUNT(*) FILTER (WHERE status = 'failed') as failed, AVG(duration) as avg_duration FROM schedules WHERE scheduled_date::date = CURRENT_DATE`,
    300, 0
  )
  nodes.push(pg1)
  c.push(conn(s1.id, 0, pg1.id, 0))

  const pg2 = postgresNode("Get AI summaries", "executeQuery",
    `SELECT COUNT(*) as summaries_generated FROM ai_meetings WHERE created_at::date = CURRENT_DATE AND processing_status = 'completed'`,
    600, 0
  )
  nodes.push(pg2)
  c.push(conn(pg1.id, 0, pg2.id, 0))

  const today = new Date().toISOString().split("T")[0]
  const set1 = setNode("Compose report", {
    total: "={{ $json.total }}",
    completed: "={{ $json.completed }}",
    failed: "={{ $json.failed }}",
    avg_duration: "={{ $json.avg_duration }}",
    summaries_generated: "={{ $json.summaries_generated }}",
  }, 900, 0)
  nodes.push(set1)
  c.push(conn(pg2.id, 0, set1.id, 0))

  const gmail1 = gmailNode("Send analytics email", "send", {
    to: "={{ $env.ADMIN_EMAIL }}",
    subject: `=📊 ThinkMeet Daily Analytics — {{ $today }}`,
    htmlBody: `=<div style="font-family: sans-serif;">
<h2>Daily Analytics Report</h2>
<p><strong>Date:</strong> {{ $today }}</p>
<table border="1" cellpadding="8" style="border-collapse: collapse;">
<tr><td>Total meetings today</td><td>{{ $json.total }}</td></tr>
<tr><td>Completed</td><td>{{ $json.completed }}</td></tr>
<tr><td>Failed</td><td>{{ $json.failed }}</td></tr>
<tr><td>Avg duration (min)</td><td>{{ $json.avg_duration }}</td></tr>
<tr><td>AI summaries generated</td><td>{{ $json.summaries_generated }}</td></tr>
</table>
<hr><p style="color: #888;">ThinkMeet AI Meeting Assistant</p>
</div>`,
    options: {},
  }, 1200, 0)
  nodes.push(gmail1)
  c.push(conn(set1.id, 0, gmail1.id, 0))

  const noop1 = noOp("Done", 1500, 0)
  nodes.push(noop1)
  c.push(conn(gmail1.id, 0, noop1.id, 0))

  const wf = buildWorkflow("05 - Daily Analytics", nodes, c)
  writeFileSync(join(OUT, "05-daily-analytics.json"), JSON.stringify(wf, null, 2))
})()

console.log("Generated 5 workflow JSONs in", OUT)
