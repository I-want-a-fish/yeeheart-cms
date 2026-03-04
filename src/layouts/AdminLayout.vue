<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <a-layout-sider
        width="220"
        breakpoint="lg"
        collapsed-width="80"
        class="sider"
    >
      <div class="logo">yeeheart 管理后台</div>

      <a-menu
          theme="dark"
          mode="inline"
          :selectedKeys="[selectedKey]"
          @click="handleMenuClick"
          class="menu"
      >
        <a-menu-item key="AdminDashboard">
          <DashboardOutlined />
          <span>仪表盘</span>
        </a-menu-item>

        <a-menu-item key="AdminArtworkList">
          <PictureOutlined />
          <span>内容管理</span>
        </a-menu-item>

        <a-menu-item key="HomepageCardList">
          <PictureOutlined />
          <span>页面配置</span>
        </a-menu-item>
      </a-menu>

      <div class="logout-btn">
        <a-button block danger size="small" @click="handleLogout">退出登录</a-button>
      </div>
    </a-layout-sider>

    <!-- 内容区 -->
    <a-layout class="main-layout">
      <a-layout-header class="header">
        <div class="header-left">yeeheart 台管理系统</div>
        <div class="header-right">当前账号: {{ adminUsername }}</div>
      </a-layout-header>

      <a-layout-content class="content-wrapper">
        <div class="content-inner">
          <router-view v-slot="{ Component }">
            <keep-alive include="AdminDashboard,AdminArtworkList,HomepageCardList">
              <component :is="Component" :key="route.name" />
            </keep-alive>
          </router-view>
        </div>
      </a-layout-content>
    </a-layout>
  </div>
</template>

<script setup>
import {ref, watch, onMounted, onUnmounted} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {DashboardOutlined, PictureOutlined} from '@ant-design/icons-vue';

// router
const router = useRouter();
const route = useRoute();

// admin info
const adminUsername = ref(localStorage.getItem('adminUsername') || 'admin');

// 菜单 key 用路由 name
const selectedKey = ref(route.name);

// watch route change 高亮菜单
watch(
    () => route.name,
    (newName) => {
      selectedKey.value = newName;
    },
    {immediate: true}
);

// 菜单点击用命名路由 push
const handleMenuClick = (e) => {
  e.domEvent?.preventDefault();
  if (e.key !== route.name) router.push({ name: e.key });
};

// 退出登录
const handleLogout = () => {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminUsername');
  sessionStorage.removeItem('adminToken');
  sessionStorage.removeItem('adminUsername');
  router.push('/login');
};



onMounted(() => {

})

onUnmounted(() => {

})


</script>

<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;   /* ⭐ 阻止页面整体滚动 */
}

.sider {
  background-color: #001529;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow-y: auto;   /* ⭐ 菜单自己滚 */
}

.logo {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  color: #fff;
  font-weight: 600;
  border-bottom: 1px solid #002140;
}

.menu {
  flex-grow: 1;
  overflow-y: auto;
}

.logout-btn {
  margin-top: auto;
  padding: 10px 12px;
}

























.main-layout {
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}


.header {
  background: #f7f9fc;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  border-bottom: 1px solid #e0e6ed;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.header-left {
  font-size: 18px;
  font-weight: 600;
  color: #001529;
}

.header-right {
  color: #555;
  font-size: 14px;
}

.content-wrapper {
  background: #f0f2f5;
  padding: 16px;
  flex-grow: 1;
  display: flex;
  flex-direction: column;

  overflow: hidden;
  min-height: 0;
}

.content-inner {
  background: #fff;
  padding: 24px;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  //min-height: 78vh;
  height: 100%;      /* ⭐ 改这里 */
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
}
</style>