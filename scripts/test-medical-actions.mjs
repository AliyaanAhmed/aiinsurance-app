import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { build } from 'esbuild'

const require = createRequire(import.meta.url)
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const bundle = await build({
  stdin: { contents: `export { MedicalUnderwritingAction } from './src/features/inquiry-detail/components/health/MedicalUnderwritingAction'; export { MedicalEditingContext } from './src/features/inquiry-detail/components/health/MedicalEditingContext';`, resolveDir: process.cwd() },
  bundle: true, platform: 'node', format: 'cjs', write: false, jsx: 'automatic', external: ['react', 'react/jsx-runtime'],
  plugins: [{ name: 'capture-action-controls', setup(build) {
    build.onResolve({ filter: /components\/ui\/(Select|Button)$/ }, (args) => ({ path: args.path, namespace: 'action-control-double' }))
    build.onLoad({ filter: /.*/, namespace: 'action-control-double' }, ({ path }) => ({ contents: path.endsWith('/Select')
      ? `export function Select(props) { globalThis.__actionControls[props['aria-label']] = props; return null }`
      : `export function Button(props) { globalThis.__actionButton = props; return null }`, loader: 'js' }))
  } }],
})
const module = { exports: {} }
new Function('module', 'exports', 'require', bundle.outputFiles[0].text)(module, module.exports, require)
const { MedicalUnderwritingAction, MedicalEditingContext } = module.exports

const calls = []
const props = {
  action: '', subAction: '', editing: false, busy: false,
  onAction: (value) => calls.push(['action', value]), onSubAction: (value) => calls.push(['sub', value]),
  onEdit: () => calls.push(['edit']), onSave: () => calls.push(['save']),
}
function render(overrides = {}, editor) {
  globalThis.__actionControls = {}
  const node = React.createElement(MedicalUnderwritingAction, { ...props, ...overrides })
  renderToStaticMarkup(editor ? React.createElement(MedicalEditingContext.Provider, { value: editor }, node) : node)
  return globalThis.__actionControls
}
let controls = render()
assert.equal(controls['Underwriting action status'].disabled, false, 'Action must open before Edit Inquiry is clicked')
assert.equal(controls['Underwriting sub action'].disabled, true, 'Sub-action needs an action first')
for (const control of Object.values(controls)) {
  assert.ok(control.options.every((option) => option.value !== ''), 'Radix items cannot use empty placeholder values')
}
controls['Underwriting action status'].onValueChange('2')
assert.deepEqual(calls.splice(0), [['edit'], ['action', '2']], 'Direct selection must enter edit mode and preserve the numeric action code')
controls['Underwriting action status'].onValueChange('none')
assert.deepEqual(calls.splice(0), [['edit'], ['action', '']], 'UI placeholder must never become a backend action code')
controls = render({ action: '2', subAction: '4', editing: true })
assert.equal(controls['Underwriting sub action'].disabled, false)
assert.ok(controls['Underwriting sub action'].options.some((option) => option.value === '4'))
controls['Underwriting sub action'].onValueChange('7')
globalThis.__actionButton.onClick()
assert.deepEqual(calls.splice(0), [['sub', '7'], ['save']], 'Save Action must call the persistence handler')
controls = render({ editing: true, busy: true, action: '2' })
assert.equal(controls['Underwriting action status'].disabled, true)
assert.equal(controls['Underwriting sub action'].disabled, true)
assert.equal(globalThis.__actionButton.disabled, true)
const drafts = []
const statusKey = 'record.aur_underwriter_action_status', subKey = 'record.aur_underwriter_sub_action'
const editor = {
  enabled: true, values: { record: { aur_underwriter_action_status: 2, aur_underwriter_sub_action: 4 } },
  bindings: { [statusKey]: { key: statusKey }, [subKey]: { key: subKey } },
  change: (binding, value) => drafts.push([binding.key, value]),
}
controls = render({}, editor)
assert.equal(controls['Underwriting action status'].value, '2', 'Shared draft must remain visible after switching tabs')
controls['Underwriting action status'].onValueChange('3')
assert.deepEqual(drafts.splice(0), [[statusKey, 3], [subKey, null]], 'Changing action must clear its old dependent sub-action')
controls['Underwriting sub action'].onValueChange('none')
assert.deepEqual(drafts, [[subKey, null]], 'Clearing a sub-action must save null, not a UI placeholder')
console.log('Medical actions: direct editing, valid dropdown items, dependent choices, clearing, shared drafts, busy state and save routing passed.')
