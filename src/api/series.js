import request from '@/utils/api/request.js'

// 获取所有系列（用于选择主推系列）
export function fetchAllSeries() {
    return request.get('/series/all')
}

// 设置主推系列（需要 token）
export function setFeaturedSeries(seriesName) {
    return request.post('/series/featured', { seriesName }, { needAuth: true })
}

// 获取主推系列（首页展示用）
export const fetchFeaturedSeries = () => {
    return request.get('/series/featured')
}