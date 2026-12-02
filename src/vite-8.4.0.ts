import type { Plugin } from 'vite-8.4.0'

// A plugin with a `load` hook in function form and a `transform` hook in object form.
const plugin: Plugin = {
  name: 'example',
  load(id) {
    if (id === '\0virtual:example') return 'export default 1'
  },
  transform: {
    handler(code) {
      return code.replace('__VALUE__', '1')
    },
  },
}

// A plugin unit test, or a tool that runs a module through a plugin,
// calls the hooks directly without the `options` argument.
const { load, transform } = plugin
if (typeof load === 'function') load.call({} as never, '\0virtual:example')
if (typeof transform === 'object') transform.handler.call({} as never, 'export default __VALUE__', '/src/a.ts')
