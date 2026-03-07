<template>
  <a-drawer
      :title="isEdit ? '编辑画作' : '新增画作'"
      :width="600"
      v-model:visible="visible"
      destroyOnClose
  >
    <a-form
        :model="artwork"
        :rules="formRules"
        @finish="handleSubmit"
        layout="vertical"
        class="space-y-4"
    >
      <!-- 画作名称 -->
      <a-form-item label="画作名称" name="title">
        <a-input
            v-model:value="artwork.title"
            placeholder="请输入画作名称"
            allow-clear
        />
      </a-form-item>

      <!-- 系列 -->
      <a-form-item label="系列" name="series">
        <a-input
            v-model:value="artwork.series"
            placeholder="请输入画作系列"
            allow-clear
        />
      </a-form-item>

      <!-- 年份 -->
      <a-form-item label="年份" name="year">
        <a-input-number
            v-model:value="artwork.year"
            :min="1900"
            :max="new Date().getFullYear() + 1"
            :formatter="value => `${value}`.replace(/[^0-9]/g, '')"
            style="width: 100%"
        />
      </a-form-item>

      <!-- 图片预览 -->
      <a-form-item v-if="displayImageUrl" :label="isEdit ? '封面图片' : '预览图片'">
        <div class="image-preview-container">
          <a-image
              :src="displayImageUrl"
              :width="200"
              :height="200"
              class="preview-image"
              :preview="{
                src: displayImageUrl,
                mask: false
              }"
          >
            <template #placeholder>
              <div class="image-placeholder">图片加载中...</div>
            </template>
          </a-image>
        </div>
      </a-form-item>

      <!-- 图片上传 -->
      <a-form-item :label="isEdit ? '更换图片' : '上传图片'">
        <input
            type="file"
            accept="image/*"
            @change="handleFileChange"
            class="custom-uploader"
        />
      </a-form-item>

      <!-- 提交按钮 -->
      <a-form-item>
        <a-button
            type="primary"
            block
            html-type="submit"
            :loading="submitting"
        >
          {{ submitting ? '提交中...' : '提交' }}
        </a-button>
      </a-form-item>
    </a-form>
  </a-drawer>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue';
import { message } from 'ant-design-vue';
import { fetchArtworkById, createArtwork, updateArtwork } from '@/api/artworks';
import { getImageUrl } from '@/utils/image/imageHelper.js'


const props = defineProps({
  modelValue: Boolean,
  record: { type: Object, default: null } // 直接传整个画作对象
})
const emit = defineEmits(['update:modelValue','saved'])

const visible = ref(props.modelValue)

// 当 visible 改变，通知父组件
watch(visible, val => emit('update:modelValue', val))
watch(() => props.modelValue, val => visible.value = val)

// 表单数据
const artwork = ref({
  title: '',
  series: '',
  year: new Date().getFullYear(),
  imageUrl: ''
})
const selectedFile = ref(null)
const previewImageUrl = ref(null)
const submitting = ref(false)

// 编辑模式判断
const isEdit = computed(() => !!props.recordId)
const displayImageUrl = computed(() =>
    previewImageUrl.value || (artwork.value.imageUrl ? getImageUrl(artwork.value.imageUrl) : '')
)

// 文件处理
const handleFileChange = (e) => {
  const file = e.target.files[0]
  if (!file) return
  try {
    if (!file.type.startsWith('image/')) throw new Error('仅支持图片格式')
    if (file.size > 50*1024*1024) throw new Error('图片大小不能超过10MB')

    selectedFile.value = file
    previewImageUrl.value = URL.createObjectURL(file)
  } catch (err) {
    message.error(err.message)
    e.target.value = ''
  }
}

// fetch 数据
const fetchArtwork = async () => {
  if (!props.recordId) return
  try {
    const { data } = await fetchArtworkById(props.recordId)
    artwork.value = data
    selectedFile.value = null
    previewImageUrl.value = null
  } catch (err) {
    message.error('数据加载失败: ' + err.message)
  }
}

// watch recordId 或 visible 打开时刷新表单
watch(() => props.record, rec => {
  if (rec) {
    artwork.value = { ...rec } // 编辑模式回显
    previewImageUrl.value = null
    selectedFile.value = null
  } else {
    artwork.value = { title:'', series:'', year:new Date().getFullYear(), imageUrl:'' }
    previewImageUrl.value = null
    selectedFile.value = null
  }
}, { immediate: true })

// 表单提交
const handleSubmit = async () => {
  submitting.value = true
  try {
    const formData = new FormData()
    formData.append('title', artwork.value.title)
    formData.append('series', artwork.value.series)
    formData.append('year', artwork.value.year.toString())
    if (selectedFile.value) formData.append('image', selectedFile.value)

    const { data } = isEdit.value
        ? await updateArtwork(props.recordId, formData)
        : await createArtwork(formData)

    message.success(`${isEdit.value ? '更新' : '新增'}成功`)
    emit('saved', data)

    // 新增成功后重置
    if (!isEdit.value) {
      artwork.value = { title:'', series:'', year:new Date().getFullYear(), imageUrl:'' }
      previewImageUrl.value = null
      selectedFile.value = null
    }

    visible.value = false
  } catch (err) {
    const msg = err.response?.data?.message || err.message
    message.error(`提交失败: ${msg}`)
  } finally {
    submitting.value = false
  }
}

// 回收 URL.createObjectURL
onUnmounted(() => {
  if (previewImageUrl.value) URL.revokeObjectURL(previewImageUrl.value)
})
</script>

<style scoped>
.image-preview-container {
  width: 200px;
  height: 200px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}
.preview-image :deep(.ant-image-img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.3s;
}
.preview-image:hover :deep(.ant-image-img) {
  transform: scale(1.05);
}
.image-placeholder {
  display:flex; align-items:center; justify-content:center;
  width:100%; height:100%;
}
.custom-uploader { display:block; width:100%; cursor:pointer; }
</style>