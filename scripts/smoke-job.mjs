import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { promises as fs } from 'node:fs'

const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-video-studio-job-'))
process.env.DSH_HOME = temp

let submitted = null
let polls = 0
const mock = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1')
  if (req.method === 'POST' && url.pathname === '/api/v3/contents/generations/tasks') {
    let raw = ''
    for await (const chunk of req) raw += chunk
    submitted = JSON.parse(raw)
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ id: 'cgt-smoke-1' }))
    return
  }
  if (req.method === 'GET' && url.pathname === '/api/v3/contents/generations/tasks/cgt-smoke-1') {
    polls += 1
    const body = polls === 1
      ? { status: 'running' }
      : { status: 'succeeded', content: { video_url: `http://127.0.0.1:${mock.address().port}/result.mp4` }, usage: { completion_tokens: 1234 } }
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(body))
    return
  }
  if (req.method === 'GET' && url.pathname === '/result.mp4') {
    res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': 4 })
    res.end(Buffer.from([0, 0, 0, 0]))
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

await call('/credentials', { method: 'POST', body: JSON.stringify({ provider: 'one2api', apiKey: 'test-key-12345', baseUrl: mockBase }) })
const created = await call('/jobs', {
  method: 'POST',
  body: JSON.stringify({
    model: 'doubao-seedance-2-0-fast-260128',
    mode: 'image',
    prompt: '一只橘猫跳上窗台',
    ratio: '16:9',
    resolution: '720p',
    duration: 5,
    references: [{ type: 'image', role: 'first_frame', name: '首帧', url: 'https://example.com/first.png' }],
  }),
})
console.log('submitted', created.job.status, submitted.model, submitted.content[0].type, submitted.content[1].role)
const first = await call(`/jobs/${encodeURIComponent(created.job.id)}`)
console.log('poll1', first.job.status)
await new Promise((resolve) => setTimeout(resolve, 6500))
const second = await call(`/jobs/${encodeURIComponent(created.job.id)}`)
console.log('poll2', second.job.status, second.job.usage.completion_tokens, !!second.job.localFile)
if (second.job.status !== 'succeeded' || !second.job.localFile) throw new Error('job did not succeed with a local file')
const video = await fetch(second.job.videoUrl)
console.log('output', video.status, video.headers.get('content-type'), (await video.arrayBuffer()).byteLength)
const ranged = await fetch(second.job.videoUrl, { headers: { Range: 'bytes=0-1' } })
console.log('range', ranged.status, ranged.headers.get('content-range'), (await ranged.arrayBuffer()).byteLength)
const history = await call('/history')
console.log('history', history.jobs.length, history.jobs[0].status)
const historyDelete = await call(`/history/${encodeURIComponent(second.job.id)}`, { method: 'DELETE' })
const historyAfterDelete = await call('/history')
const outputPath = path.join(temp, 'video-studio', 'outputs', second.job.localFile)
let outputExists = true
try { await fs.access(outputPath) } catch { outputExists = false }
console.log('delete', historyDelete.ok, historyAfterDelete.jobs.length, outputExists)
if (!historyDelete.ok || historyAfterDelete.jobs.some((job) => job.id === second.job.id) || outputExists) {
  throw new Error('history delete failed')
}

const textCreated = await call('/jobs', {
  method: 'POST',
  body: JSON.stringify({
    model: 'doubao-seedance-2-0-fast-260128',
    mode: 'text',
    prompt: '纯文本模式测试',
    ratio: '16:9',
    resolution: '720p',
    duration: 5,
    references: [{ type: 'image', role: 'first_frame', url: 'https://example.com/should-be-ignored.png' }],
  }),
})
console.log('text submitted', textCreated.job.mode, submitted.content.length, submitted.content[0].type, submitted.content[0].text)
if (textCreated.job.mode !== 'text' || submitted.content.length !== 1 || submitted.content[0].type !== 'text') {
  throw new Error('text mode should submit prompt only')
}

app.close()
mock.close()
await fs.rm(temp, { recursive: true, force: true })
console.log('SMOKE JOB OK')
