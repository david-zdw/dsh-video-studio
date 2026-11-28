import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { promises as fs } from 'node:fs'

const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-video-studio-download-'))
process.env.DSH_HOME = temp

const TOTAL = 2 * 1024 * 1024 + 123
const payload = Buffer.alloc(TOTAL)
for (let i = 0; i < TOTAL; i += 1) payload[i] = i % 251

let polls = 0
const mock = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1')
  if (req.method === 'POST' && url.pathname === '/api/v3/contents/generations/tasks') {
    for await (const _ of req) { /* drain */ }
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ id: 'cgt-download-1' }))
    return
  }
  if (req.method === 'GET' && url.pathname === '/api/v3/contents/generations/tasks/cgt-download-1') {
    polls += 1
    const body = polls === 1
      ? { status: 'running' }
      : { status: 'succeeded', content: { video_url: `http://127.0.0.1:${mock.address().port}/result.mp4` }, usage: { completion_tokens: 42 } }
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(body))
    return
  }
  if (req.method === 'GET' && url.pathname === '/result.mp4') {
    const range = req.headers.range
    if (range) {
      const match = /^bytes=(\d+)-(\d+)$/.exec(range)
      if (!match) {
        res.writeHead(416, { 'Content-Range': `bytes */${TOTAL}` })
        res.end()
        return
      }
      const start = Number(match[1])
      const end = Math.min(Number(match[2]), TOTAL - 1)
      const chunk = payload.subarray(start, end + 1)
      res.writeHead(206, {
        'Content-Type': 'video/mp4',
        'Content-Length': chunk.length,
        'Content-Range': `bytes ${start}-${end}/${TOTAL}`,
      })
      res.end(chunk)
      return
    }
    res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': TOTAL })
    res.end(payload)
    return
  }
  res.writeHead(404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ error: { code: 'not_found_error', message: 'not found' } }))
})
await new Promise((resolve) => mock.listen(0, '127.0.0.1', resolve))
const mockBase = `http://127.0.0.1:${mock.address().port}`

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
const app = http.createServer((req, res) => handler(req, res))
await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve))
const base = `http://127.0.0.1:${app.address().port}/video-studio`

async function call(pathname, options = {}) {
  const response = await fetch(base + pathname, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  })
  const data = await response.json()
  if (!response.ok || data.ok === false) throw new Error(`${pathname} -> ${response.status} ${JSON.stringify(data)}`)
  return data
}

await call('/credentials', { method: 'POST', body: JSON.stringify({ provider: 'one2api', apiKey: 'sk-smoke-download', baseUrl: mockBase }) })
const created = await call('/jobs', {
  method: 'POST',
  body: JSON.stringify({
    model: 'doubao-seedance-2-0-fast-260128',
    mode: 'text',
    prompt: '下载并发测试',
    ratio: '16:9',
    resolution: '720p',
    duration: 5,
    references: [],
  }),
})
const id = created.job.id
await call(`/jobs/${encodeURIComponent(id)}`)
await new Promise((resolve) => setTimeout(resolve, 6500))
const done = await call(`/jobs/${encodeURIComponent(id)}`)
const download = done.job.download
console.log('download', JSON.stringify(download), 'localFile', done.job.localFile)
if (!download || download.mode !== 'range' || download.parts < 2 || download.bytes !== TOTAL) {
  throw new Error(`range download did not run as expected: ${JSON.stringify(download)}`)
}
const file = path.join(temp, 'video-studio', 'outputs', done.job.localFile)
const stat = await fs.stat(file)
console.log('file', stat.size, 'expected', TOTAL)
if (stat.size !== TOTAL) throw new Error('downloaded file size mismatch')
app.close()
mock.close()
await fs.rm(temp, { recursive: true, force: true })
console.log('SMOKE DOWNLOAD OK')
