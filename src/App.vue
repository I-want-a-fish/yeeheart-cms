<template>
  <div>
    <!-- 路由 Loading -->
    <LoadingSpinner v-if="isRouteLoading" :minDuration="300" />
    <!-- 主体 -->
    <router-view v-else v-slot="{ Component, route }">
      <component :is="Component" :key="route.fullPath" />
    </router-view>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ref, onErrorCaptured } from 'vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'


const router = useRouter()

const isRouteLoading = ref(false)


/* 路由 loading 处理 */
router.beforeEach(() => {
  isRouteLoading.value = true
})

router.afterEach(() => {
  isRouteLoading.value = false
})

router.onError((error) => {
  console.error('路由错误:', error)
  isRouteLoading.value = false
})
</script>