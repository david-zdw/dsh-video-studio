import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { promises as fs } from 'node:fs'

const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-video-studio-'))
process.env.DSH_HOME = temp

const mod = await import('../lib/index.js')
let handler = null
const ctx = {
  get: () => undefined,
  webServer: {
    getOrigin: () => 'http://127.0.0.1:0',
    register: (options) => { handler = options.handler; return () => {} },
  },
  effect: (factory) => factory(),
}
await mod.apply(ctx, {})

const server = http.createServer((req, res) => handler(req, res))
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const port = server.address().port
const base = `http://127.0.0.1:${port}/video-studio`

async function call(pathname, options = {}) {
  const response = await fetch(base + pathname, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  })
  const data = await response.json()
  if (!response.ok || data.ok === false) throw new Error(`${pathname} -> ${response.status} ${JSON.stringify(data)}`)
  return data
}

const status = await call('/status')
console.log('status', status.version, status.models.length, status.provider.label)

const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
const asset = await call('/assets', { method: 'POST', body: JSON.stringify({ name: 'pixel.png', dataUrl: png }) })
console.log('asset', asset.asset.type, asset.asset.size, !!asset.asset.url)

const linked = await call('/assets/link', { method: 'POST', body: JSON.stringify({ id: asset.asset.id, publicUrl: 'https://example.com/pixel.png' }) })
console.log('linked', linked.asset.publicUrl)

const character = await call('/characters', { method: 'POST', body: JSON.stringify({ name: '沈砚', description: '青衫剑客', assetId: asset.asset.id }) })
console.log('character', character.character.name)

const characters = await call('/characters')
console.log('characters', characters.characters.length, characters.characters[0].imageUrl.startsWith('http'))

const saved = await call('/settings', { method: 'POST', body: JSON.stringify({ theme: 'mist', defaultModel: 'MiniMaxH3-480p-realistic', assetDir: path.join(temp, 'custom-assets') }) })
console.log('settings', saved.settings.theme, saved.settings.defaultModel, saved.settings.assetDir)

await call(`/characters/${encodeURIComponent(character.character.id)}`, { method: 'DELETE' })
const history = await call('/history')
console.log('history', history.jobs.length)

server.close()
await fs.rm(temp, { recursive: true, force: true })
console.log('SMOKE OK')
