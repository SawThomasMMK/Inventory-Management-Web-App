<script setup>
import { ref, inject, onBeforeUnmount } from 'vue'
import { PhotoIcon } from '@heroicons/vue/24/outline'
import Button from './Button.vue'
import Input from './Input.vue'

const value = defineModel()
const picker = ref(null)
const errors = inject('fieldErrors')
const pending = ref(false)
const problem = ref('')
const link = ref(!!value.value && !value.value.startsWith('data:'))
let active = true
onBeforeUnmount(() => {
  active = false
})

function clear() {
  picker.value.setCustomValidity('')
  delete errors.value.photo
  if (!problem.value) value.value = null
  problem.value = ''
  delete errors.value.image_url
  link.value = !!value.value && !value.value.startsWith('data:')
}

async function choose(event) {
  const input = event.target
  const file = input.files[0]
  if (!file) return
  input.value = ''
  delete errors.value.image_url
  problem.value = ''
  if (file.size > 25 * 1024 * 1024) {
    problem.value = 'Choose a photo smaller than 25 MB.'
    input.setCustomValidity(problem.value)
    return
  }
  pending.value = true
  input.setCustomValidity('Wait for the photo to finish processing.')
  const url = URL.createObjectURL(file)
  try {
    if (file.type === 'image/svg+xml') throw new Error()
    const img = new Image()
    img.src = url
    await img.decode()
    if (!active) return
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 384 / Math.max(img.naturalWidth, img.naturalHeight))
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
    const context = canvas.getContext('2d')
    context.fillStyle = 'white'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(img, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.85, 0.7, 0.5, 0.32]) {
      const photo = canvas.toDataURL('image/jpeg', quality)
      if (photo.startsWith('data:image/jpeg;base64,') && photo.length <= 65535) {
        value.value = photo
        link.value = false
        return
      }
    }
    throw new Error()
  } catch {
    problem.value = 'Could not read this photo. Try a JPG, PNG or WebP file.'
  } finally {
    URL.revokeObjectURL(url)
    input.setCustomValidity(problem.value)
    pending.value = false
    if (active) delete errors.value.photo
  }
}
</script>

<template>
  <div class="grid gap-2">
    <span class="text-sm font-medium">Product photo</span>
    <div class="flex items-center gap-3">
      <div class="preview">
        <PhotoIcon class="size-7" />
        <img
          v-if="value"
          :key="value"
          :src="value"
          alt="Product preview"
          @error="$event.target.hidden = true"
        />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <input ref="picker" type="file" name="photo" accept="image/*" hidden @change="choose" />
        <Button :busy="pending" @click="picker.click()">{{
          value ? 'Change photo' : 'Choose photo'
        }}</Button>
        <button
          v-if="value || problem"
          type="button"
          class="text-sm underline"
          :disabled="pending"
          @click="clear"
        >
          {{ problem ? 'Dismiss' : 'Remove' }}
        </button>
        <button
          v-else-if="!link"
          type="button"
          class="text-sm underline"
          :disabled="pending"
          @click="link = true"
        >
          Use a link
        </button>
      </div>
    </div>
    <p v-if="problem || errors.photo" class="error-text" role="alert">
      {{ problem || errors.photo }}
    </p>
    <Input
      v-if="link"
      name="image_url"
      label="Image URL"
      v-model="value"
      placeholder="https://example.com/image.jpg"
      maxlength="255"
    />
  </div>
</template>

<style scoped>
.preview {
  position: relative;
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  flex: none;
  border-radius: 12px;
  background: var(--color-tint);
  color: var(--color-primary);
  overflow: hidden;
}
.preview img {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: white;
}
</style>
