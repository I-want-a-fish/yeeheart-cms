<template>
  <a-drawer
      :title="isEdit ? '编辑首页 Card' : '新增首页 Card'"
      :width="400"
      v-model:visible="visible"
      destroyOnClose
  >
    <a-form
        :model="form"
        :rules="formRules"
        layout="vertical"
        @finish="handleSubmit"
        class="space-y-4"
    >
      <!-- 标题 -->
      <a-form-item label="标题" name="title">
        <a-input v-model:value="form.title" placeholder="请输入标题" allow-clear/>
      </a-form-item>

      <!-- 副标题 -->
      <a-form-item label="副标题" name="subtitle">
        <a-input v-model:value="form.subtitle" placeholder="请输入副标题" allow-clear/>
      </a-form-item>

      <!-- 跳转路由 -->
      <a-form-item label="跳转路由" name="link">
        <a-input v-model:value="form.link" placeholder="请输入跳转路由" allow-clear/>
      </a-form-item>

      <!-- 顺序 -->
      <a-form-item label="顺序" name="sortOrder">
        <a-input-number v-model:value="form.sortOrder" :min="0" style="width: 100%"/>
      </a-form-item>

      <!-- 图片预览 -->
      <a-form-item v-if="previewUrl || getImageUrl(form.imageUrl)" label="预览图片">
        <a-image :src="previewUrl || getImageUrl(form.imageUrl)" width="200"/>
      </a-form-item>

      <!-- 图片上传 -->
      <a-form-item label="上传图片">
        <input type="file" accept="image/*" @change="handleFileChange" class="custom-uploader"/>
      </a-form-item>

      <!-- 提交 -->
      <a-form-item>
        <a-button type="primary" block html-type="submit" :loading="submitting">
          {{ submitting ? '提交中...' : '提交' }}
        </a-button>
      </a-form-item>
    </a-form>
  </a-drawer>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { message } from 'ant-design-vue'
import { createHomepageImage, updateHomepageImage } from '@/api/homepage.js'
import {getImageUrl} from "@/utils/image/imageHelper.js";

const props = defineProps({
  modelValue: Boolean,
  record: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue','saved'])

const visible = ref(props.modelValue)
const form = ref({ title:'', subtitle:'', link:'', sortOrder:0, imageUrl:'' })
const selectedFile = ref(null)
const previewUrl = ref(null)
const submitting = ref(false)

const isEdit = computed(() => !!props.record)

watch(() => props.modelValue, val => visible.value = val)
watch(visible, val => {
  emit('update:modelValue', val)
  if (val && !props.record) {
    form.value = { title:'', subtitle:'', link:'', sortOrder:0, imageUrl:'' }
    previewUrl.value = null
    selectedFile.value = null
  }
})

watch(() => props.record, rec => {
  if (rec) {
    form.value = { title: rec.title||'', subtitle: rec.subtitle||'', link: rec.link||'', sortOrder: rec.sortOrder||0, imageUrl: rec.imageUrl||'' }
    previewUrl.value = null
    selectedFile.value = null
  } else {
    form.value = { title:'', subtitle:'', link:'', sortOrder:0, imageUrl:'' }
    previewUrl.value = null
    selectedFile.value = null
  }
}, { immediate:true })

const formRules = {
  title: [{ required:true, message:'请输入标题', validator: (_, val) => val?.trim()?Promise.resolve():Promise.reject('标题不能为空') }]
}

const handleFileChange = e => {
  const file = e.target.files[0]
  if (!file) return
  if (!file.type.startsWith('image/')) { message.error('仅支持图片格式'); return }
  if (file.size > 50*1024*1024) { message.error('图片大小不能超过10MB'); return }
  selectedFile.value = file
  previewUrl.value = URL.createObjectURL(file)
}

const handleSubmit = async () => {
  if (!form.value.title.trim()) { message.error('标题不能为空'); return }
  if (!isEdit.value && !selectedFile.value) { message.error('请上传图片'); return }

  submitting.value = true
  try {
    const fd = new FormData()
    fd.append('title', form.value.title)
    fd.append('subtitle', form.value.subtitle||'')
    fd.append('link', form.value.link||'')
    fd.append('sortOrder', form.value.sortOrder||0)
    if (selectedFile.value) fd.append('image', selectedFile.value)

    const data = isEdit.value
        ? (await updateHomepageImage(props.record.id, fd)).data
        : (await createHomepageImage(fd)).data

    message.success('保存成功')
    emit('saved', data)
    visible.value = false
  } catch(err) {
    message.error('提交失败: '+(err.response?.data?.message||err.message))
  } finally { submitting.value=false }
}
</script>

<style scoped>
.custom-uploader { display:block; width:100%; cursor:pointer; }
</style>