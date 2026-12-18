// Copies files from the repository root (e.g. LICENSE) into the
// package being packed, as npm only publishes the ones in the package directory.
import { copyFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')

for (const file of process.argv.slice(2)) {
  copyFileSync(resolve(root, file), resolve(process.cwd(), basename(file)))
}
