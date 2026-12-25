import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages serves the build from /<repo name>/; the dev server stays at /.
  base: command === 'build' || isPreview ? '/cyber-command-game/' : '/',
  plugins: [react()],
  test: { include: ['tests/rules/**/*.test.ts'] },
}))
