// tsc doesn't know Svelte components. They are compiled in the app that uses
// them, so they only need plain JavaScript in their script, and types.
import {
  mkdtemp,
  mkdir,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { emitDts } from 'svelte2tsx'
import ts from 'typescript'

const require = createRequire(import.meta.url)
const src = 'src/svelte'
const dist = 'dist/svelte'

const toJs = (script) =>
  ts.transpileModule(script, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      verbatimModuleSyntax: true,
      rewriteRelativeImportExtensions: true,
    },
  }).outputText

const types = await mkdtemp('dist-types-')
try {
  await emitDts({
    libRoot: 'src',
    declarationDir: types,
    svelteShimsPath: require.resolve('svelte2tsx/svelte-shims-v4.d.ts'),
    tsconfig: resolve('tsconfig.build.json'),
  })
  await mkdir(dist, { recursive: true })
  const files = await readdir(src)
  await Promise.all(
    files
      .filter((file) => file.endsWith('.svelte'))
      .map(async (file) => {
        const source = await readFile(join(src, file), 'utf8')
        await writeFile(
          join(dist, file),
          source.replace(
            /<script lang="ts">([^]*?)<\/script>/,
            (_, script) => `<script>\n${toJs(script)}</script>`
          )
        )
        const declaration = `${file}.d.ts`
        await writeFile(
          join(dist, declaration),
          await readFile(join(types, 'svelte', declaration))
        )
      })
  )
} finally {
  await rm(types, { recursive: true })
}
