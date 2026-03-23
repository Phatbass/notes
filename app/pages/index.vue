<template>
  <div class="container is-fluid py-5">
    <h1 class="title">Notes</h1>

    <div class="field has-addons mb-5">
      <div class="control is-expanded">
        <input
          v-model="newTitle"
          class="input"
          type="text"
          placeholder="Note title"
          @keyup.enter="addNote"
        />
      </div>
      <div class="control">
        <button class="button is-primary" :disabled="!newTitle.trim()" @click="addNote">
          Add note
        </button>
      </div>
    </div>

    <div v-if="pending" class="content">
      <p>Loading…</p>
    </div>

    <div v-else-if="notes.length === 0" class="content">
      <p class="has-text-grey">No notes yet. Create one above.</p>
    </div>

    <div v-else class="columns is-multiline">
      <div v-for="note in notes" :key="note.id" class="column is-half-tablet is-one-third-desktop">
        <div class="box">
          <NuxtLink :to="`/note/${note.id}`" class="is-block mb-2">
            <strong>{{ note.title || 'Untitled' }}</strong>
          </NuxtLink>
          <p class="has-text-grey is-size-7">{{ note.items.length }} items</p>
          <button
            class="button is-small is-danger is-light mt-2"
            @click.stop="removeNote(note.id)"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const newTitle = ref('')

interface NotePayload {
  id: string
  title: string
  items: string[]
}

const { data: notesList, pending, refresh } = await useAsyncData<NotePayload[]>(
  'notes-list',
  () => $fetch<NotePayload[]>('/api/notes')
)

console.log(notesList.value)

const notes = computed(() => notesList.value ?? [])

async function addNote() {
  const title = newTitle.value.trim()
  if (!title) {
    return
  }
  const note = await $fetch<{ id: string }>('/api/notes', {
    method: 'POST',
    body: { title, items: [] },
  })
  newTitle.value = ''
  await refresh()
  router.push(`/note/${note.id}`)
}

async function removeNote(id: string) {
  await $fetch(`/api/notes/${encodeURIComponent(id)}`, { method: 'DELETE' })
  await refresh()
}
</script>
