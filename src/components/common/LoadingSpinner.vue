<template>
  <div v-if="visible" class="overlay">
    <div class="loader" />
  </div>
</template>

<script setup>
import {ref, watch, onUnmounted} from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  minDuration: {
    type: Number,
    default: 400
  }
})

const visible = ref(false)

let startTime = 0
let hideTimer = null

watch(
    () => props.show,
    (val) => {
      if (val) {
        visible.value = true
        startTime = Date.now()
      } else {
        const elapsed = Date.now() - startTime
        const remaining = props.minDuration - elapsed

        if (remaining > 0) {
          clearTimeout(hideTimer)
          hideTimer = setTimeout(() => {
            visible.value = false
          }, remaining)
        } else {
          visible.value = false
        }
      }
    },
    {immediate: true}
)

onUnmounted(() => {
  clearTimeout(hideTimer)
})
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.7);
}

@media (prefers-color-scheme: dark) {
  .overlay {
    background-color: rgba(0, 0, 0, 0.7);
  }
}

.loader {
  width: 48px;
  height: 48px;
  border: 6px solid #ccc;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>