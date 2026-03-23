import { defineContentConfig, defineCollection, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    notes: defineCollection({
      type: 'data',
      source: {
        include: 'notes/**.json',
        cwd: '~~/app/content',
      },
      schema: z.object({
        id: z.string(),
        title: z.string(),
        items: z.array(z.string()),
      }),
    }),
  },
})
