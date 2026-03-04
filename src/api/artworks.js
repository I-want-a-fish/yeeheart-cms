import request from '@/utils/api/request.js'

// 获取画作列表（分页）
export function fetchArtworks(params) {
    return request.get('/artworks', { params })
}

// 删除画作（需要 token）
export function deleteArtwork(id) {
    return request.delete(`/artworks/${id}`, { needAuth: true })
}

// 获取单个画作
export const fetchArtworkById = (id) => {
    return request.get(`/artworks/${id}`);
};

// 新增画作
export const createArtwork = (formData) => {
    return request.post('/artworks', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        needAuth: true
    });
};

// 更新画作
export const updateArtwork = (id, formData) => {
    return request.put(`/artworks/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        needAuth: true
    });
};

// 查询画作（可按系列、年份等）
export const searchArtworks = (params) => {
    return request.get('/artworks/search', { params })
}