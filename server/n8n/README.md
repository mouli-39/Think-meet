# ThinkMeet — n8n Workflows

## Prerequisites
- Docker + Docker Compose
- Neon PostgreSQL with `n8n_reader` and `n8n_writer` users created
- Gmail OAuth2 credentials configured
- Node.js backend running on port 4000
- Python AI service running on port 5001

## Setup

### 1. Create database users
Run the SQL in `docs/n8n-db-setup.sql` against your Neon PostgreSQL.

### 2. Configure `.env`
Copy `.env` and fill in all values:
- Database URLs
- Backend API URL
- Gmail credentials (or set up in n8n UI after launch)

### 3. Start n8n
```bash
docker network create thinkmeet-network
docker compose up -d
```

### 4. Import workflows
```bash
# Wait for n8n to be ready, then:
node import-workflows.mjs
```

### 5. Configure credentials in n8n UI
Open http://localhost:5678 and set up:
- **PostgreSQL** credential: `n8n_writer` user
- **Gmail OAuth2** credential
- **HTTP Header Auth** for `X-N8N-Api-Key`

### 6. Activate workflows
In the n8n UI, toggle each workflow to "Active".

## Workflows

| # | Name | Trigger | Purpose |
|---|------|---------|---------|
| 1 | Meeting Reminder | Cron every 1min | Send email 15min before meeting |
| 2 | Meeting Start | Cron every 1min | Trigger Node.js to join meeting |
| 3 | AI Completion | Webhook | Send summary email + update DB |
| 4 | Failure Handler | Webhook | Notify admin on errors |
| 5 | Daily Analytics | Cron 8am | Email daily report |

## Architecture

n8n is an orchestration layer only. All business logic lives in:
- Node.js backend (Express)
- Python AI service (FastAPI)
