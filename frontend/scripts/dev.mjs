import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const frontendDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const projectDirectory = path.resolve(frontendDirectory, '..')
const backendDirectory = path.join(projectDirectory, 'backend')
const windowsPython = path.join(projectDirectory, 'venv', 'Scripts', 'python.exe')
const unixPython = path.join(projectDirectory, 'venv', 'bin', 'python')
const python = existsSync(windowsPython)
  ? windowsPython
  : existsSync(unixPython)
    ? unixPython
    : 'python'

const processes = [
  spawn(python, ['manage.py', 'runserver', '127.0.0.1:8000'], {
    cwd: backendDirectory,
    stdio: 'inherit',
  }),
  spawn(
    process.execPath,
    [path.join(frontendDirectory, 'node_modules/vite/bin/vite.js')],
    { cwd: frontendDirectory, stdio: 'inherit' },
  ),
]

let stopping = false

function stop(exitCode = 0) {
  if (stopping) return
  stopping = true
  for (const child of processes) {
    if (child.exitCode === null && !child.killed) child.kill()
  }
  process.exitCode = exitCode
  setTimeout(() => process.exit(exitCode), 500)
}

for (const child of processes) {
  child.on('error', (error) => {
    console.error(`Could not start development service: ${error.message}`)
    stop(1)
  })
  child.on('exit', (code, signal) => {
    if (!stopping) {
      if (signal) console.log(`Development service stopped (${signal}).`)
      stop(code ?? 1)
    }
  })
}

process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())
