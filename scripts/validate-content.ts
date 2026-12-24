import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { eventSchema } from '../src/content/schema'

const eventsDirectory = path.resolve('src/content/events')

async function validateContent(): Promise<void> {
  const filenames = (await readdir(eventsDirectory)).filter((filename) => filename.endsWith('.json'))

  if (filenames.length === 0) {
    throw new Error(`No event JSON files found in ${eventsDirectory}`)
  }

  for (const filename of filenames) {
    const filePath = path.join(eventsDirectory, filename)
    const source = await readFile(filePath, 'utf8')
    const json: unknown = JSON.parse(source)
    const result = eventSchema.safeParse(json)

    if (!result.success) {
      console.error(`Invalid event file: ${filePath}`)
      console.error(result.error.issues)
      process.exitCode = 1
    }
  }

  if (!process.exitCode) {
    console.log(`Validated ${filenames.length} event file(s).`)
  }
}

validateContent().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
