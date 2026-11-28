import { promises as fs } from 'node:fs'

const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
let factory = null
let registrations = []

const documentStub = {
  getElementById: () => null,
  createElement: () => ({ id: '', textContent: '' }),
  head: { appendChild: () => {} },
}

const React = {
  Fragment: Symbol('Fragment'),
  createElement: (type, props, ...children) => ({ type, props: { ...(props || {}), children: children.length <= 1 ? children[0] : children } }),
  useState: (initial) => [typeof initial === 'function' ? initial() : initial, () => {}],
  useEffect: () => {},
  useMemo: (factory) => factory(),
  useCallback: (fn) => fn,
  useRef: (initial) => ({ current: initial }),
  Component: class Component {
    constructor(props) { this.props = props; this.state = {} }
    setState() {}
  },
}

const sandbox = {
  window: {
    __ModuleLoader__: { load: (definition) => { factory = definition.factory } },
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    setTimeout: () => 0,
    clearTimeout: () => {},
    confirm: () => true,
    open: () => {},
    location: { reload: () => {} },
  },
  document: documentStub,
  console,
  fetch: async () => { throw new Error('fetch must not run during render') },
  URL,
  Date,
  Math,
  Number,
  String,
  Array,
  Object,
  JSON,
  Promise,
  Set,
  Map,
}

const vm = await import('node:vm')
vm.createContext(sandbox)
vm.runInContext(source, sandbox, { filename: 'client.js' })

const moduleExports = factory((name) => {
  if (name === 'react') return React
  throw new Error(`unexpected require ${name}`)
})

const ctx = {
  inject: (deps, callback) => callback({
    slots: {
      inject: (name, register) => register(),
      register: (config, component) => { registrations.push({ config, component }); return () => {} },
    },
  }),
}

moduleExports.apply(ctx)
console.log('registrations', registrations.map((item) => item.config.name + ':' + (item.config.key || item.config.id)).join(', '))

const main = registrations.find((item) => item.config.name === 'main')
const tree = main.component({})

function textOf(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join(' ')
  if (node.type === React.Fragment) return textOf(node.props.children)
  if (typeof node.type === 'function') {
    if (node.type.prototype && typeof node.type.prototype.render === 'function') {
      return textOf(new node.type(node.props).render())
    }
    return textOf(node.type(node.props))
  }
  const children = node.props ? node.props.children : null
  return [node.type, textOf(children)].join(' ')
}

const text = textOf(tree)
for (const expected of ['视频工作台', '首尾帧', '图生视频', '全能参考', '文生视频', '提示词', '提示词库', '生成视频']) {
  if (!text.includes(expected)) throw new Error(`missing text: ${expected}`)
}
console.log('CLIENT RENDER OK', text.length)
