import { loadContent } from './load-content'

const { events, contentVersion } = await loadContent()
console.log(`Loaded ${events.length} events, content version ${contentVersion}. Balance bots arrive in Phase 2.`)
