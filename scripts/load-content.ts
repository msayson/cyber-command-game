import path from 'node:path'
import { runnerImport } from 'vite'

type Content = typeof import('../src/content')

/** Loads the game's content outside the app. It goes through Vite because events are found with import.meta.glob. */
export async function loadContent(root = process.cwd()): Promise<Content> {
  const { module } = await runnerImport<Content>(path.join(root, 'src/content/index.ts'), {
    root,
    configFile: false,
    logLevel: 'error',
  })
  return module
}
