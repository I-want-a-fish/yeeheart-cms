// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'
import AdminLogin from '@/views/admin/AdminLogin.vue'

const routes = [
  // 登录页（不带布局）
  {
    path: '/admin/login',  // 确保路径是以 /admin/ 开头
    name: 'AdminLogin',
    component: AdminLogin,
    meta: { title: '登录' }
  },

  // 后台主框架
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/AdminDashboard.vue'),
        meta: { title: '仪表盘' }
      },
      {
        path: 'artworks',
        name: 'AdminArtworkList',
        component: () => import('@/views/admin/AdminArtworkList.vue'),
        meta: { title: '作品管理' }
      },
      {
        path: 'homepageCardList',
        name: 'HomepageCardList',
        component: () => import('@/views/admin/HomepageCardList.vue'),
        meta: { title: '页面配置' }
      }
    ]
  },

  // 404
  // {
  //   path: '/:pathMatch(.*)*',
  //   name: 'NotFound',
  //   component: NotFound
  // }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

/* 路由守卫 */
router.beforeEach((to, from, next) => {
  const token =
      localStorage.getItem('adminToken') ||
      sessionStorage.getItem('adminToken')

  const isAuthenticated = !!token

  if (to.meta.requiresAuth && !isAuthenticated) {
    return next({
      name: 'AdminLogin',
      query: { redirect: to.fullPath }
    })
  }

  if (to.name === 'AdminLogin' && isAuthenticated) {
    return next('/admin/dashboard')
  }

  document.title = `美术馆管理 - ${to.meta.title || '后台'}`
  next()
})

export default router