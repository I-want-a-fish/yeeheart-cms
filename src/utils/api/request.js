// src/utils/request.js


// 前端页面发送请求的工具类



import router from '@/router/index.js'


import axios from 'axios'

// 从 Vite 注入的环境变量中读取后端基础地址
const baseURL = import.meta.env.VITE_API_BASE

// 创建 axios 实例
const request = axios.create({
    baseURL, // 所有请求都会以这个地址作为前缀
    timeout: 60000, // 请求超时时间（单位：毫秒）
    withCredentials: false // 可选：是否发送跨域 cookie
})

// ========================
// 请求拦截器（可选）
// 在每个请求发送之前执行，比如添加认证 token
// ========================
request.interceptors.request.use(
    config => {

        const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');

        // 清除所有可能的认证头
        const authKeys = Object.keys(config.headers).filter(k =>
            k.toLowerCase() === 'authorization'
        );
        authKeys.forEach(k => delete config.headers[k]);

        if (config.needAuth && token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    error => {
        // 请求发送前出错
        return Promise.reject(error)
    }
)

// ========================
// 响应拦截器
// 用于统一处理返回结果或错误
// ========================
request.interceptors.response.use(
    response => {
        return response.data
    },
    error => {
        if (error.response) {
            const { status } = error.response;

            if (status === 401) {
                console.warn('登录已过期，请重新登录');

                // 清除 token
                localStorage.removeItem('adminToken');
                sessionStorage.removeItem('adminToken');

                // 如果当前不在登录页才跳转
                if (router.currentRoute.value.name !== 'AdminLogin') {
                    router.push({
                        name: 'AdminLogin',
                        query: {
                            redirect: router.currentRoute.value.fullPath
                        }
                    });
                }
            }

            if (status === 404) {
                console.error('请求地址不存在');
            }
        } else {
            console.error('网络错误或服务器无响应:', error.message);
        }

        return Promise.reject(error);
    }
);



Object.freeze(request)

export default request


if (import.meta.hot) {
    import.meta.hot.accept(() => {})
}