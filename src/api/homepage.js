import request from '@/utils/api/request.js';

/**
 * 获取全部首页图
 */
export const fetchHomepageImages = () => {
    return request.get('/homepage-images');
};

/**
 * 获取当前激活的首页图
 */
export const fetchActiveHomepageImage = () => {
    return request.get('/homepage-images/active');
};

/**
 * 新增首页图
 * @param {FormData} formData - 包含 title, sortOrder, image(file)
 */
export const createHomepageImage = (formData) => {
    return request.post('/homepage-images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        needAuth: true
    });
};

/**
 * 更新首页图
 * @param {string|number} id
 * @param {FormData} formData - 可包含 title, sortOrder, image(file)
 */
export const updateHomepageImage = (id, formData) => {
    return request.put(`/homepage-images/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        needAuth: true
    });
};

/**
 * 删除首页图
 * @param {string|number} id
 */
export const deleteHomepageImage = (id) => {
    return request.delete(`/homepage-images/${id}`, { needAuth: true });
};

/**
 * 设置某张首页图为当前激活
 * @param {string|number} id
 */
export const setActiveHomepageImage = (id) => {
    return request.put(`/homepage-images/${id}/active`, null, { needAuth: true });
};