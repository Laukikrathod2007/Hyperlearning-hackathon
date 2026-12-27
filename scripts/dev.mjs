import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const bin = process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python'
const local = ['.venv', 'backend/.venv'].map(dir => root + dir + '/' + bin)
const python = process.env.PYTHON || local.find(path => existsSync(path)) ||
  (process.platform === 'win32' ? 'python' : 'python3')
const children = new Set()

function stop(code, message) {
  if (message) console.error(message)
  for (const child of children) child.kill()
  process.exit(code)
}

process.once('SIGINT', () => stop(130))
process.once('SIGTERM', () => stop(143))

function launch(command, args, cwd, name) {
  const child = spawn(command, args, { cwd, stdio: 'inherit' })
  children.add(child)
  child.once('error', err => stop(1, name + ': ' + err.message))
  child.once('exit', code => {
    children.delete(child)
    if (name === 'API') stop(1, 'API stopped. Check the logs above and run python -m pip install -r backend/requirements.txt if dependencies are missing.')
    stop(code ?? 1)
  })
}

async function ready() {
  const response = await fetch('http://127.0.0.1:8000/api/health', {
    signal: AbortSignal.timeout(2000), redirect: 'manual',
  }).catch(err => {
    if (err.cause?.code !== 'ECONNREFUSED') throw err
  })
  if (!response) return false
  const data = await response.json().catch(() => null)
  if (data?.service !== 'TalentIQ') throw new Error('Port 8000 is occupied by another service.')
  return response.ok && data.status === 'healthy'
}

try {
  if (await ready()) {
    console.log('Using existing TalentIQ API on port 8000.')
  } else {
    console.log('Starting TalentIQ API on port 8000...')
    launch(python, ['-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', '8000'], root + 'backend', 'API')
    const deadline = Date.now() + 60000
    while (!(await ready())) {
      if (Date.now() > deadline) throw new Error('API startup timed out.')
      await delay(250)
    }
  }
  launch(process.execPath, ['node_modules/vite/bin/vite.js', '--strictPort', ...process.argv.slice(2)], root, 'Vite')
} catch (err) {
  stop(1, 'Cannot start TalentIQ: ' + err.message)
}
