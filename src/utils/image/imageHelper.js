// src/utils/imageHelper.js


// 给后端传来的图片增加完整路径，供页面显示


export const getImageUrl = (url) => {

    if (!url) return ''
    const isAbsoluteUrl = /^(https?:)?\/\//.test(url)
    const isDataUrl = url.startsWith('data:image')

    return isAbsoluteUrl || isDataUrl
        ? url
        : `${import.meta.env.VITE_IMAGE_BASE}${url}`

}

// 在组件中使用
// <img :src="getImageUrl(item.thumbnail)" />