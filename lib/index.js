/**
 * dsh-video-studio — host half.
 *
 * One async video pipeline on the Ark task protocol:
 *   POST /api/v3/contents/generations/tasks
 *   GET  /api/v3/contents/generations/tasks/{id}
 *   DELETE /api/v3/contents/generations/tasks/{id}   (Seedance only)
 *
 * Storage lives in $DSH_HOME/video-studio:
 *   settings.json  credentials.json  assets.json  characters.json  history.json
 *   assets/  outputs/
 *
 * Routes (all under /video-studio):
 *   GET  /status            GET/POST /settings      POST /credentials
 *   GET  /update/check      POST /update/apply
 *   GET  /models            GET /assets            POST /assets
 *   DELETE /assets/:id      GET /media/:id         GET /characters
 *   POST /characters        DELETE /characters/:id GET /history
 *   DELETE /history/:id     POST /jobs             GET /jobs/:id
 *   DELETE /jobs/:id
 *   GET  /outputs/:name     POST /open-folder      POST /open-output-folder    POST /test-connection
 *
 * @module dsh-video-studio
 */

import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { promises as fs } from 'node:fs'
import { randomUUID } from 'node:crypto'
import os from 'node:os'
import path from 'node:path'
import { execFile, spawn } from 'node:child_process'
import https from 'node:https'
import tls from 'node:tls'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

export const name = 'video-studio'

/** Web carrier is this plugin's hard dependency. */
export const inject = ['webServer']

const PACKAGE_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)))
const PRESETS_DIR = path.join(PACKAGE_DIR, 'public', 'presets')
const ROUTE_PREFIX = '/video-studio'
const PACKAGE_VERSION = (() => {
  try {
    return JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version || '0.0.0'
  } catch {
    return '0.0.0'
  }
})()
const GITHUB_REPO = 'david-zdw/dsh-video-studio'
const UPDATE_TIMEOUT_MS = 120_000
const execFileAsync = promisify(execFile)

let originResolver = null

const STUDIO_THEMES = ['auto', 'mist', 'cream', 'haze', 'lilac']

const PROVIDERS = [
  {
    id: 'one2api',
    label: '兼容节点',
    shortLabel: '兼容节点',
    kind: 'ark',
    defaultBaseUrl: 'https://api.one2api.top',
    implemented: true,
    hint: '火山方舟 Ark 异步任务协议，支持 Seedance 与 MiniMax H3',
  },
  { id: 'seedance', label: 'Seedance 官方', shortLabel: 'Seedance', kind: 'ark', defaultBaseUrl: 'https://ark.cn-beijing.volces.com', implemented: true, hint: '火山方舟 Ark 官方视频生成 API，支持 Seedance 2.0' },
  { id: 'minimax', label: 'MiniMax 官方', shortLabel: 'MiniMax', kind: 'minimax', defaultBaseUrl: 'https://api.minimax.cn', implemented: true, hint: 'MiniMax H3 官方视频生成 API，支持文生视频、图生视频、首尾帧与全能参考' },
  { id: 'magi2', label: 'MAGI-2', shortLabel: 'MAGI-2', kind: 'magi', defaultBaseUrl: 'https://api.sand.ai/compatible/ark/api/v3', implemented: true, hint: 'Sand AI MAGI-2 视频生成 API，支持文生视频、首尾帧与全能参考' },
  { id: 'grok', label: 'Grok 官方', shortLabel: 'Grok', kind: 'grok', defaultBaseUrl: 'https://api.x.ai', implemented: true, hint: 'xAI Grok Imagine 视频生成 API，支持文生视频、图生视频、首尾帧与参考图' },
]

const DURATIONS_FULL = [4, 5, 6, 7, 8, 9, 10, 11, 12, 15]
const DURATIONS_MINIMAX = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
const DURATIONS_GROK = Array.from({ length: 15 }, (_, index) => index + 1)
const RATIOS_FULL = ['16:9', '9:16', '1:1', '4:3', '3:4', '21:9']
const RATIOS_BASIC = ['16:9', '9:16', '1:1']
const RATIOS_GROK = ['1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3', '21:9', '5:2']
const DURATIONS_MAGI = Array.from({ length: 27 }, (_, index) => index + 4)
const RATIOS_MAGI = ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16']

const VIDEO_MODELS = [
  {
    id: 'doubao-seedance-2-0-260128',
    label: 'Seedance 2.0',
    vendor: 'Seedance',
    vendorId: 'doubao',
    providerIds: ['one2api', 'seedance'],
    durations: DURATIONS_FULL,
    resolutions: ['480p', '720p', '1080p'],
    ratios: RATIOS_FULL,
    maxImages: 9,
    maxVideos: 3,
    maxAudios: 3,
    supportsAudio: true,
    billing: '按 token 计费',
    note: '全能参考，支持图 / 视频 / 音频',
  },
  {
    id: 'doubao-seedance-2-0-fast-260128',
    label: 'Seedance 2.0 Fast',
    vendor: 'Seedance',
    vendorId: 'doubao',
    providerIds: ['one2api', 'seedance'],
    durations: DURATIONS_FULL,
    resolutions: ['480p', '720p'],
    ratios: RATIOS_FULL,
    maxImages: 9,
    maxVideos: 3,
    maxAudios: 3,
    supportsAudio: true,
    billing: '按 token 计费',
    note: '速度优先，性价比高',
  },
  {
    id: 'doubao-seedance-2-0-mini-260615',
    label: 'Seedance 2.0 Mini',
    vendor: 'Seedance',
    vendorId: 'doubao',
    providerIds: ['one2api', 'seedance'],
    durations: DURATIONS_FULL,
    resolutions: ['480p', '720p'],
    ratios: RATIOS_FULL,
    maxImages: 9,
    maxVideos: 3,
    maxAudios: 3,
    supportsAudio: true,
    billing: '按 token 计费',
    note: '轻量任务与草稿试片',
  },
  {
    id: 'doubao-seedance-2-5-260628',
    label: 'Seedance 2.5',
    vendor: 'Seedance',
    vendorId: 'doubao',
    providerIds: ['one2api'],
    durations: DURATIONS_FULL,
    resolutions: ['480p', '720p', '1080p', '4k'],
    ratios: RATIOS_FULL,
    maxImages: 9,
    maxVideos: 3,
    maxAudios: 3,
    supportsAudio: true,
    billing: '按 token 计费',
    note: '支持 4K 输出，文本 / 图片 / 视频 / 音频参考',
  },
  {
    id: 'MiniMaxH3-480p-realistic',
    label: 'MiniMax H3 · 480p',
    vendor: 'MiniMax H3',
    vendorId: 'minimax',
    providerIds: ['one2api'],
    durations: DURATIONS_MINIMAX,
    resolutions: ['480p'],
    ratios: RATIOS_BASIC,
    maxImages: 4,
    maxVideos: 1,
    maxAudios: 1,
    supportsAudio: true,
    billing: '按输出秒数计费',
    note: '写实风格，4–15 秒',
  },
  {
    id: 'MiniMaxH3-720p-realistic',
    label: 'MiniMax H3 · 720p',
    vendor: 'MiniMax H3',
    vendorId: 'minimax',
    providerIds: ['one2api'],
    durations: DURATIONS_MINIMAX,
    resolutions: ['720p'],
    ratios: RATIOS_BASIC,
    maxImages: 4,
    maxVideos: 1,
    maxAudios: 1,
    supportsAudio: true,
    billing: '按输出秒数计费',
    note: '写实风格，4–15 秒',
  },
  {
    id: 'MiniMaxH3-2k-sec',
    label: 'MiniMax H3 · 2K',
    vendor: 'MiniMax H3',
    vendorId: 'minimax',
    providerIds: ['one2api'],
    durations: DURATIONS_MINIMAX,
    resolutions: ['2K'],
    ratios: RATIOS_BASIC,
    maxImages: 4,
    maxVideos: 1,
    maxAudios: 1,
    supportsAudio: true,
    billing: '按输出秒数计费',
    note: '2K 清晰度，4–15 秒',
  },
  {
    id: 'MiniMaxH3-480p-text-4s',
    label: 'MiniMax H3 · 文生视频 4s',
    vendor: 'MiniMax H3',
    vendorId: 'minimax',
    providerIds: ['one2api'],
    durations: [4],
    resolutions: ['480p'],
    ratios: RATIOS_BASIC,
    maxImages: 0,
    maxVideos: 0,
    maxAudios: 0,
    supportsAudio: false,
    billing: '按输出秒数计费',
    note: '仅文本输入，固定 4 秒',
  },
  {
    id: 'minimax-h3',
    label: 'MiniMax H3',
    apiModel: 'MiniMax-H3',
    vendor: 'MiniMax',
    vendorId: 'minimax',
    providerIds: ['minimax'],
    durations: DURATIONS_MINIMAX,
    resolutions: ['768P', '2K'],
    ratios: RATIOS_FULL,
    maxImages: 9,
    maxVideos: 3,
    maxAudios: 3,
    supportsAudio: true,
    billing: '按输出时长计费',
    note: '官方 H3，最高 2K，4–15 秒',
  },
  {
    id: 'minimax-h3-highspeed',
    label: 'MiniMax H3 Highspeed',
    apiModel: 'MiniMax-H3-Highspeed',
    vendor: 'MiniMax',
    vendorId: 'minimax',
    providerIds: ['minimax'],
    durations: DURATIONS_MINIMAX,
    resolutions: ['480P', '768P'],
    ratios: RATIOS_FULL,
    maxImages: 9,
    maxVideos: 3,
    maxAudios: 3,
    supportsAudio: true,
    billing: '按输出时长计费',
    note: '官方 H3 高速版，4–15 秒',
  },
  {
    id: 'minimax-h3-lite',
    label: 'MiniMax H3 Lite',
    apiModel: 'MiniMax-H3-Lite',
    vendor: 'MiniMax',
    vendorId: 'minimax',
    providerIds: ['minimax'],
    durations: DURATIONS_MINIMAX,
    resolutions: ['480P', '768P'],
    ratios: RATIOS_FULL,
    maxImages: 9,
    maxVideos: 3,
    maxAudios: 3,
    supportsAudio: true,
    billing: '按输出时长计费',
    note: '官方 H3 轻量版，4–15 秒',
  },
  {
    id: 'minimax-h3-max',
    label: 'MiniMax H3 Max',
    apiModel: 'MiniMax-H3-Max',
    vendor: 'MiniMax',
    vendorId: 'minimax',
    providerIds: ['minimax'],
    durations: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    resolutions: ['480P', '768P'],
    ratios: RATIOS_FULL,
    maxImages: 9,
    maxVideos: 3,
    maxAudios: 3,
    supportsAudio: true,
    billing: '按输出时长计费',
    note: '官方 H3 Max，5–15 秒',
  },
  {
    id: 'grok-imagine-video-1.5',
    label: 'Grok Imagine Video 1.5',
    apiModel: 'grok-imagine-video-1.5',
    vendor: 'Grok',
    vendorId: 'grok',
    providerIds: ['grok'],
    durations: DURATIONS_GROK,
    resolutions: ['480p', '720p', '1080p'],
    ratios: RATIOS_GROK,
    maxImages: 14,
    maxVideos: 0,
    maxAudios: 0,
    supportsAudio: false,
    billing: '按输出秒数计费',
    note: 'xAI 官方，支持文生视频、图生视频、首尾帧与参考图',
  },
  {
    id: 'grok-imagine-video-1.5-lite',
    label: 'Grok Imagine Video 1.5 Lite',
    apiModel: 'grok-imagine-video-1.5-lite',
    vendor: 'Grok',
    vendorId: 'grok',
    providerIds: ['grok'],
    durations: DURATIONS_GROK,
    resolutions: ['480p', '720p', '1080p'],
    ratios: RATIOS_GROK,
    maxImages: 1,
    maxVideos: 0,
    maxAudios: 0,
    supportsAudio: false,
    billing: '按输出秒数计费',
    note: 'xAI 官方轻量版，文生视频与单图生视频',
  },
  {
    id: 'grok-imagine-video',
    label: 'Grok Imagine Video',
    apiModel: 'grok-imagine-video',
    vendor: 'Grok',
    vendorId: 'grok',
    providerIds: ['grok'],
    durations: DURATIONS_GROK,
    resolutions: ['480p', '720p'],
    ratios: RATIOS_GROK,
    maxImages: 14,
    maxVideos: 0,
    maxAudios: 0,
    supportsAudio: false,
    billing: '按输出秒数计费',
    note: 'xAI 官方，支持文生视频、图生视频与参考图',
  },
  {
    id: 'magi-2',
    label: 'MAGI-2',
    apiModel: 'magi-2',
    vendor: 'MAGI-2',
    vendorId: 'magi2',
    providerIds: ['magi2'],
    durations: DURATIONS_MAGI,
    resolutions: ['1080p'],
    ratios: RATIOS_MAGI,
    maxImages: 10,
    maxVideos: 5,
    maxAudios: 5,
    supportsAudio: true,
    billing: '按输出时长计费',
    note: 'Sand AI 官方，1080p，4–30 秒，支持图 / 视频 / 音频参考',
  },
]

const DEFAULT_SETTINGS = {
  theme: 'auto',
  provider: 'one2api',
  baseUrl: 'https://api.one2api.top',
  defaultModel: 'doubao-seedance-2-0-260128',
  assetDir: '',
  confirmCost: true,
  modelAliases: {},
}

const STORAGE_DIRNAME = 'video-studio'
const HISTORY_LIMIT = 100
const MAX_PROMPT_CHARS = 4000
const MAX_ASSET_BYTES = 120 * 1024 * 1024
const MAX_INLINE_ASSET_BYTES = 20 * 1024 * 1024
const MAX_JSON_BODY_BYTES = 4 * 1024 * 1024
const MAX_ASSET_UPLOAD_BYTES = Math.ceil(MAX_ASSET_BYTES * 1.4)
const SUBMIT_TIMEOUT_MS = 60_000
const POLL_TIMEOUT_MS = 30_000
const DOWNLOAD_TIMEOUT_MS = 180_000
const POLL_MIN_INTERVAL_MS = 6_000
const MAX_VIDEO_BYTES = 512 * 1024 * 1024
const RANGE_CHUNKS = 6
const RANGE_PROBE_BYTES = 256 * 1024
const RANGE_MIN_BYTES = 512 * 1024

function resolveDshHome() {
  const fromEnv = process.env.DSH_HOME
  if (typeof fromEnv === 'string' && fromEnv.trim() !== '') return path.resolve(fromEnv.trim())
  return path.join(os.homedir(), '.dsh')
}

const DSH_HOME = resolveDshHome()
const STORAGE_DIR = path.join(DSH_HOME, STORAGE_DIRNAME)
const OUTPUT_DIR = path.join(STORAGE_DIR, 'outputs')
const DEFAULT_ASSET_DIR = path.join(STORAGE_DIR, 'assets')
const SETTINGS_FILE = path.join(STORAGE_DIR, 'settings.json')
const CREDENTIALS_FILE = path.join(STORAGE_DIR, 'credentials.json')
const ASSETS_FILE = path.join(STORAGE_DIR, 'assets.json')
const CHARACTERS_FILE = path.join(STORAGE_DIR, 'characters.json')
const HISTORY_FILE = path.join(STORAGE_DIR, 'history.json')

class StudioError extends Error {
  constructor(code, message, extra = {}) {
    super(message)
    this.name = 'StudioError'
    this.code = code
    this.extra = extra
  }
}

function ensureStorageSync() {
  for (const dir of [STORAGE_DIR, OUTPUT_DIR, DEFAULT_ASSET_DIR]) {
    try {
      if (!existsSync(dir)) fs.mkdir(dir, { recursive: true }).catch(() => {})
    } catch {
      // ignore
    }
  }
}
ensureStorageSync()

function readJsonSync(file, fallback) {
  try {
    const text = readFileSync(file, 'utf8')
    if (text.trim() === '') return fallback
    return JSON.parse(text)
  } catch {
    return fallback
  }
}

async function writeJsonAtomic(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true })
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`
  await fs.writeFile(temp, JSON.stringify(value, null, 2), 'utf8')
  await fs.rename(temp, file)
}

let settingsCache = null
function readSettings() {
  if (settingsCache) return settingsCache
  const raw = readJsonSync(SETTINGS_FILE, {})
  settingsCache = { ...DEFAULT_SETTINGS, ...(raw && typeof raw === 'object' ? raw : {}) }
  if (!STUDIO_THEMES.includes(settingsCache.theme)) settingsCache.theme = 'auto'
  return settingsCache
}

let credentialsCache = null
function readCredentials() {
  if (credentialsCache) return credentialsCache
  const raw = readJsonSync(CREDENTIALS_FILE, {})
  credentialsCache = raw && typeof raw === 'object' ? raw : {}
  return credentialsCache
}

let assetsCache = null
function readAssets() {
  if (assetsCache) return assetsCache
  const raw = readJsonSync(ASSETS_FILE, [])
  assetsCache = Array.isArray(raw) ? raw : []
  return assetsCache
}

let charactersCache = null
function readCharacters() {
  if (charactersCache) return charactersCache
  const raw = readJsonSync(CHARACTERS_FILE, [])
  charactersCache = Array.isArray(raw) ? raw : []
  return charactersCache
}

const JOBS = new Map()
const JOB_POLLERS = new Map()
const JOB_POLL_INTERVAL_MS = 7000
let historyLoaded = false
function loadHistory() {
  if (historyLoaded) return
  historyLoaded = true
  const raw = readJsonSync(HISTORY_FILE, [])
  if (!Array.isArray(raw)) return
  for (const job of raw) {
    if (!job || typeof job.id !== 'string') continue
    if (job.status === 'running' || job.status === 'queued' || job.status === 'submitting') {
      job.status = 'unknown'
      job.error = job.error || { code: 'restarted', message: '宿主进程已重启，任务状态未知；请到服务商后台核对，不要重复提交。' }
    }
    JOBS.set(job.id, job)
  }
}

async function saveHistory() {
  const list = [...JOBS.values()].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, HISTORY_LIMIT)
  await writeJsonAtomic(HISTORY_FILE, list)
}

async function deleteHistoryEntry(id) {
  const job = JOBS.get(id)
  if (!job) throw new StudioError('not-found', '任务不存在。')
  if (['submitting', 'queued', 'running'].includes(job.status)) {
    throw new StudioError('bad-request', '任务还在进行中，请先取消后再删除。')
  }
  stopJobPolling(id)
  if (job.localFile) {
    try {
      await fs.unlink(path.join(OUTPUT_DIR, job.localFile))
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw new StudioError('delete-failed', `删除本地视频文件失败：${error.message}`)
      }
    }
  }
  JOBS.delete(id)
  await saveHistory()
}

function assetDir() {
  const configured = typeof readSettings().assetDir === 'string' ? readSettings().assetDir.trim() : ''
  return configured !== '' ? path.resolve(configured) : DEFAULT_ASSET_DIR
}

function publicSettings() {
  const settings = readSettings()
  return {
    theme: settings.theme,
    provider: settings.provider,
    baseUrl: settings.baseUrl,
    defaultModel: settings.defaultModel,
    assetDir: assetDir(),
    assetDirDefault: DEFAULT_ASSET_DIR,
    confirmCost: settings.confirmCost !== false,
    modelAliases: settings.modelAliases && typeof settings.modelAliases === 'object' ? settings.modelAliases : {},
  }
}

function maskKey(key) {
  const value = typeof key === 'string' ? key.trim() : ''
  if (value === '') return ''
  if (value.length <= 8) return `${value.slice(0, 2)}••••`
  return `${value.slice(0, 4)}••••${value.slice(-4)}`
}

function providerConfig() {
  const settings = readSettings()
  const provider = PROVIDERS.find((item) => item.id === settings.provider && item.implemented) || PROVIDERS[0]
  const creds = readCredentials()
  const slot = creds[provider.id] && typeof creds[provider.id] === 'object' ? creds[provider.id] : {}
  return {
    provider,
    baseUrl: normalizeBaseUrl(settings.baseUrl || slot.baseUrl || provider.defaultBaseUrl),
    apiKey: typeof slot.apiKey === 'string' ? slot.apiKey.trim() : '',
  }
}

function normalizeBaseUrl(value) {
  const raw = String(value || '').trim()
  if (raw === '') return ''
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
    return url.toString().replace(/\/+$/, '')
  } catch {
    return ''
  }
}

function publicModel(model, labelOverride = '') {
  return {
    id: model.id,
    label: typeof labelOverride === 'string' && labelOverride.trim() !== '' ? labelOverride.trim() : model.label,
    vendor: model.vendor,
    vendorId: model.vendorId,
    durations: model.durations,
    resolutions: model.resolutions,
    ratios: model.ratios,
    maxImages: model.maxImages,
    maxVideos: model.maxVideos,
    maxAudios: model.maxAudios,
    supportsAudio: model.supportsAudio,
    billing: model.billing,
    note: model.note,
    providers: Array.isArray(model.providerIds) ? model.providerIds : [],
  }
}

const MODEL_SNIFF_CACHE = new Map()
const MODEL_SNIFF_TTL = 60_000

function modelSniffKey(config) {
  return `${config.provider.id}|${config.baseUrl}|${config.apiKey.slice(-8)}`
}

function inferSniffedModel(apiId, providerId) {
  const id = typeof apiId === 'string' ? apiId.trim() : ''
  if (id === '') return null
  const seedanceBase = VIDEO_MODELS.find((item) => item.id === 'doubao-seedance-2-0-260128')
  const seedance25Base = VIDEO_MODELS.find((item) => item.id === 'doubao-seedance-2-5-260628')
  if (/^doubao-seedance-2-5/i.test(id)) {
    return {
      ...seedance25Base, id, apiModel: id, label: id, providerIds: [providerId],
      note: '模型嗅探自动发现',
    }
  }
  if (/^doubao-seedance-2-0/i.test(id)) {
    return { ...seedanceBase, id, apiModel: id, label: id, providerIds: [providerId], note: '模型嗅探自动发现' }
  }
  const minimaxBase = VIDEO_MODELS.find((item) => item.id === 'MiniMaxH3-480p-realistic')
  if (/^MiniMaxH3-/i.test(id)) {
    return { ...minimaxBase, id, apiModel: id, label: id, providerIds: [providerId], note: '模型嗅探自动发现' }
  }
  const grokBase = VIDEO_MODELS.find((item) => item.id === 'grok-imagine-video-1.5')
  if (/^grok-imagine-video/i.test(id)) {
    return { ...grokBase, id, apiModel: id, label: id, providerIds: [providerId], note: '模型嗅探自动发现' }
  }
  return null
}

function cachedSniffedModels(config) {
  if (config.provider.id !== 'one2api' || config.apiKey === '') return []
  const cached = MODEL_SNIFF_CACHE.get(modelSniffKey(config))
  return cached && Date.now() - cached.at < MODEL_SNIFF_TTL ? cached.models : []
}

async function sniffProviderModels(config) {
  if (config.provider.id !== 'one2api' || config.apiKey === '') return []
  const key = modelSniffKey(config)
  const cached = MODEL_SNIFF_CACHE.get(key)
  if (cached && Date.now() - cached.at < MODEL_SNIFF_TTL) return cached.models
  try {
    const result = await fetchJson(`${config.baseUrl}/v1/models`, {
      method: 'GET', headers: upstreamHeaders(config.apiKey),
    }, 8_000)
    if (!result.ok) throw new Error('model list unavailable')
    const list = Array.isArray(result.data && result.data.data) ? result.data.data : []
    const models = []
    const seen = new Set()
    for (const item of list) {
      const id = typeof item === 'string' ? item : item && item.id
      if (!id || seen.has(id)) continue
      const model = inferSniffedModel(String(id), config.provider.id)
      if (model) { seen.add(id); models.push(model) }
    }
    MODEL_SNIFF_CACHE.set(key, { at: Date.now(), models })
    return models
  } catch {
    MODEL_SNIFF_CACHE.set(key, { at: Date.now(), models: [] })
    return []
  }
}

function modelsForStatus(sniffed = [], aliases = {}) {
  const aliasOf = (id) => aliases && typeof aliases === 'object' ? aliases[id] : ''
  const models = VIDEO_MODELS.map((model) => publicModel(model, aliasOf(model.id)))
  for (const model of sniffed) {
    const existing = models.find((item) => item.id === model.id)
    if (existing) {
      const providerId = (model.providerIds || [])[0]
      if (providerId && !existing.providers.includes(providerId)) existing.providers = [...existing.providers, providerId]
    } else {
      models.push(publicModel(model, aliasOf(model.id)))
    }
  }
  return models
}

function modelById(id) {
  for (const entry of MODEL_SNIFF_CACHE.values()) {
    const found = entry.models.find((item) => item.id === id)
    if (found) return found
  }
  return VIDEO_MODELS.find((item) => item.id === id) || null
}

function publicJob(job, origin) {
  const value = {
    id: job.id,
    status: job.status,
    mode: job.mode,
    model: job.model,
    modelLabel: job.modelLabel || job.model,
    prompt: job.prompt,
    ratio: job.ratio,
    resolution: job.resolution,
    duration: job.duration,
    references: Array.isArray(job.references) ? job.references.map((ref) => ({
      type: ref.type, role: ref.role || '', name: ref.name || '', previewUrl: ref.previewUrl || ref.url || '',
    })) : [],
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
    finishedAt: job.finishedAt || 0,
    elapsedMs: job.finishedAt ? Math.max(0, job.finishedAt - job.createdAt) : Math.max(0, Date.now() - job.createdAt),
    usage: job.usage || null,
    error: job.error || null,
    download: job.download || null,
    downloadError: job.downloadError || '',
  }
  if (job.status === 'succeeded') {
    value.videoUrl = job.localFile
      ? `${usableOrigin(origin)}${ROUTE_PREFIX}/outputs/${encodeURIComponent(job.localFile)}`
      : job.videoUrl
    value.localFile = job.localFile || ''
    value.localPath = job.localFile ? path.join(OUTPUT_DIR, job.localFile) : ''
    value.sourceUrl = job.videoUrl || ''
  }
  return value
}

function usableOrigin(origin) {
  const candidate = String(origin || '').trim().replace(/\/+$/, '')
  if (candidate === '') return ''
  try {
    const url = new URL(candidate)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
    return candidate
  } catch {
    return ''
  }
}

function requestOrigin(req) {
  const host = typeof req?.headers?.host === 'string' ? req.headers.host.trim() : ''
  if (host === '') return ''
  const forwarded = req.headers['x-forwarded-proto']
  const forwardedProto = (Array.isArray(forwarded) ? forwarded[0] : forwarded ?? '').split(',')[0].trim().toLowerCase()
  const protocol = forwardedProto === 'https' || forwardedProto === 'http'
    ? forwardedProto
    : req.socket?.encrypted === true ? 'https' : 'http'
  return `${protocol}://${host}`
}

/* ------------------------------------------------------------------ */
/* HTTP helpers                                                        */
/* ------------------------------------------------------------------ */

const TRUSTED_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1'])

function isLoopbackRequest(req) {
  const address = req.socket?.remoteAddress ?? ''
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1'
}

function hostnameOf(hostHeader) {
  const trimmed = String(hostHeader || '').trim().toLowerCase()
  if (trimmed.startsWith('[')) {
    const end = trimmed.indexOf(']')
    return end === -1 ? trimmed : trimmed.slice(1, end)
  }
  const colon = trimmed.lastIndexOf(':')
  return colon === -1 ? trimmed : trimmed.slice(0, colon)
}

function allowlistName(value) {
  const trimmed = String(value || '').trim().toLowerCase()
  if (trimmed === '') return ''
  if (trimmed.startsWith('[')) {
    const end = trimmed.indexOf(']')
    return end === -1 ? trimmed : trimmed.slice(1, end)
  }
  const colon = trimmed.lastIndexOf(':')
  return colon === -1 ? trimmed : trimmed.indexOf(':') === colon ? trimmed.slice(0, colon) : trimmed
}

function trustedHostnames(pluginConfig) {
  const names = new Set(TRUSTED_HOSTNAMES)
  const configured = pluginConfig.allowedHostnames
  const list = Array.isArray(configured) ? configured : typeof configured === 'string' ? configured.split(',') : []
  for (const entry of list) {
    if (typeof entry !== 'string') continue
    const candidate = allowlistName(entry)
    if (candidate !== '') names.add(candidate)
  }
  return names
}

function isTrustedOrigin(origin, hostnames = TRUSTED_HOSTNAMES) {
  try {
    const url = new URL(origin)
    return (url.protocol === 'http:' || url.protocol === 'https:') && hostnames.has(url.hostname)
  } catch {
    return false
  }
}

function createRequestGate(ctx, pluginConfig) {
  return {
    allowRemoteAccess: pluginConfig.allowRemoteAccess === true,
    hostnames: trustedHostnames(pluginConfig),
    connection: () => ctx.get('connection'),
  }
}

function gateRejection(req, gate) {
  if (gate.allowRemoteAccess) {
    let connection
    try {
      connection = gate.connection()
    } catch {
      connection = undefined
    }
    if (connection && typeof connection.requestRejection === 'function') {
      const rejection = connection.requestRejection(req)
      return rejection === 401 || rejection === 403 ? rejection : undefined
    }
  }
  if (req.headers['x-forwarded-for'] !== undefined || req.headers.forwarded !== undefined) return 403
  if (!isLoopbackRequest(req)) return 403
  const host = req.headers.host
  if (typeof host !== 'string' || host.trim() === '') return undefined
  if (!gate.hostnames.has(hostnameOf(host))) return 403
  const origin = req.headers.origin
  if (typeof origin === 'string' && origin.trim() !== '' && !isTrustedOrigin(origin, gate.hostnames)) return 403
  return undefined
}

function writeHttpJson(res, status, value) {
  if (res.writableEnded) return
  const body = JSON.stringify(value)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

function statusFor(code) {
  switch (code) {
    case 'unconfigured':
    case 'disabled':
      return 409
    case 'bad-request':
    case 'reference-requires-url':
      return 422
    case 'not-found':
      return 404
    case 'auth':
      return 401
    case 'quota':
    case 'rate-limit':
    case 'busy':
      return 429
    case 'unavailable':
      return 503
    case 'timeout':
      return 504
    case 'network':
    case 'upstream':
      return 502
    default:
      return 500
  }
}

function toWireError(error) {
  if (error instanceof StudioError) return { code: error.code, message: error.message, ...error.extra }
  const message = error instanceof Error ? error.message : String(error)
  return { code: 'internal', message: `视频工作台内部错误：${message}` }
}

async function readJsonBody(req, cap) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > cap) {
      const error = new Error('body too large')
      error.code = 'BODY_TOO_LARGE'
      throw error
    }
    chunks.push(chunk)
  }
  const text = Buffer.concat(chunks).toString('utf8')
  if (text.trim() === '') return {}
  try {
    return JSON.parse(text)
  } catch {
    const error = new Error('bad json')
    error.code = 'BAD_JSON'
    throw error
  }
}

function readRawBody(req, cap) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > cap) {
        reject(new StudioError('bad-request', '上传内容过大。'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

function sendFile(req, res, filePath, contentType) {
  let info
  try {
    info = statSync(filePath)
    if (!info.isFile()) throw new Error('not a file')
  } catch {
    writeHttpJson(res, 404, { ok: false, error: { code: 'not-found', message: '文件不存在。' } })
    return
  }
  const total = info.size
  const mime = contentType || 'application/octet-stream'
  const cache = 'private, max-age=3600'
  const range = typeof req.headers.range === 'string' ? req.headers.range.trim() : ''
  const match = range === '' ? null : /^bytes=(\d*)-(\d*)$/.exec(range)
  if (match && (match[1] !== '' || match[2] !== '')) {
    let start
    let end
    if (match[1] === '') {
      const suffix = Number(match[2])
      start = Math.max(0, total - suffix)
      end = total - 1
    } else {
      start = Number(match[1])
      end = match[2] === '' ? total - 1 : Math.min(Number(match[2]), total - 1)
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= total) {
      res.writeHead(416, { 'Content-Range': `bytes */${total}`, 'Accept-Ranges': 'bytes' })
      res.end()
      return
    }
    res.writeHead(206, {
      'Content-Type': mime,
      'Content-Length': end - start + 1,
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Accept-Ranges': 'bytes',
      'Cache-Control': cache,
    })
    createReadStream(filePath, { start, end }).pipe(res)
    return
  }
  res.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': total,
    'Accept-Ranges': 'bytes',
    'Cache-Control': cache,
  })
  createReadStream(filePath).pipe(res)
}

const MIME_BY_EXT = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg',
}

function sanitizeFileName(name, fallbackExt) {
  const raw = typeof name === 'string' ? name : 'file'
  const base = path.basename(raw).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim() || 'file'
  const ext = path.extname(base).toLowerCase()
  if (ext === '') return `${base.slice(0, 80)}${fallbackExt || ''}`
  return base.length > 100 ? `${base.slice(0, 90)}${ext}` : base
}

/* ------------------------------------------------------------------ */
/* Upstream API                                                        */
/* ------------------------------------------------------------------ */

function upstreamHeaders(apiKey) {
  return {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  }
}

async function fetchJson(url, options, timeoutMs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { ...options, signal: controller.signal })
    const text = await response.text()
    let data = null
    try {
      data = text === '' ? {} : JSON.parse(text)
    } catch {
      data = { raw: text.slice(0, 2000) }
    }
    return { status: response.status, ok: response.ok, data }
  } catch (error) {
    if (error && error.name === 'AbortError') throw new StudioError('timeout', '请求服务商超时。')
    throw new StudioError('network', `无法连接服务商：${error instanceof Error ? error.message : String(error)}`)
  } finally {
    clearTimeout(timer)
  }
}

function upstreamError(data, status) {
  const err = data && typeof data === 'object' ? (data.error && typeof data.error === 'object' ? data.error : data) : {}
  const message = typeof err.message === 'string' && err.message !== '' ? err.message : `服务商返回 HTTP ${status}`
  const code = typeof err.code === 'string' && err.code !== '' ? err.code : `http-${status}`
  let normalized = 'upstream'
  if (status === 401 || /auth/i.test(code)) normalized = 'auth'
  else if (status === 403) normalized = 'auth'
  else if (status === 404) normalized = 'not-found'
  else if (status === 429) normalized = 'rate-limit'
  else if (status >= 500) normalized = 'unavailable'
  return { normalized, code, message }
}

async function testConnection() {
  const config = providerConfig()
  if (config.apiKey === '') throw new StudioError('unconfigured', '还没有填写 API Key。')
  if (config.baseUrl === '') throw new StudioError('bad-request', 'Base URL 不是有效的 http(s) 地址。')
  if (config.provider.kind === 'minimax') {
    const probe = await fetchJson(`${config.baseUrl}/v2/query/video_generation/000000000000000`, {
      method: 'GET',
      headers: upstreamHeaders(config.apiKey),
    }, 20_000)
    if (probe.status === 401 || probe.status === 403) {
      const err = upstreamError(probe.data, probe.status)
      throw new StudioError(err.normalized, err.message, { upstreamCode: err.code })
    }
    return {
      ok: true,
      modelCount: VIDEO_MODELS.filter((item) => (item.providerIds || []).includes('minimax')).length,
      videoModels: VIDEO_MODELS.filter((item) => (item.providerIds || []).includes('minimax')).map((item) => item.apiModel || item.id),
    }
  }
  if (config.provider.kind === 'magi') {
    const probe = await fetchJson(`${config.baseUrl}/api/v3/contents/generations/tasks?page_num=1&page_size=1`, {
      method: 'GET',
      headers: upstreamHeaders(config.apiKey),
    }, 20_000)
    if (!probe.ok) {
      const err = upstreamError(probe.data, probe.status)
      throw new StudioError(err.normalized, err.message, { upstreamCode: err.code })
    }
    const official = VIDEO_MODELS.filter((item) => (item.providerIds || []).includes('magi2'))
    return {
      ok: true,
      modelCount: official.length,
      videoModels: official.map((item) => item.apiModel || item.id),
    }
  }
  if (config.provider.kind === 'ark' && config.provider.id === 'seedance') {
    const probe = await fetchJson(`${config.baseUrl}/api/v3/contents/generations/tasks?page_num=1&page_size=1`, {
      method: 'GET',
      headers: upstreamHeaders(config.apiKey),
    }, 20_000)
    if (!probe.ok) {
      const err = upstreamError(probe.data, probe.status)
      throw new StudioError(err.normalized, err.message, { upstreamCode: err.code })
    }
    const official = VIDEO_MODELS.filter((item) => (item.providerIds || []).includes('seedance'))
    return {
      ok: true,
      modelCount: official.length,
      videoModels: official.map((item) => item.apiModel || item.id),
    }
  }
  if (config.provider.kind === 'grok') {
    const probe = await fetchJson(`${config.baseUrl}/v1/models`, {
      method: 'GET',
      headers: upstreamHeaders(config.apiKey),
    }, 20_000)
    if (!probe.ok) {
      const err = upstreamError(probe.data, probe.status)
      if (probe.status === 404 && /videos api is not supported|not supported for this platform/i.test(err.message)) {
        throw new StudioError('unavailable', `该服务商未开放视频生成接口：${err.message}`)
      }
      throw new StudioError(err.normalized, err.message, { upstreamCode: err.code })
    }
    const listed = Array.isArray(probe.data && probe.data.data)
      ? probe.data.data.map((item) => String(item && item.id || ''))
      : Array.isArray(probe.data && probe.data.models)
        ? probe.data.models.map((item) => String(item && item.id || item || ''))
        : []
    const hasVideoModel = listed.some((id) => /grok.*video|video.*grok/i.test(id))
    if (!hasVideoModel) {
      const sample = listed.filter(Boolean).slice(0, 8).join(', ') || '无'
      throw new StudioError('unavailable', `该服务商模型列表中没有 Grok 视频模型（可用模型：${sample}）`)
    }
    const official = VIDEO_MODELS.filter((item) => (item.providerIds || []).includes('grok'))
    return {
      ok: true,
      modelCount: official.length,
      videoModels: official.map((item) => item.apiModel || item.id),
    }
  }
  const url = `${config.baseUrl}/v1/models`
  const result = await fetchJson(url, { method: 'GET', headers: upstreamHeaders(config.apiKey) }, 20_000)
  if (!result.ok) {
    const err = upstreamError(result.data, result.status)
    throw new StudioError(err.normalized, err.message, { upstreamCode: err.code })
  }
  const list = result.data && Array.isArray(result.data.data) ? result.data.data : []
  const videoIds = list
    .map((item) => (item && typeof item.id === 'string' ? item.id : ''))
    .filter((id) => /seedance|minimax|video|h3/i.test(id))
  return { ok: true, modelCount: list.length, videoModels: videoIds.slice(0, 40) }
}

function buildContent(body, model, provider) {
  const content = []
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
  if (prompt !== '') content.push({ type: 'text', text: prompt })
  const references = Array.isArray(body.references) ? body.references : []
  const inlineAssets = (provider && provider.kind === 'minimax') || /^doubao-seedance-2-0/i.test(model && model.id ? model.id : '')
  for (const ref of references) {
    if (!ref || typeof ref !== 'object') continue
    const type = ref.type
    let url = typeof ref.url === 'string' ? ref.url.trim() : ''
    if (url === '' && inlineAssets && typeof ref.assetId === 'string' && ref.assetId !== '') {
      const asset = findAsset(ref.assetId)
      if (!asset) throw new StudioError('bad-request', '本地素材不存在，请重新选择。')
      url = assetInlineDataUrl(asset)
    }
    if (url === '') {
      throw new StudioError('reference-requires-url', '本地素材还没有公开链接。请先在素材库里为它填写公网 HTTPS 地址，或改用「链接」添加。')
    }
    if (!/^https:\/\//i.test(url) && !(inlineAssets && /^data:(image|audio|video)\//i.test(url))) {
      throw new StudioError('reference-requires-url', '参考素材必须使用公网 HTTPS 地址；仅 Seedance 2.0 与 MiniMax 官方支持本地素材内联提交。')
    }
    const role = typeof ref.role === 'string' && ref.role !== '' ? ref.role : ''
    if (type === 'image') {
      const entry = { type: 'image_url', image_url: { url } }
      if (role) entry.role = role
      content.push(entry)
    } else if (type === 'video') {
      const entry = { type: 'video_url', video_url: { url } }
      if (role) entry.role = role
      content.push(entry)
    } else if (type === 'audio') {
      content.push({ type: 'audio_url', audio_url: { url }, role: role || 'reference_audio' })
    }
  }
  return content
}

function grokReferenceUrl(ref) {
  const url = ref && typeof ref.url === 'string' ? ref.url.trim() : ''
  if (url === '') {
    throw new StudioError('reference-requires-url', 'Grok 官方参考图必须使用公网 HTTPS 地址。')
  }
  if (!/^https:\/\//i.test(url)) {
    throw new StudioError('reference-requires-url', 'Grok 官方参考图必须使用公网 HTTPS 地址。')
  }
  return url
}

function buildGrokPayload(body, model) {
  const references = Array.isArray(body.references) ? body.references : []
  const images = references.filter((ref) => ref && ref.type === 'image')
  const first = images.find((ref) => ref.role === 'first_frame') || (body.mode === 'image' && images.length > 0 ? images[0] : null)
  const last = images.find((ref) => ref.role === 'last_frame') || null
  const referenceImages = images.filter((ref) => ref !== first && ref !== last)
  const payload = {
    model: model.apiModel || model.id,
    prompt: typeof body.prompt === 'string' ? body.prompt.trim() : '',
    duration: body.duration,
    aspect_ratio: body.ratio,
    resolution: String(body.resolution || '').toLowerCase(),
  }
  if (first) payload.image = { url: grokReferenceUrl(first) }
  if (last) payload.last_frame = { url: grokReferenceUrl(last) }
  if (referenceImages.length > 0) payload.reference_images = referenceImages.map((ref) => ({ url: grokReferenceUrl(ref) }))
  return payload
}

function validateJobInput(body) {
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
  if (prompt === '') throw new StudioError('bad-request', '请先写一段视频描述。')
  if (prompt.length > MAX_PROMPT_CHARS) throw new StudioError('bad-request', `提示词最多 ${MAX_PROMPT_CHARS} 字。`)
  const model = modelById(body.model)
  if (!model) throw new StudioError('bad-request', '未知的视频模型。')
  const mode = body.mode === 'first-last' || body.mode === 'image' || body.mode === 'omni' || body.mode === 'text' ? body.mode : 'omni'
  const ratio = model.ratios.includes(body.ratio) ? body.ratio : model.ratios[0]
  const resolution = model.resolutions.includes(body.resolution) ? body.resolution : model.resolutions[0]
  const duration = model.durations.includes(Number(body.duration)) ? Number(body.duration) : model.durations[0]
  const references = mode === 'text' ? [] : Array.isArray(body.references) ? body.references : []
  const images = references.filter((ref) => ref && ref.type === 'image')
  if (mode === 'first-last' && images.length < 2) throw new StudioError('bad-request', '首尾帧模式需要 2 张图（首帧 + 尾帧）。')
  if (mode === 'image' && images.length < 1) throw new StudioError('bad-request', '图生视频模式需要 1 张首帧图。')
  if (model.maxImages === 0 && references.length > 0) throw new StudioError('bad-request', '该模型仅支持文本输入。')
  if (images.length > model.maxImages) throw new StudioError('bad-request', `该模型最多支持 ${model.maxImages} 张参考图。`)
  const videos = references.filter((ref) => ref && ref.type === 'video')
  if (videos.length > model.maxVideos) throw new StudioError('bad-request', `该模型最多支持 ${model.maxVideos} 个参考视频。`)
  const audios = references.filter((ref) => ref && ref.type === 'audio')
  if (audios.length > model.maxAudios) throw new StudioError('bad-request', `该模型最多支持 ${model.maxAudios} 个参考音频。`)
  return { prompt, model, mode, ratio, resolution, duration, references }
}

function minimaxResolution(value) {
  const raw = String(value || '').trim().toLowerCase()
  const map = { '480p': '480P', '720p': '768P', '768p': '768P', '1080p': '1080P', '2k': '2K', '4k': '4K' }
  return map[raw] || String(value || '').trim().toUpperCase()
}

async function submitJob(body, origin) {
  const input = validateJobInput(body)
  const config = providerConfig()
  if (!config.provider.implemented) throw new StudioError('unconfigured', '当前服务商还未接入，请先在设置里选择可用的服务商。')
  if (!Array.isArray(input.model.providerIds) || !input.model.providerIds.includes(config.provider.id)) {
    throw new StudioError('bad-request', '当前模型不支持所选服务商，请重新选择模型或服务商。')
  }
  if (config.apiKey === '') throw new StudioError('unconfigured', '还没有配置 API Key，请先在右上角「配置」里填写。')
  if (config.baseUrl === '') throw new StudioError('bad-request', 'Base URL 不是有效的 http(s) 地址。')

  const isMinimax = config.provider.kind === 'minimax'
  const isGrok = config.provider.kind === 'grok'
  const content = buildContent({ prompt: input.prompt, references: input.references }, input.model, config.provider)
  let payload
  if (isGrok) {
    payload = buildGrokPayload({ prompt: input.prompt, references: input.references, mode: input.mode, ratio: input.ratio, resolution: input.resolution, duration: input.duration }, input.model)
  } else if (isMinimax) {
    payload = {
      model: input.model.apiModel || input.model.id,
      content,
      resolution: minimaxResolution(input.resolution),
      duration: input.duration,
      ratio: input.ratio,
    }
    if (input.model.supportsAudio && typeof body.generateAudio === 'boolean') payload.generate_audio = body.generateAudio
    if (typeof body.watermark === 'boolean') payload.aigc_watermark = body.watermark
  } else {
    payload = {
      model: input.model.apiModel || input.model.id,
      content,
      resolution: input.resolution,
      ratio: input.ratio,
      duration: input.duration,
    }
    if (input.model.supportsAudio && typeof body.generateAudio === 'boolean') payload.generate_audio = body.generateAudio
    if (config.provider.kind !== 'magi') {
      if (typeof body.watermark === 'boolean') payload.watermark = body.watermark
      if (Number.isFinite(Number(body.seed)) && String(body.seed).trim() !== '') payload.seed = Math.trunc(Number(body.seed))
    }
  }

  const job = {
    id: `video-${Date.now().toString(36)}-${randomUUID().replace(/-/g, '').slice(0, 8)}`,
    status: 'submitting',
    mode: input.mode,
    model: input.model.id,
    modelLabel: (readSettings().modelAliases && readSettings().modelAliases[input.model.id]) || input.model.label,
    prompt: input.prompt,
    ratio: input.ratio,
    resolution: input.resolution,
    duration: input.duration,
    generateAudio: payload.generate_audio === true,
    watermark: payload.aigc_watermark === true || payload.watermark === true,
    seed: payload.seed || null,
    references: input.references.map((ref) => ({
      type: ref.type,
      role: ref.role || '',
      name: ref.name || '',
      url: ref.url || '',
      previewUrl: ref.previewUrl || '',
      assetId: ref.assetId || '',
    })),
    provider: config.provider.id,
    baseUrl: config.baseUrl,
    upstreamTaskId: '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    lastPollAt: 0,
    videoUrl: '',
    localFile: '',
    usage: null,
    error: null,
  }
  JOBS.set(job.id, job)
  await saveHistory()

  const url = isMinimax
    ? `${config.baseUrl}/v2/video_generation`
    : isGrok
      ? `${config.baseUrl}/v1/videos/generations`
      : `${config.baseUrl}/api/v3/contents/generations/tasks`
  let result
  try {
    result = await fetchJson(url, {
      method: 'POST',
      headers: upstreamHeaders(config.apiKey),
      body: JSON.stringify(payload),
    }, SUBMIT_TIMEOUT_MS)
  } catch (error) {
    job.status = 'unknown'
    job.updatedAt = Date.now()
    job.finishedAt = Date.now()
    job.error = {
      code: 'unknown-submit',
      message: `${error.message} 提交结果未知，任务可能已被受理并计费；请到服务商后台核对，切勿重复提交。`,
    }
    await saveHistory()
    return publicJob(job, origin)
  }

  if (!result.ok) {
    const err = upstreamError(result.data, result.status)
    job.status = 'failed'
    job.updatedAt = Date.now()
    job.finishedAt = Date.now()
    job.error = { code: err.normalized, message: err.message, upstreamCode: err.code }
    await saveHistory()
    return publicJob(job, origin)
  }

  const taskId = result.data && typeof result.data.task_id === 'string'
    ? result.data.task_id
    : result.data && typeof result.data.request_id === 'string'
      ? result.data.request_id
      : result.data && typeof result.data.id === 'string' ? result.data.id : ''
  if (taskId === '') {
    job.status = 'failed'
    job.updatedAt = Date.now()
    job.finishedAt = Date.now()
    job.error = { code: 'upstream', message: '服务商没有返回任务 ID。' }
    await saveHistory()
    return publicJob(job, origin)
  }
  job.upstreamTaskId = taskId
  job.status = 'queued'
  job.updatedAt = Date.now()
  job.lastPollAt = 0
  await saveHistory()
  startJobPolling(job)
  return publicJob(job, origin)
}

function normalizeStatus(value) {
  const status = String(value || '').toLowerCase()
  if (status === 'queued' || status === 'running' || status === 'succeeded' || status === 'failed' || status === 'cancelled' || status === 'expired') return status
  if (status === 'success' || status === 'completed' || status === 'done') return 'succeeded'
  if (status === 'canceled') return 'cancelled'
  if (status === 'pending' || status === 'processing' || status === 'in_progress') return 'running'
  return 'running'
}

function contentRangeTotal(header) {
  const text = String(header || '')
  const slash = text.lastIndexOf('/')
  if (slash < 0) return 0
  const total = Number(text.slice(slash + 1))
  return Number.isFinite(total) && total > 0 ? total : 0
}

async function fetchVideoRangeChunk(url, headers, signal, start, end) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { ...headers, Range: `bytes=${start}-${end}` }, signal })
      if (response.status === 206) {
        const buffer = Buffer.from(await response.arrayBuffer())
        if (buffer.length === end - start + 1) return buffer
      }
    } catch {
      // Retry once for a transient CDN failure.
    }
    if (signal.aborted) return null
  }
  return null
}

async function fetchVideoRanges(url, headers, signal, total, prefixBuffer) {
  const offset = prefixBuffer ? prefixBuffer.length : 0
  if (offset >= total) return prefixBuffer.subarray(0, total)
  const remaining = total - offset
  const parts = Math.min(RANGE_CHUNKS, Math.max(1, Math.ceil(remaining / 262_144)))
  const size = Math.ceil(remaining / parts)
  const jobs = []
  for (let index = 0; index < parts; index += 1) {
    const start = offset + index * size
    const end = Math.min(total - 1, start + size - 1)
    if (start > end) break
    jobs.push(fetchVideoRangeChunk(url, headers, signal, start, end))
  }
  const chunks = await Promise.all(jobs)
  if (chunks.some((chunk) => chunk === null)) return null
  const buffers = prefixBuffer && prefixBuffer.length > 0 ? [prefixBuffer, ...chunks] : chunks
  const buffer = Buffer.concat(buffers)
  return buffer.length === total ? buffer : null
}

async function fetchVideoBody(url, headers, signal) {
  const response = await fetch(url, { headers, signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const declared = Number(response.headers.get('content-length'))
  if (Number.isFinite(declared) && declared > MAX_VIDEO_BYTES) throw new Error('视频超过 512MB，已拒绝保存。')
  const buffer = Buffer.from(await response.arrayBuffer())
  if (buffer.length > MAX_VIDEO_BYTES) throw new Error('视频超过 512MB，已拒绝保存。')
  return { buffer, contentType: response.headers.get('content-type') || 'video/mp4' }
}

async function downloadOutput(job) {
  if (!job.videoUrl) return
  const startedAt = Date.now()
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS)
    try {
      const headers = { Accept: 'video/*' }
      const probe = await fetch(job.videoUrl, {
        headers: { ...headers, Range: `bytes=0-${RANGE_PROBE_BYTES - 1}` },
        signal: controller.signal,
      })
      let buffer = null
      let contentType = probe.headers.get('content-type') || 'video/mp4'
      let mode = 'single'
      let parts = 1
      if (probe.status === 206) {
        const total = contentRangeTotal(probe.headers.get('content-range'))
        if (total > MAX_VIDEO_BYTES) {
          try { if (probe.body) await probe.body.cancel() } catch { /* ignore */ }
          throw new Error('视频超过 512MB，已拒绝保存。')
        }
        const prefix = Buffer.from(await probe.arrayBuffer())
        if (total > 0 && prefix.length === total) {
          buffer = prefix
        } else if (total >= RANGE_MIN_BYTES && total <= MAX_VIDEO_BYTES && prefix.length > 0) {
          const ranged = await fetchVideoRanges(job.videoUrl, headers, controller.signal, total, prefix)
          if (ranged) {
            buffer = ranged
            mode = 'range'
            parts = Math.min(RANGE_CHUNKS, Math.max(1, Math.ceil((total - prefix.length) / 262_144)))
          }
        }
        if (!buffer) {
          const full = await fetchVideoBody(job.videoUrl, headers, controller.signal)
          buffer = full.buffer
          contentType = full.contentType
        }
      } else if ([400, 403, 405, 416, 501].includes(probe.status)) {
        // Some object-storage URLs reject Range but accept a plain GET.
        const full = await fetchVideoBody(job.videoUrl, headers, controller.signal)
        buffer = full.buffer
        contentType = full.contentType
      } else if (probe.ok) {
        const declared = Number(probe.headers.get('content-length'))
        if (Number.isFinite(declared) && declared > MAX_VIDEO_BYTES) throw new Error('视频超过 512MB，已拒绝保存。')
        buffer = Buffer.from(await probe.arrayBuffer())
        if (buffer.length > MAX_VIDEO_BYTES) throw new Error('视频超过 512MB，已拒绝保存。')
      } else {
        throw new Error(`HTTP ${probe.status}`)
      }
      const ext = contentType.includes('webm') ? '.webm' : contentType.includes('quicktime') ? '.mov' : '.mp4'
      const file = `video-${Date.now().toString(36)}-${randomUUID().replace(/-/g, '').slice(0, 6)}${ext}`
      await fs.mkdir(OUTPUT_DIR, { recursive: true })
      await fs.writeFile(path.join(OUTPUT_DIR, file), buffer)
      job.localFile = file
      job.download = {
        mode,
        parts,
        bytes: buffer.length,
        ms: Date.now() - startedAt,
        at: Date.now(),
      }
    } finally {
      clearTimeout(timer)
    }
  } catch (error) {
    job.downloadError = error instanceof Error ? error.message : String(error)
    // Keep the remote URL; it stays valid for about 24 hours.
  }
}

function copyFileToSystemClipboard(filePath) {
  return new Promise((resolve, reject) => {
    if (process.platform !== 'win32') {
      reject(new Error('当前系统不支持复制视频文件。'))
      return
    }
    const escaped = String(filePath).replace(/'/g, "''")
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `Set-Clipboard -LiteralPath '${escaped}'`], {
      windowsHide: true,
      stdio: 'ignore',
    })
    const timer = setTimeout(() => {
      try { child.kill() } catch {}
      reject(new Error('复制到系统剪贴板超时。'))
    }, 10000)
    child.on('error', (error) => {
      clearTimeout(timer)
      reject(error)
    })
    child.on('exit', (code) => {
      clearTimeout(timer)
      if (code === 0) resolve()
      else reject(new Error(`PowerShell 退出码 ${code}`))
    })
  })
}

function jobRuntime(job) {
  const settings = readSettings()
  const provider = PROVIDERS.find((item) => item.id === job.provider) || PROVIDERS.find((item) => item.id === settings.provider) || PROVIDERS[0]
  const creds = readCredentials()
  const slot = creds[provider.id] && typeof creds[provider.id] === 'object' ? creds[provider.id] : {}
  return {
    provider,
    baseUrl: normalizeBaseUrl(job.baseUrl || (settings.provider === provider.id ? settings.baseUrl : '') || slot.baseUrl || provider.defaultBaseUrl),
    apiKey: typeof slot.apiKey === 'string' ? slot.apiKey.trim() : '',
  }
}

async function pollJob(job, origin, force = false) {
  if (!job.upstreamTaskId) return publicJob(job, origin)
  if (!['queued', 'running'].includes(job.status)) return publicJob(job, origin)
  const now = Date.now()
  const previousStatus = job.status
  if (!force && job.lastPollAt && now - job.lastPollAt < POLL_MIN_INTERVAL_MS) return publicJob(job, origin)
  job.lastPollAt = now
  const runtime = jobRuntime(job)
  if (runtime.baseUrl === '' || runtime.apiKey === '') {
    job.updatedAt = Date.now()
    job.pollError = '服务商配置缺失，无法查询任务。'
    return publicJob(job, origin)
  }
  const isMinimax = runtime.provider.kind === 'minimax'
  const isGrok = runtime.provider.kind === 'grok'
  const url = isMinimax
    ? `${runtime.baseUrl}/v2/query/video_generation/${encodeURIComponent(job.upstreamTaskId)}`
    : isGrok
      ? `${runtime.baseUrl}/v1/videos/${encodeURIComponent(job.upstreamTaskId)}`
      : `${runtime.baseUrl}/api/v3/contents/generations/tasks/${encodeURIComponent(job.upstreamTaskId)}`
  let result
  try {
    result = await fetchJson(url, { method: 'GET', headers: upstreamHeaders(runtime.apiKey) }, POLL_TIMEOUT_MS)
  } catch (error) {
    job.updatedAt = Date.now()
    job.pollError = error.message
    return publicJob(job, origin)
  }
  if (!result.ok) {
    const err = upstreamError(result.data, result.status)
    if (result.status === 404) {
      job.status = 'failed'
      job.error = { code: 'not-found', message: err.message }
      job.finishedAt = Date.now()
      await saveHistory()
    }
    return publicJob(job, origin)
  }
  const data = result.data || {}
  const task = data.task && typeof data.task === 'object' ? data.task : data
  const status = normalizeStatus(task.status)
  job.updatedAt = Date.now()
  if (task.usage && typeof task.usage === 'object') job.usage = task.usage
  if (status === 'succeeded') {
    const content = task.content && typeof task.content === 'object' ? task.content : {}
    const video = task.video && typeof task.video === 'object' ? task.video : {}
    const result = task.result && typeof task.result === 'object' ? task.result : {}
    const output = task.output && typeof task.output === 'object' ? task.output : {}
    const videoUrl = typeof content.url === 'string'
      ? content.url
      : typeof content.video_url === 'string' ? content.video_url
        : typeof content.videoUrl === 'string' ? content.videoUrl
          : typeof video.url === 'string' ? video.url
            : typeof task.video_url === 'string' ? task.video_url
              : typeof result.video_url === 'string' ? result.video_url
                : typeof output.url === 'string' ? output.url : ''
    if (videoUrl) job.videoUrl = videoUrl
    if (job.videoUrl) await downloadOutput(job)
    job.status = 'succeeded'
    job.finishedAt = Date.now()
    await saveHistory()
  } else if (status === 'failed' || status === 'cancelled' || status === 'expired') {
    job.status = status
    const err = (task.error && typeof task.error === 'object' ? task.error : data.error && typeof data.error === 'object' ? data.error : {})
    job.error = {
      code: typeof err.code === 'string' ? err.code : status,
      message: typeof err.message === 'string' && err.message !== '' ? err.message : status === 'expired' ? '任务已过期。' : '生成失败。',
    }
    job.finishedAt = Date.now()
    await saveHistory()
  } else {
    job.status = status
    if (previousStatus !== status) await saveHistory()
  }
  return publicJob(job, origin)
}

function stopJobPolling(id) {
  const entry = JOB_POLLERS.get(id)
  if (!entry) return
  if (entry.timer) clearInterval(entry.timer)
  JOB_POLLERS.delete(id)
}

function startJobPolling(job) {
  if (!job || typeof job.id !== 'string' || job.upstreamTaskId === '') return
  if (JOB_POLLERS.has(job.id)) return
  const entry = { timer: null, busy: false }
  const tick = async () => {
    if (entry.busy) return
    const current = JOBS.get(job.id)
    if (!current || !['queued', 'running'].includes(current.status)) {
      stopJobPolling(job.id)
      return
    }
    entry.busy = true
    try {
      await pollJob(current, '', true)
    } catch (error) {
      current.pollError = error.message
      current.updatedAt = Date.now()
      await saveHistory().catch(() => {})
    } finally {
      entry.busy = false
    }
    const after = JOBS.get(job.id)
    if (!after || !['queued', 'running'].includes(after.status)) stopJobPolling(job.id)
  }
  entry.timer = setInterval(tick, JOB_POLL_INTERVAL_MS)
  if (entry.timer.unref) entry.timer.unref()
  JOB_POLLERS.set(job.id, entry)
  tick()
}

async function cancelJob(job, origin) {
  if (!['queued', 'running'].includes(job.status)) return publicJob(job, origin)
  const runtime = jobRuntime(job)
  if (runtime.provider.kind === 'grok') {
    throw new StudioError('bad-request', 'Grok 官方视频任务暂不支持取消，请等待任务完成或过期。')
  }
  const isMinimax = runtime.provider.kind === 'minimax'
  const url = isMinimax
    ? `${runtime.baseUrl}/v2/video_generation/${encodeURIComponent(job.upstreamTaskId)}`
    : `${runtime.baseUrl}/api/v3/contents/generations/tasks/${encodeURIComponent(job.upstreamTaskId)}`
  const result = await fetchJson(url, { method: 'DELETE', headers: upstreamHeaders(runtime.apiKey) }, 30_000)
  if (!result.ok) {
    const err = upstreamError(result.data, result.status)
    throw new StudioError(err.normalized, err.message, { upstreamCode: err.code })
  }
  job.status = 'cancelled'
  job.finishedAt = Date.now()
  job.updatedAt = Date.now()
  stopJobPolling(job.id)
  await saveHistory()
  return publicJob(job, origin)
}

/* ------------------------------------------------------------------ */
/* Assets                                                              */
/* ------------------------------------------------------------------ */

function assetPublic(asset, origin) {
  return {
    id: asset.id,
    name: asset.name,
    type: asset.type,
    mime: asset.mime,
    size: asset.size,
    createdAt: asset.createdAt,
    publicUrl: asset.publicUrl || '',
    tags: Array.isArray(asset.tags) ? asset.tags : [],
    scope: asset.scope || 'library',
    url: `${usableOrigin(origin)}${ROUTE_PREFIX}/media/${encodeURIComponent(asset.id)}`,
  }
}

function detectAssetType(mime, name) {
  if (mime.startsWith('image/')) return 'image'
  if (mime.startsWith('audio/')) return 'audio'
  if (mime.startsWith('video/')) return 'video'
  const ext = path.extname(name || '').toLowerCase()
  if (['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)) return 'image'
  if (['.mp3', '.wav', '.m4a', '.ogg'].includes(ext)) return 'audio'
  if (['.mp4', '.webm', '.mov'].includes(ext)) return 'video'
  return ''
}

async function saveAsset(body) {
  const name = sanitizeFileName(body.name || 'asset')
  const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : ''
  if (!dataUrl.startsWith('data:')) throw new StudioError('bad-request', '缺少文件内容。')
  const comma = dataUrl.indexOf(',')
  if (comma === -1) throw new StudioError('bad-request', '文件内容格式不正确。')
  const header = dataUrl.slice(5, comma)
  const mime = header.split(';')[0] || 'application/octet-stream'
  const base64 = dataUrl.slice(comma + 1)
  const buffer = Buffer.from(base64, 'base64')
  if (buffer.length > MAX_ASSET_BYTES) throw new StudioError('bad-request', '素材最大 120 MB。')
  const type = detectAssetType(mime, name)
  if (type === '') throw new StudioError('bad-request', '只支持图片、音频和视频素材。')
  const tags = Array.isArray(body.tags)
    ? body.tags.map((tag) => String(tag || '').trim()).filter(Boolean).slice(0, 10)
    : []
  const scope = body.scope === 'reference' ? 'reference' : 'library'
  const id = `asset-${Date.now().toString(36)}-${randomUUID().replace(/-/g, '').slice(0, 8)}`
  const ext = path.extname(name) || (type === 'image' ? '.png' : type === 'audio' ? '.mp3' : '.mp4')
  const fileName = `${id}${ext}`
  await fs.mkdir(assetDir(), { recursive: true })
  await fs.writeFile(path.join(assetDir(), fileName), buffer)
  const asset = {
    id,
    name,
    type,
    mime,
    size: buffer.length,
    file: fileName,
    dir: assetDir(),
    publicUrl: '',
    tags,
    scope,
    createdAt: Date.now(),
  }
  const list = readAssets()
  list.unshift(asset)
  assetsCache = list
  await writeJsonAtomic(ASSETS_FILE, list)
  return asset
}

function findAsset(id) {
  return readAssets().find((item) => item.id === id) || null
}

function assetInlineDataUrl(asset) {
  const filePath = path.join(asset.dir || assetDir(), asset.file)
  const info = statSync(filePath)
  if (!info.isFile()) throw new StudioError('bad-request', '本地素材文件不存在。')
  if (info.size > MAX_INLINE_ASSET_BYTES) throw new StudioError('bad-request', '本地素材超过 20 MB，无法内联提交。')
  const buffer = readFileSync(filePath)
  return `data:${asset.mime || MIME_BY_EXT[path.extname(filePath).toLowerCase()] || 'application/octet-stream'};base64,${buffer.toString('base64')}`
}

async function removeAsset(id) {
  const list = readAssets()
  const index = list.findIndex((item) => item.id === id)
  if (index === -1) throw new StudioError('not-found', '素材不存在。')
  const asset = list[index]
  try {
    await fs.unlink(path.join(asset.dir || assetDir(), asset.file))
  } catch {
    // already gone
  }
  list.splice(index, 1)
  assetsCache = list
  await writeJsonAtomic(ASSETS_FILE, list)
}

/* ------------------------------------------------------------------ */
/* Characters                                                          */
/* ------------------------------------------------------------------ */

async function saveCharacter(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (name === '') throw new StudioError('bad-request', '角色需要一个名字。')
  const list = readCharacters()
  if (body.id) {
    const existing = list.find((item) => item.id === body.id)
    if (!existing) throw new StudioError('not-found', '角色不存在。')
    existing.name = name
    existing.description = typeof body.description === 'string' ? body.description.trim() : existing.description
    if (typeof body.assetId === 'string') existing.assetId = body.assetId
    charactersCache = list
    await writeJsonAtomic(CHARACTERS_FILE, list)
    return existing
  }
  const character = {
    id: `char-${Date.now().toString(36)}-${randomUUID().replace(/-/g, '').slice(0, 6)}`,
    name,
    description: typeof body.description === 'string' ? body.description.trim() : '',
    assetId: typeof body.assetId === 'string' ? body.assetId : '',
    createdAt: Date.now(),
  }
  list.unshift(character)
  charactersCache = list
  await writeJsonAtomic(CHARACTERS_FILE, list)
  return character
}

async function removeCharacter(id) {
  const list = readCharacters()
  const index = list.findIndex((item) => item.id === id)
  if (index === -1) throw new StudioError('not-found', '角色不存在。')
  list.splice(index, 1)
  charactersCache = list
  await writeJsonAtomic(CHARACTERS_FILE, list)
}

/* ------------------------------------------------------------------ */
/* GitHub updates (same model as dsh-image-studio)                     */
/* ------------------------------------------------------------------ */

function versionTuple(value) {
  const core = String(value || '').replace(/^v/i, '').split('-')[0]
  const parts = core.split('.').map((part) => Number.parseInt(part, 10))
  while (parts.length < 3) parts.push(0)
  return parts.map((part) => (Number.isFinite(part) ? part : 0))
}

export function compareVersions(left, right) {
  const a = versionTuple(left)
  const b = versionTuple(right)
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const delta = (a[index] || 0) - (b[index] || 0)
    if (delta !== 0) return delta
  }
  return 0
}

async function readPackageVersion() {
  try {
    const document = JSON.parse(await fs.readFile(path.join(PACKAGE_DIR, 'package.json'), 'utf8'))
    return typeof document.version === 'string' ? document.version : PACKAGE_VERSION
  } catch {
    return PACKAGE_VERSION
  }
}

function readSystemCa() {
  try {
    return tls.getCACertificates('system')
  } catch {
    return undefined
  }
}

function githubJson(url, timeoutMs = 15_000) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'dsh-video-studio' },
      ca: readSystemCa(),
      autoSelectFamily: true,
      timeout: timeoutMs,
    }, (response) => {
      let body = ''
      response.setEncoding('utf8')
      response.on('data', (chunk) => { body += chunk })
      response.on('end', () => {
        if (!response.statusCode || response.statusCode < 200 || response.statusCode >= 300) {
          reject(new Error(`GitHub HTTP ${response.statusCode || 0}`))
          return
        }
        try {
          resolve(JSON.parse(body))
        } catch {
          reject(new Error('GitHub 返回了无法解析的 JSON'))
        }
      })
      response.on('error', reject)
    })
    request.on('timeout', () => request.destroy(new Error('请求 GitHub 超时')))
    request.on('error', reject)
  })
}

async function fetchLatestRelease() {
  let release = null
  let branch = null
  let failure = null
  try {
    const payload = await githubJson(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`)
    const tag = typeof payload.tag_name === 'string' ? payload.tag_name : ''
    if (tag.replace(/^v/i, '') !== '') {
      release = { version: tag.replace(/^v/i, ''), url: payload.html_url || `https://github.com/${GITHUB_REPO}/releases/tag/${tag}` }
    }
  } catch (error) {
    failure = error
  }
  try {
    const payload = await githubJson(`https://raw.githubusercontent.com/${GITHUB_REPO}/main/package.json`)
    if (typeof payload.version !== 'string' || payload.version === '') throw new Error('package.json 没有 version')
    branch = { version: payload.version, url: `https://github.com/${GITHUB_REPO}` }
  } catch (error) {
    failure = error
  }
  if (release && branch) return compareVersions(branch.version, release.version) > 0 ? branch : release
  if (release) return release
  if (branch) return branch
  throw new StudioError('network', `检查更新失败：${failure instanceof Error ? failure.message : String(failure || 'GitHub 不可达')}`)
}

export async function getUpdateInfo() {
  const latest = await fetchLatestRelease()
  const current = await readPackageVersion()
  let gitReady = false
  try {
    await fs.access(path.join(PACKAGE_DIR, '.git'))
    gitReady = true
  } catch {
    gitReady = false
  }
  return {
    currentVersion: current,
    latestVersion: latest.version,
    hasUpdate: compareVersions(latest.version, current) > 0,
    canUpdate: gitReady,
    updateKind: gitReady ? 'git' : 'manual',
    releaseUrl: latest.url,
  }
}

async function applyUpdate() {
  const info = await getUpdateInfo()
  if (!info.hasUpdate) return { ...info, updated: false, message: `已是最新版本 v${info.currentVersion}` }
  if (!info.canUpdate) {
    throw new StudioError('bad-request', '当前插件不是从 Git 仓库安装的，无法自动更新。请从插件市场或 GitHub 重新安装。')
  }
  try {
    const status = await execFileAsync('git', ['-C', PACKAGE_DIR, 'status', '--porcelain'], { timeout: 20_000, windowsHide: true, maxBuffer: 4 * 1024 * 1024 })
    if (String(status.stdout || '').trim() !== '') {
      throw new StudioError('bad-request', '本地插件仓库有未提交改动，已停止自动更新。请先提交或备份这些改动。')
    }
    await execFileAsync('git', ['-C', PACKAGE_DIR, 'pull', '--ff-only'], { timeout: UPDATE_TIMEOUT_MS, windowsHide: true, maxBuffer: 8 * 1024 * 1024 })
  } catch (error) {
    if (error instanceof StudioError) throw error
    const detail = error && error.stderr ? String(error.stderr).trim().slice(0, 500) : (error instanceof Error ? error.message : String(error))
    throw new StudioError('upstream', `自动更新失败：${detail || 'git pull 失败'}。请稍后重试或手动 git pull。`)
  }
  const updatedVersion = await readPackageVersion()
  return {
    ...info,
    currentVersion: updatedVersion,
    updated: true,
    message: updatedVersion === info.currentVersion
      ? '代码已更新，但版本号未变化；请重启 DSH。'
      : `已从 v${info.currentVersion} 更新到 v${updatedVersion}，重启 DSH 后生效。`,
    restartRequired: true,
  }
}

/* ------------------------------------------------------------------ */
/* HTTP route handler                                                  */
/* ------------------------------------------------------------------ */

function createRouteHandler(pluginConfig, gate) {
  return async function handleRoute(req, res) {
    const rejection = gateRejection(req, gate)
    if (rejection) {
      writeHttpJson(res, rejection, { ok: false, error: { code: 'forbidden', message: '仅允许本机访问。' } })
      return
    }
    let requestUrl
    try {
      requestUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
    } catch {
      writeHttpJson(res, 400, { ok: false, error: { code: 'bad-request', message: '请求地址无效。' } })
      return
    }
    const pathname = requestUrl.pathname.slice(ROUTE_PREFIX.length) || '/'
    const origin = requestOrigin(req) || (originResolver ? originResolver() : '')
    try {
      if (req.method === 'GET' && pathname.startsWith('/presets/')) {
        const name = decodeURIComponent(pathname.slice('/presets/'.length))
        if (!/^[a-z0-9-]+\.(webp|png|svg)$/i.test(name)) {
          writeHttpJson(res, 404, { ok: false, error: { code: 'not-found', message: '预设图不存在。' } })
          return
        }
        sendFile(req, res, path.join(PRESETS_DIR, name), MIME_BY_EXT[path.extname(name).toLowerCase()])
        return
      }
      if (req.method === 'GET' && pathname === '/status') {
        const config = providerConfig()
        const credentials = readCredentials()
        loadHistory()
        writeHttpJson(res, 200, {
          ok: true,
          version: PACKAGE_VERSION,
          provider: {
            id: config.provider.id,
            label: config.provider.label,
            shortLabel: config.provider.shortLabel,
            baseUrl: config.baseUrl,
            hasKey: config.apiKey !== '',
            keyHint: maskKey(config.apiKey),
            implemented: config.provider.implemented,
          },
          providers: PROVIDERS.map((item) => {
            const slot = credentials[item.id] && typeof credentials[item.id] === 'object' ? credentials[item.id] : {}
            return {
              ...item,
              hasKey: typeof slot.apiKey === 'string' && slot.apiKey.trim() !== '',
              baseUrl: normalizeBaseUrl(slot.baseUrl || item.defaultBaseUrl),
            }
          }),
          settings: publicSettings(),
          models: modelsForStatus(cachedSniffedModels(config), readSettings().modelAliases || {}),
          counts: {
            history: [...JOBS.values()].length,
            assets: readAssets().length,
            characters: readCharacters().length,
          },
        })
        return
      }
      if (req.method === 'GET' && pathname === '/update/check') {
        writeHttpJson(res, 200, { ok: true, value: await getUpdateInfo() })
        return
      }
      if (req.method === 'POST' && pathname === '/update/apply') {
        writeHttpJson(res, 200, { ok: true, value: await applyUpdate() })
        return
      }
      if (req.method === 'GET' && pathname === '/models') {
        const config = providerConfig()
        const refresh = new URL(req.url, 'http://localhost').searchParams.get('refresh') === '1'
        const sniffed = refresh ? await sniffProviderModels(config) : cachedSniffedModels(config)
        writeHttpJson(res, 200, { ok: true, models: modelsForStatus(sniffed, readSettings().modelAliases || {}) })
        return
      }
      if (req.method === 'GET' && pathname === '/settings') {
        writeHttpJson(res, 200, { ok: true, settings: publicSettings() })
        return
      }
      if (req.method === 'POST' && pathname === '/settings') {
        const body = await readJsonBody(req, MAX_JSON_BODY_BYTES)
        const next = { ...readSettings() }
        if (typeof body.theme === 'string' && STUDIO_THEMES.includes(body.theme)) next.theme = body.theme
        if (typeof body.provider === 'string' && body.provider !== '') {
          const provider = PROVIDERS.find((item) => item.id === body.provider && item.implemented)
          if (!provider) throw new StudioError('bad-request', '该服务商暂未接入。')
          next.provider = provider.id
          if (typeof body.baseUrl !== 'string' && provider.defaultBaseUrl) next.baseUrl = provider.defaultBaseUrl
        }
        if (typeof body.baseUrl === 'string') {
          const normalized = normalizeBaseUrl(body.baseUrl)
          if (normalized === '') throw new StudioError('bad-request', 'Base URL 不是有效的 http(s) 地址。')
          next.baseUrl = normalized
        }
        if (typeof body.defaultModel === 'string' && modelById(body.defaultModel)) next.defaultModel = body.defaultModel
        if (typeof body.assetDir === 'string') next.assetDir = body.assetDir.trim()
        if (typeof body.confirmCost === 'boolean') next.confirmCost = body.confirmCost
        if (body.modelAliases && typeof body.modelAliases === 'object' && !Array.isArray(body.modelAliases)) {
          const aliases = {}
          for (const [key, value] of Object.entries(body.modelAliases).slice(0, 200)) {
            const modelId = String(key || '').trim()
            const label = String(value || '').trim()
            if (modelId !== '' && label !== '') aliases[modelId] = label.slice(0, 80)
          }
          next.modelAliases = aliases
        }
        settingsCache = next
        await writeJsonAtomic(SETTINGS_FILE, next)
        writeHttpJson(res, 200, { ok: true, settings: publicSettings() })
        return
      }
      if (req.method === 'POST' && pathname === '/credentials') {
        const body = await readJsonBody(req, MAX_JSON_BODY_BYTES)
        const providerId = typeof body.provider === 'string' ? body.provider : 'one2api'
        const provider = PROVIDERS.find((item) => item.id === providerId)
        if (!provider || !provider.implemented) throw new StudioError('bad-request', '该服务商暂未接入。')
        const apiKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : ''
        if (apiKey !== '' && (apiKey.length < 8 || apiKey.length > 512)) throw new StudioError('bad-request', 'API Key 长度不正确。')
        const baseUrl = normalizeBaseUrl(body.baseUrl || provider.defaultBaseUrl)
        if (baseUrl === '') throw new StudioError('bad-request', 'Base URL 不是有效的 http(s) 地址。')
        const creds = { ...readCredentials() }
        creds[providerId] = { ...(creds[providerId] || {}), apiKey, baseUrl }
        credentialsCache = creds
        await writeJsonAtomic(CREDENTIALS_FILE, creds)
        const settings = { ...readSettings(), provider: providerId, baseUrl }
        settingsCache = settings
        await writeJsonAtomic(SETTINGS_FILE, settings)
        writeHttpJson(res, 200, { ok: true, provider: { id: providerId, hasKey: apiKey !== '', keyHint: maskKey(apiKey), baseUrl } })
        return
      }
      if (req.method === 'POST' && pathname === '/test-connection') {
        const result = await testConnection()
        writeHttpJson(res, 200, { ok: true, ...result })
        return
      }
      if (req.method === 'GET' && pathname === '/assets') {
        const type = requestUrl.searchParams.get('type') || ''
        const tag = requestUrl.searchParams.get('tag') || ''
        const scope = requestUrl.searchParams.get('scope') || ''
        const list = readAssets()
          .filter((asset) => (scope === 'all' ? true : (asset.scope || 'library') === (scope || 'library')))
          .filter((asset) => type === '' || asset.type === type)
          .filter((asset) => tag === '' || (Array.isArray(asset.tags) && asset.tags.includes(tag)))
          .map((asset) => assetPublic(asset, origin))
        writeHttpJson(res, 200, { ok: true, assets: list, dir: assetDir() })
        return
      }
      if (req.method === 'POST' && pathname === '/assets') {
        const body = await readJsonBody(req, MAX_ASSET_UPLOAD_BYTES)
        const asset = await saveAsset(body)
        writeHttpJson(res, 200, { ok: true, asset: assetPublic(asset, origin) })
        return
      }
      if (req.method === 'POST' && pathname === '/assets/link') {
        const body = await readJsonBody(req, MAX_JSON_BODY_BYTES)
        const asset = findAsset(body.id)
        if (!asset) throw new StudioError('not-found', '素材不存在。')
        const url = typeof body.publicUrl === 'string' ? body.publicUrl.trim() : ''
        if (url !== '' && !/^https:\/\//i.test(url)) throw new StudioError('bad-request', '公开链接必须是 HTTPS 地址。')
        asset.publicUrl = url
        assetsCache = readAssets()
        await writeJsonAtomic(ASSETS_FILE, assetsCache)
        writeHttpJson(res, 200, { ok: true, asset: assetPublic(asset, origin) })
        return
      }
      if (req.method === 'POST' && pathname === '/assets/tags') {
        const body = await readJsonBody(req, MAX_JSON_BODY_BYTES)
        const asset = findAsset(body.id)
        if (!asset) throw new StudioError('not-found', '素材不存在。')
        asset.tags = Array.isArray(body.tags)
          ? body.tags.map((tag) => String(tag || '').trim()).filter(Boolean).slice(0, 10)
          : []
        assetsCache = readAssets()
        await writeJsonAtomic(ASSETS_FILE, assetsCache)
        writeHttpJson(res, 200, { ok: true, asset: assetPublic(asset, origin) })
        return
      }
      if (req.method === 'POST' && pathname === '/assets/rename') {
        const body = await readJsonBody(req, MAX_JSON_BODY_BYTES)
        const asset = findAsset(body.id)
        if (!asset) throw new StudioError('not-found', '素材不存在。')
        const name = typeof body.name === 'string' ? body.name.trim() : ''
        if (name === '') throw new StudioError('bad-request', '素材名称不能为空。')
        if (name.length > 80) throw new StudioError('bad-request', '素材名称不能超过 80 个字符。')
        asset.name = name
        assetsCache = readAssets()
        await writeJsonAtomic(ASSETS_FILE, assetsCache)
        writeHttpJson(res, 200, { ok: true, asset: assetPublic(asset, origin) })
        return
      }
      if (req.method === 'DELETE' && pathname.startsWith('/assets/')) {
        const id = decodeURIComponent(pathname.slice('/assets/'.length))
        await removeAsset(id)
        writeHttpJson(res, 200, { ok: true })
        return
      }
      if (req.method === 'GET' && pathname.startsWith('/media/')) {
        const id = decodeURIComponent(pathname.slice('/media/'.length))
        const asset = findAsset(id)
        if (!asset) {
          writeHttpJson(res, 404, { ok: false, error: { code: 'not-found', message: '素材不存在。' } })
          return
        }
        const filePath = path.join(asset.dir || assetDir(), asset.file)
        sendFile(req, res, filePath, asset.mime || MIME_BY_EXT[path.extname(filePath).toLowerCase()])
        return
      }
      if (req.method === 'GET' && pathname === '/characters') {
        const list = readCharacters().map((character) => {
          const asset = character.assetId ? findAsset(character.assetId) : null
          return {
            ...character,
            imageUrl: asset ? `${usableOrigin(origin)}${ROUTE_PREFIX}/media/${encodeURIComponent(asset.id)}` : '',
          }
        })
        writeHttpJson(res, 200, { ok: true, characters: list })
        return
      }
      if (req.method === 'POST' && pathname === '/characters') {
        const body = await readJsonBody(req, MAX_JSON_BODY_BYTES)
        const character = await saveCharacter(body)
        writeHttpJson(res, 200, { ok: true, character })
        return
      }
      if (req.method === 'DELETE' && pathname.startsWith('/characters/')) {
        const id = decodeURIComponent(pathname.slice('/characters/'.length))
        await removeCharacter(id)
        writeHttpJson(res, 200, { ok: true })
        return
      }
      if (req.method === 'GET' && pathname === '/history') {
        loadHistory()
        const list = [...JOBS.values()]
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
          .slice(0, HISTORY_LIMIT)
          .map((job) => publicJob(job, origin))
        writeHttpJson(res, 200, { ok: true, jobs: list })
        return
      }
      if (req.method === 'DELETE' && pathname.startsWith('/history/')) {
        const id = decodeURIComponent(pathname.slice('/history/'.length))
        await deleteHistoryEntry(id)
        writeHttpJson(res, 200, { ok: true, id })
        return
      }
      if (req.method === 'POST' && pathname === '/jobs') {
        const body = await readJsonBody(req, MAX_JSON_BODY_BYTES)
        const job = await submitJob(body, origin)
        writeHttpJson(res, 200, { ok: true, job })
        return
      }
      if (req.method === 'GET' && pathname.startsWith('/jobs/')) {
        const id = decodeURIComponent(pathname.slice('/jobs/'.length))
        const job = JOBS.get(id)
        if (!job) throw new StudioError('not-found', '任务不存在。')
        const updated = await pollJob(job, origin)
        writeHttpJson(res, 200, { ok: true, job: updated })
        return
      }
      if (req.method === 'DELETE' && pathname.startsWith('/jobs/')) {
        const id = decodeURIComponent(pathname.slice('/jobs/'.length))
        const job = JOBS.get(id)
        if (!job) throw new StudioError('not-found', '任务不存在。')
        const updated = await cancelJob(job, origin)
        writeHttpJson(res, 200, { ok: true, job: updated })
        return
      }
      if (req.method === 'POST' && pathname.startsWith('/outputs/') && pathname.endsWith('/clipboard')) {
        const name = decodeURIComponent(pathname.slice('/outputs/'.length, -'/clipboard'.length))
        if (!/^[A-Za-z0-9._-]+$/.test(name)) {
          writeHttpJson(res, 404, { ok: false, error: { code: 'not-found', message: '视频不存在。' } })
          return
        }
        const filePath = path.join(OUTPUT_DIR, name)
        if (!existsSync(filePath)) {
          writeHttpJson(res, 404, { ok: false, error: { code: 'not-found', message: '视频文件不存在。' } })
          return
        }
        try {
          await copyFileToSystemClipboard(filePath)
          writeHttpJson(res, 200, { ok: true })
        } catch (error) {
          writeHttpJson(res, 500, { ok: false, error: { code: 'clipboard', message: error instanceof Error ? error.message : String(error) } })
        }
        return
      }
      if (req.method === 'GET' && pathname.startsWith('/outputs/')) {
        const name = decodeURIComponent(pathname.slice('/outputs/'.length))
        if (!/^[A-Za-z0-9._-]+$/.test(name)) {
          writeHttpJson(res, 404, { ok: false, error: { code: 'not-found', message: '视频不存在。' } })
          return
        }
        sendFile(req, res, path.join(OUTPUT_DIR, name), MIME_BY_EXT[path.extname(name).toLowerCase()] || 'video/mp4')
        return
      }
      if (req.method === 'POST' && pathname === '/open-folder') {
        const dir = assetDir()
        await fs.mkdir(dir, { recursive: true })
        const opener = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open'
        try {
          const child = spawn(opener, [dir], { detached: true, stdio: 'ignore' })
          child.unref()
        } catch {
          // best effort
        }
        writeHttpJson(res, 200, { ok: true, dir })
        return
      }
      if (req.method === 'POST' && pathname === '/open-output-folder') {
        const dir = OUTPUT_DIR
        await fs.mkdir(dir, { recursive: true })
        const opener = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open'
        try {
          const child = spawn(opener, [dir], { detached: true, stdio: 'ignore' })
          child.unref()
        } catch {
          // best effort
        }
        writeHttpJson(res, 200, { ok: true, dir })
        return
      }
      writeHttpJson(res, 404, { ok: false, error: { code: 'not-found', message: '接口不存在。' } })
    } catch (error) {
      const wire = toWireError(error)
      const status = error instanceof StudioError ? statusFor(error.code) : 500
      writeHttpJson(res, status, { ok: false, error: wire })
    }
  }
}

/* ------------------------------------------------------------------ */
/* Plugin entry                                                        */
/* ------------------------------------------------------------------ */

export function apply(ctx, config = {}) {
  const pluginConfig = config !== null && typeof config === 'object' && !Array.isArray(config) ? config : {}
  originResolver = () => {
    let advertised = ''
    try {
      const webApp = ctx.get('webApp')
      advertised = webApp && typeof webApp.getAdvertisedUrl === 'function' ? usableOrigin(webApp.getAdvertisedUrl()) : ''
    } catch {
      advertised = ''
    }
    return advertised !== '' ? advertised : ctx.webServer.getOrigin()
  }
  const gate = createRequestGate(ctx, pluginConfig)
  ctx.effect(
    () => ctx.webServer.register({
      kind: 'prefix',
      path: ROUTE_PREFIX,
      handler: createRouteHandler(pluginConfig, gate),
    }),
    'video-studio: HTTP routes',
  )
}
