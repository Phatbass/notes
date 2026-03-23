import {join} from 'node:path'
import {readdir, readFile, writeFile} from 'node:fs/promises'

const NOTES_DIR = join(process.cwd(), 'app/content/notes')

interface NotePayload {
    id: string
    title: string
    items: string[]
}

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id')

    if (!id) {
        throw createError({statusCode: 400, statusMessage: 'Missing note id'})
    }

    const body = await readBody<{ title: string; items: string[] }>(event)

    if (!body || typeof body.title !== 'string' || !Array.isArray(body.items)) {
        throw createError({statusCode: 400, statusMessage: 'Invalid body: { title, items } required'})
    }

    const files = await readdir(NOTES_DIR).catch(() => [] as string[])
    const jsonFiles = files.filter((f: string) => f.endsWith('.json'))

    let targetPath: string | null = null

    for (const name of jsonFiles) {
        const filepath = join(NOTES_DIR, name)

        try {
            const raw = await readFile(filepath, 'utf8')
            const currentNotesItem = JSON.parse(raw) as NotePayload

            if (currentNotesItem && currentNotesItem.id === id) {
                targetPath = filepath
                break
            }
        } catch {
            // skip invalid files
        }
    }

    if (!targetPath) {
        targetPath = join(NOTES_DIR, `${id}.json`)
    }

    const content = JSON.stringify(
        {
            id, title:
            body.title,
            items: body.items
        },
        null,
        2
    )

    await writeFile(targetPath, content, 'utf8')

    return {id, title: body.title, items: body.items}
})
