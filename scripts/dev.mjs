import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const backendDir = join(rootDir, 'backend')
const frontendDir = join(rootDir, 'frontend')

const isWin = process.platform === 'win32'
const venvPython = isWin
  ? join(backendDir, 'venv', 'Scripts', 'python.exe')
  : join(backendDir, 'venv', 'bin', 'python')
const pythonBin = existsSync(venvPython) ? venvPython : isWin ? 'python' : 'python3'
const viteBin = join(frontendDir, 'node_modules', 'vite', 'bin', 'vite.js')

const COLORS = {
  backend: '\x1b[36m', // cyan
  frontend: '\x1b[33m', // yellow
  reset: '\x1b[0m',
}

function prefixStream(stream, label, color, output) {
  let buffer = ''
  stream.on('data', (chunk) => {
    buffer += chunk.toString()
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      output.write(`${color}[${label}]${COLORS.reset} ${line}\n`)
    }
  })
  stream.on('end', () => {
    if (buffer) {
      output.write(`${color}[${label}]${COLORS.reset} ${buffer}\n`)
    }
  })
}

console.log('\nStarting CodeBridge Academy Full-Stack Development Environment...')
console.log('  Frontend (React + Vite):  http://localhost:5173/')
console.log('  Backend  (Django API):    http://127.0.0.1:8000/')
console.log('  Django Admin:             http://127.0.0.1:8000/django-admin/\n')

const backend = spawn(pythonBin, ['manage.py', 'runserver', '127.0.0.1:8000'], {
  cwd: backendDir,
  env: { ...process.env, PYTHONUNBUFFERED: '1' },
  stdio: ['ignore', 'pipe', 'pipe'],
})

const frontend = spawn(process.execPath, [viteBin, '--port', '5173'], {
  cwd: frontendDir,
  env: { ...process.env },
  stdio: ['ignore', 'pipe', 'pipe'],
})

prefixStream(backend.stdout, 'backend', COLORS.backend, process.stdout)
prefixStream(backend.stderr, 'backend', COLORS.backend, process.stderr)
prefixStream(frontend.stdout, 'frontend', COLORS.frontend, process.stdout)
prefixStream(frontend.stderr, 'frontend', COLORS.frontend, process.stderr)

let shuttingDown = false
function shutdown(signal = 'SIGTERM') {
  if (shuttingDown) return
  shuttingDown = true
  console.log('\nStopping CodeBridge Academy servers...')
  for (const child of [backend, frontend]) {
    if (!child.killed) {
      try {
        child.kill(signal)
      } catch {
        // Ignore already-stopped process
      }
    }
  }
  setTimeout(() => process.exit(0), 400)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

backend.on('exit', (code) => {
  if (!shuttingDown) {
    console.error(`\n[backend] exited unexpectedly with code ${code}.`)
    shutdown()
  }
})

frontend.on('exit', (code) => {
  if (!shuttingDown) {
    console.error(`\n[frontend] exited unexpectedly with code ${code}.`)
    shutdown()
  }
})
