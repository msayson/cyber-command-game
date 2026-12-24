import { loadContent } from './load-content'
import { buildReport, formatReport, targets } from './report'

const games = Number(process.argv[2] ?? 10_000)
const { events, contentVersion } = await loadContent()
const report = buildReport(events, contentVersion, games)
console.log(`${events.length} events, content version ${contentVersion}, ${games} games per strategy.\n`)
console.log(formatReport(report))
if (targets(report).some((target) => !target.met)) process.exitCode = 1
