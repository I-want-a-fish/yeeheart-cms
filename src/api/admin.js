// src/api/admin.js
import request from '@/utils/api/request.js'

export function loginAdmin(data) {
    return request.post('/admin/login', data) // 注意：这里不用再写 `/api`，因为 VITE_API_BASE 已经设置为 `/api`
}