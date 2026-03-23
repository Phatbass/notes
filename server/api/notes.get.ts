import {join} from 'node:path'
import {readdir, readFile} from 'node:fs/promises'

const NOTES_DIR = join(process.cwd(), 'app/content/notes')

export interface NotePayload {
    id: string
    title: string
    items: string[]
}

export default defineEventHandler(async () => {
    const files = await readdir(NOTES_DIR).catch(() => [] as string[])
    const jsonFiles = files.filter((f: string) => f.endsWith('.json'))

    const notes: NotePayload[] = []

    for (const name of jsonFiles) {
        const filepath = join(NOTES_DIR, name)

        try {
            const fileData = await readFile(filepath, 'utf8')
            const currentNotesItem = <NotePayload>JSON.parse(fileData) as Partial<NotePayload>

            if (
                currentNotesItem
                && typeof currentNotesItem.id === 'string'
                && typeof currentNotesItem.title === 'string'
                && Array.isArray(currentNotesItem.items)
                && currentNotesItem.items.every((item) => typeof item === 'string')
            ) {
                notes.push({
                    id: currentNotesItem.id,
                    title: currentNotesItem.title,
                    items: currentNotesItem.items
                })
            }
        } catch {
            // ignore invalid files
        }
    }

    return notes
})
