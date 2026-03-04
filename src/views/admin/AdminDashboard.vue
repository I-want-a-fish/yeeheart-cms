<template>
  <div class="p-6">
    <a-page-header
        title="后台首页"
        sub-title="欢迎回来，一心美术馆管理后台"
    />

    <!-- 内容部分 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
      <!-- 总画作数 -->
      <a-card>
        <a-statistic title="画作总数" :value="totalArtworks" />
      </a-card>

      <!-- 当前展览系列数 -->
      <a-card>
        <a-statistic title="展览系列数" :value="totalExhibitions" />
      </a-card>

      <!-- 历史展览期数 -->
      <a-card>
        <a-statistic title="历史展览期数" :value="totalArchives" />
      </a-card>
    </div>
  </div>
</template>

<script setup>


defineOptions({
  name: 'AdminDashboard'
})


// 不需要再引入 AdminLayout
const totalArtworks = 56
const totalExhibitions = 4
const totalArchives = 12
</script>
