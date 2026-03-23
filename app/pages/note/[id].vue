<template>
  <div class="container is-fluid py-5">
    <NuxtLink to="/" class="mb-4 is-inline-block">&larr; Back to notes</NuxtLink>

    <div v-if="pending" class="content">
      <p>Loading…</p>
    </div>

    <div v-else-if="!currentNotesItem" class="content">
      <p>Note not found.</p>
    </div>

    <template v-else>
      <div class="field mb-4">
        <label class="label">Title</label>
        <div class="control">
          <input
            v-model="title"
            class="input"
            type="text"
            placeholder="Note title"
          />
        </div>
      </div>

      <div class="field">
        <label class="label">Items</label>
        <div v-for="(item, i) in items" :key="i" class="field has-addons mb-2">
          <div class="control is-expanded">
            <input
              v-model="items[i]"
              class="input"
              type="text"
              placeholder="Item"
            />
          </div>
          <div class="control">
            <button class="button is-danger" @click="removeItem(i)">Remove</button>
          </div>
        </div>
        <button class="button is-info is-light" @click="addItem">Add item</button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const id = route.params.id as string

interface NotePayload {
  id: string
  title: string
  items: string[]
}

const { data: currentNotesItem, pending, refresh } = await useAsyncData<NotePayload | null>(
  `note-${id}`,
  async () => {
    try {
      return await $fetch<NotePayload>(`/api/notes/${encodeURIComponent(id)}`)
    } catch {
      return null
    }
  }
)

const title = ref('')
const items = ref<string[]>([])

watch(
  currentNotesItem,
  (notesItem) => {
    if (notesItem) {
      title.value = notesItem.title
      items.value = [...notesItem.items]
    }
  },
  { immediate: true }
)

async function addItem() {
  items.value = [...items.value, '']
  await save()
}

async function removeItem(index: number) {
  items.value = items.value.filter((_, itemsIndex) => itemsIndex !== index)
  await save()
}

async function save() {
  await $fetch(`/api/notes/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: { title: title.value, items: items.value },
  })
  await refresh()
  await refreshNuxtData('notes-list')
}
</script>
