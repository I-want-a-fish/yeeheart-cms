<template>
  <div class="p-4" ref="pageContainer">

    <h2 class="text-2xl font-bold mb-4">首页 Card 配置</h2>

    <a-button type="primary" @click="openDrawer()">新增 Card</a-button>

    <a-table
        :columns="columns"
        :data-source="cards"
        row-key="id"
        bordered
        class="mt-4"
        :scroll="{ y: 600 }"
    >
      <template #bodyCell="{ column, record }">

        <!-- 背景 -->
        <template v-if="column.key==='bg'">
          <a-image
              :width="120"
              :src="getImageUrl(record.thumbnailUrl)"
              :preview="{ src: getImageUrl(record.imageUrl) }"
              class="rounded object-cover"
          >
            <template #previewMask>
              <span class="text-white text-sm">点击查看大图</span>
            </template>
          </a-image>
        </template>

        <!-- 顺序 -->
        <template v-if="column.key==='order'">
          <a-input-number
              v-model:value="record.sortOrder"
              @change="updateOrder(record)"
          />
        </template>

        <!-- 操作 -->
        <template v-if="column.key==='action'">
          <a @click="openDrawer(record)">编辑</a>
          <a-divider type="vertical"/>
          <a-popconfirm title="确定删除？" @confirm="remove(record.id)">
            <a class="text-red-500">删除</a>
          </a-popconfirm>
        </template>

      </template>
    </a-table>

    <!-- 抽屉组件 -->
    <HomepageCardDrawer
        v-model:visible="drawerVisible"
        :record="currentRecord"
        @saved="handleSaved"
    />
  </div>
</template>

<script setup>


defineOptions({
  name: 'HomepageCardList'
})



import { ref, onMounted, nextTick, onUnmounted  } from 'vue'
import { message } from 'ant-design-vue'
import { fetchHomepageImages, deleteHomepageImage, updateHomepageImage } from '@/api/homepage.js'
import HomepageCardDrawer from './HomepageCardDrawer.vue'
import {getImageUrl} from "@/utils/image/imageHelper.js";

const cards = ref([])
const drawerVisible = ref(false)
const currentRecord = ref(null)

const columns = [
  { title: '背景', key: 'bg' },
  { title: '标题', dataIndex: 'title' },
  { title: '副标题', dataIndex: 'subtitle' },
  { title: '跳转路由', dataIndex: 'link' },
  { title: '顺序', key: 'order' },
  { title: '操作', key: 'action' }
]



const pageContainer = ref(null)
const tableHeight = ref(500)

const calcTableHeight = () => {
  if (!pageContainer.value) return

  const containerHeight =
      pageContainer.value.clientHeight

  // 页面顶部标题 + 按钮高度（经验值）
  const offset = 160

  tableHeight.value =
      containerHeight - offset
}


onMounted(async () => {
  await nextTick()
  calcTableHeight()

  window.addEventListener('resize', calcTableHeight)
})


onUnmounted(() => {
  window.removeEventListener('resize', calcTableHeight)
})

// 加载数据
const loadData = async () => {
  try {
    const res = await fetchHomepageImages()
    cards.value = res.data
  } catch (err) {
    message.error('加载失败: ' + (err.response?.data?.message || err.message))
  }
}

// 更新顺序
const updateOrder = async (record) => {
  try {
    const fd = new FormData()
    fd.append('sortOrder', record.sortOrder)
    await updateHomepageImage(record.id, fd)
    message.success('顺序更新成功')
    loadData()
  } catch (err) {
    message.error('更新失败: ' + (err.response?.data?.message || err.message))
  }
}

// 删除
const remove = async (id) => {
  try {
    await deleteHomepageImage(id)
    message.success('删除成功')
    loadData()
  } catch (err) {
    message.error('删除失败: ' + (err.response?.data?.message || err.message))
  }
}

// 打开抽屉（新增/编辑）
const openDrawer = (record = null) => {
  currentRecord.value = record
  drawerVisible.value = true
}

// 新增或编辑成功回调
const handleSaved = (data) => {
  message.success('保存成功')
  drawerVisible.value = false
  loadData()
}

onMounted(loadData)
</script>