<template>
  <div class="p-4">

    <h2 class="text-2xl font-bold">画作管理</h2>

    <!-- 新增画作按钮 -->
    <a-button
        type="primary"
        class="mb-4"
        @click="openDrawer(null)"
    >
      <PlusOutlined />
      <span>新增画作</span>
    </a-button>

    <!-- 新增设置主推系列区域 -->
    <div class="flex items-center gap-2 mb-4">
      <a-select
          v-model:value="selectedSeries"
          placeholder="选择主推系列"
          style="width: 200px"
          :options="seriesList"
          :loading="seriesLoading"
      ></a-select>
      <a-button
          type="primary"
          @click="setFeaturedSeriesHandler"
          :loading="settingLoading"
      >
        设为当前展览
      </a-button>
    </div>

    <!-- 加载状态 -->
    <a-skeleton v-if="loading" active :paragraph="{ rows: 6 }" />

    <!-- 数据表格 -->
    <a-table
        v-else
        :columns="columns"
        :data-source="artworks"
        :pagination="pagination"
        :row-key="record => record._id"
        :loading="loading"
        bordered
        @change="handleTableChange"
    >
      <!-- 封面图列 -->
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'cover'">
          <div class="w-20 h-20 flex items-center justify-center">
            <a-image
                :width="80"
                :src="getImageUrl(record.thumbnailUrl)"
                :preview="{ src: getImageUrl(record.imageUrl) }"
                class="rounded object-cover"
            >
              <template #previewMask>
                <span class="text-white text-sm">点击查看大图</span>
              </template>
            </a-image>
          </div>
        </template>

        <!-- 操作列 -->
        <template v-else-if="column.key === 'action'">
          <a class="text-blue-600 cursor-pointer" @click="openDrawer(record)">
            编辑
          </a>
          <a-divider type="vertical" />
          <a-popconfirm
              title="确定要删除这幅画作吗？"
              ok-text="是"
              cancel-text="否"
              @confirm="handleDelete(record._id)"
          >
            <a class="text-red-500 cursor-pointer">删除</a>
          </a-popconfirm>
        </template>
      </template>
    </a-table>

    <!-- 抽屉 -->
    <ArtworksDrawer
        v-model:visible="drawerVisible"
        :record="drawerRecord"
        @saved="onDrawerSaved"
    />
  </div>
</template>

<script setup>

defineOptions({
  name: 'AdminArtworkList'
})

import { ref } from 'vue';
import { PlusOutlined } from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import { artworkColumns } from './ArtworkColumns';
import { getImageUrl } from '@/utils/image/imageHelper.js';
import { fetchArtworks, deleteArtwork } from '@/api/artworks';
import { fetchAllSeries, setFeaturedSeries } from '@/api/series';
import ArtworksDrawer from './ArtworksDrawer.vue'; // 抽屉组件（前面那个改好的）

const columns = artworkColumns;

// 数据状态
const artworks = ref([]);
const loading = ref(true);
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true
});

// 系列相关
const seriesList = ref([]);
const selectedSeries = ref(null);
const seriesLoading = ref(false);
const settingLoading = ref(false);

// 抽屉状态
const drawerVisible = ref(false)
const drawerRecord = ref(null)

// 打开抽屉（新增或编辑）
const openDrawer = (rec) => {
  drawerRecord.value = rec
  drawerVisible.value = true
}

// 抽屉保存回调
const onDrawerSaved = (data) => {
  message.success('操作成功');
  drawerVisible.value = false;
  fetchData(); // 刷新表格
};

// 获取系列列表
const fetchSeries = async () => {
  seriesLoading.value = true;
  try {
    const res = await fetchAllSeries();
    if (!res.success) throw new Error('接口返回失败');
    seriesList.value = res.data.map(item => ({ value: item.name, label: item.name }));
  } catch (error) {
    message.error('系列加载失败: ' + error.message);
  } finally {
    seriesLoading.value = false;
  }
};

// 设置主推系列
const setFeaturedSeriesHandler = async () => {
  if (!selectedSeries.value) {
    message.warning('请先选择要设置的系列');
    return;
  }
  settingLoading.value = true;
  try {
    await setFeaturedSeries(selectedSeries.value);
    message.success('主推系列设置成功');
    selectedSeries.value = null;
  } catch (error) {
    message.error('设置失败: ' + error.message);
  } finally {
    settingLoading.value = false;
  }
};

// 获取表格数据
const fetchData = async () => {
  loading.value = true;
  try {
    const res = await fetchArtworks({
      page: pagination.value.current,
      limit: pagination.value.pageSize
    });
    artworks.value = res.data.data || [];
    pagination.value.total = res.data.pagination?.total || 0;
    pagination.value.current = res.data.pagination?.page || 1;
    pagination.value.pageSize = res.data.pagination?.limit || 10;
  } catch (error) {
    message.error('数据加载失败: ' + error.message);
  } finally {
    loading.value = false;
  }
};

// 分页变化
const handleTableChange = (pag) => {
  pagination.value = { ...pagination.value, ...pag };
  fetchData();
};

// 删除
const handleDelete = async (id) => {
  try {
    await deleteArtwork(id);
    message.success('删除成功');
    fetchData();
  } catch (error) {
    message.error('删除失败: ' + error.message);
  }
};

// 初始化
fetchData();
fetchSeries();
</script>

<style scoped>
/* 样式按需补充 */
</style>