import {join} from 'node:path'
import {readdir, readFile} from 'node:fs/promises'

const NOTES_DIR = join(process.cwd(), 'app/content/notes')

export interface NotePayload {
    id: string
    title: string
    items: string[]
}

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id')

    if (!id) {
        throw createError({statusCode: 400, statusMessage: 'Missing note id'})
    }

    const files = await readdir(NOTES_DIR).catch(() => [] as string[])
    const jsonFiles = files.filter((f: string) => f.endsWith('.json'))

    for (const name of jsonFiles) {
        const filepath = join(NOTES_DIR, name)

        try {
            const fileData = await readFile(filepath, 'utf8')
            const currentNotesItem = JSON.parse(fileData) as Partial<NotePayload>

            if (
                currentNotesItem
                && typeof currentNotesItem.id === 'string'
                && currentNotesItem.id === id
                && typeof currentNotesItem.title === 'string'
                && Array.isArray(currentNotesItem.items)
                && currentNotesItem.items.every((item) => typeof item === 'string')
            ) {
                return {
                    id: currentNotesItem.id,
                    title: currentNotesItem.title,
                    items: currentNotesItem.items
                }
            }
        } catch {
            // ignore invalid files
        }
    }

    throw createError({statusCode: 404, statusMessage: 'Note not found'})
})

