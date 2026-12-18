import { build } from 'esbuild'
import { resolve } from 'node:path'

const source = resolve(process.argv[2] ?? '../health-insurance', 'src/features/broker-portal/services/brokerAiSnapshot.ts')
await build({
  entryPoints: [source], bundle: true, format: 'esm', platform: 'browser', target: 'es2022',
  outfile: 'src/features/inquiry-detail/utils/medicalAiSnapshot.generated.js',
  banner: { js: '// Generated from health-insurance brokerAiSnapshot.ts. Rebuild with scripts/sync-medical-ai.mjs.' },
})
