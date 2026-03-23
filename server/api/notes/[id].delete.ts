import { join } from 'node:path'
import { readdir, readFile, unlink } from 'node:fs/promises'

const NOTES_DIR = join(process.cwd(), 'app/content/notes')

interface NotePayload {
  id: string
}

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing note id' })
  }

  const files = await readdir(NOTES_DIR).catch(() => [] as string[])
  const jsonFiles = files.filter((f: string) => f.endsWith('.json'))

  for (const name of jsonFiles) {
    const filepath = join(NOTES_DIR, name)
    
    try {
      const fileData = await readFile(filepath, 'utf8')
      const currentNotesItem = JSON.parse(fileData) as NotePayload
      
      if (currentNotesItem && currentNotesItem.id === id) {
        await unlink(filepath)
        return {
          ok: true
        }
      }
    } catch {
      // skip
    }
  }

  throw createError({ statusCode: 404, statusMessage: 'Note not found' })
})
