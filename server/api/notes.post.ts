import { join } from 'node:path'
import { mkdir, writeFile } from 'node:fs/promises'

const NOTES_DIR = join(process.cwd(), 'app/content/notes')

export default defineEventHandler(async (event) => {
  const body = await readBody<{ title: string; items?: string[] }>(event)

  if (!body || typeof body.title !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Invalid body: { title } required' })
  }

  const id = crypto.randomUUID()
  const items = Array.isArray(body.items) ? body.items : []
  const note = {
    id,
    title: body.title,
    items
  }

  await mkdir(NOTES_DIR, { recursive: true })

  const filepath = join(NOTES_DIR, `${id}.json`)

  await writeFile(filepath, JSON.stringify(note, null, 2), 'utf8')

  return note
})
