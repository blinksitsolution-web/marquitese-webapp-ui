// Local only: start the PHP API and the Vite dev server (production data
// driver) together. Ctrl-C stops both.
// Run: npm run dev:full
import { spawn } from 'node:child_process'

const PHP_HOST = '127.0.0.1'
const PHP_PORT = '8099'
const isWindows = process.platform === 'win32'
const npm = isWindows ? 'npm.cmd' : 'npm'

function start(name, command, args, env = {}) {
  const child = spawn(command, args, {
    cwd: process.cwd(),
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const tag = (stream) => (chunk) => {
    for (const line of String(chunk).split(/\r?\n/)) {
      if (line.trim()) process.stdout.write(`[${name}] ${line}\n`)
    }
  }
  child.stdout.on('data', tag('out'))
  child.stderr.on('data', tag('err'))
  child.on('exit', (code) => {
    process.stdout.write(`[${name}] exited (${code})\n`)
    shutdown(code ?? 0)
  })
  return child
}

let stopping = false
function shutdown(code = 0) {
  if (stopping) return
  stopping = true
  for (const child of children) {
    try { child.kill('SIGTERM') } catch { /* already gone */ }
  }
  process.exit(code)
}

const children = []

// 1. PHP API on :8099 (built-in server + dev router)
children.push(start('php', 'php', ['-S', `${PHP_HOST}:${PHP_PORT}`, '-t', 'api', 'api/dev-router.php']))

// 2. Wait for /health, then start Vite with the production data driver.
async function waitForHealth(tries = 40) {
  for (let i = 0; i < tries; i++) {
    try { return await fetch(`http://${PHP_HOST}:${PHP_PORT}/health`) } catch { await new Promise((r) => setTimeout(r, 250)) }
  }
  return fetch(`http://${PHP_HOST}:${PHP_PORT}/health`)
}

waitForHealth().then(async (res) => {
  const body = await res.text().catch(() => '')
  if (!res.ok) throw new Error(`PHP /health returned ${res.status}: ${body.slice(0, 200)}`)
  process.stdout.write(`[dev:full] PHP API is up on http://${PHP_HOST}:${PHP_PORT} (${body.slice(0, 120)})\n`)
  children.push(start('vite', npm, ['run', 'dev:api'], { VITE_DATA_DRIVER: 'production' }))
}).catch((err) => {
  process.stderr.write(`[dev:full] PHP API did not start: ${err.message}\n`)
  process.stderr.write('[dev:full] Check that MySQL is running (see README: Local setup on macOS) and api/config.php is correct.\n')
  shutdown(1)
})

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))
