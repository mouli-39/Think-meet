import { readFileSync, readdirSync } from "fs"
import { join, dirname } from "path"
import { fileURLToPath } from "url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const WORKFLOWS_DIR = join(__dirname, "workflows")
const N8N_API = process.env.N8N_API_URL || "http://localhost:5678/rest"

async function importWorkflow(filePath) {
  const data = JSON.parse(readFileSync(filePath, "utf-8"))
  const payload = {
    name: data.name,
    nodes: data.nodes,
    connections: data.connections,
    settings: data.settings,
    staticData: data.staticData,
    tags: data.tags,
  }

  const res = await fetch(`${N8N_API}/workflows`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const err = await res.text()
    console.error(`Failed to import ${data.name}: ${err}`)
    return false
  }

  const result = await res.json()
  console.log(`Imported: ${data.name} (id: ${result.data.id})`)
  return true
}

async function main() {
  const files = readdirSync(WORKFLOWS_DIR).filter(f => f.endsWith(".json"))
  console.log(`Found ${files.length} workflow files`)

  for (const file of files.sort()) {
    const filePath = join(WORKFLOWS_DIR, file)
    try {
      await importWorkflow(filePath)
    } catch (err) {
      console.error(`Error importing ${file}:`, err.message)
    }
  }

  console.log("Done. Activate workflows in n8n UI.")
}

main().catch(console.error)
