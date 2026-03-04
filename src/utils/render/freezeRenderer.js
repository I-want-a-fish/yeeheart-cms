/**
 * -------------------------------------------------------
 * Layout Freeze Renderer
 * Museum-grade Rendering Preparation
 * -------------------------------------------------------
 *
 * 目标：
 * 1. 防止 image decode 打断渲染
 * 2. 提前 GPU promotion
 * 3. 消除首次交互卡顿
 * 4. 稳定首帧 FPS
 *
 * 使用场景：
 * HomeView 首屏渲染完成后执行
 */






/**
 * freezeRenderer.js
 *
 * Museum-grade Rendering Pipeline helper.
 * 用于首次渲染优化页面或指定容器：
 * - GPU promotion (提升图层复合效率)
 * - 避免图片 decode 打断字体渲染
 * - 消除首屏微卡
 *
 * 使用方法：
 *   import { freezeRenderer } from '@/utils/freezeRenderer'
 *   await freezeRenderer(containerElement)
 *
 * 注意：
 *   - containerElement 可传任何 DOM 元素
 *   - 保持通用性，不针对特定布局硬编码
 */



export async function freezeRenderer(rootEl) {
    if (!rootEl) return

    /**
     * --------------------------------------------------
     * STEP 1 — Freeze Layout
     * --------------------------------------------------
     * 暂时阻止 repaint 传播
     */
    rootEl.style.contain = 'layout paint style'

    await nextFrame()

    /**
     * --------------------------------------------------
     * STEP 2 — Pre-decode Images
     * --------------------------------------------------
     * 防止图片 decode 打断滚动
     */
    const images = rootEl.querySelectorAll('img')

    await Promise.all(
        [...images].map(img => {
            if (img.complete) return Promise.resolve()

            if ('decode' in img) {
                return img.decode().catch(() => {})
            }

            return new Promise(resolve => {
                img.onload = resolve
                img.onerror = resolve
            })
        })
    )

    /**
     * --------------------------------------------------
     * STEP 3 — GPU Warmup
     * --------------------------------------------------
     * 强制 compositor layer 创建
     */
    const promotables =
        rootEl.querySelectorAll(
            '[data-gpu], .teaser-card, .card, .panel'
        )

    promotables.forEach(el => {
        el.style.willChange = 'transform, opacity'
        el.style.transform = 'translateZ(0)'
    })

    await nextFrame()

    /**
     * --------------------------------------------------
     * STEP 4 — Renderer Idle Sync
     * --------------------------------------------------
     * 等浏览器完成 raster
     */
    await idle()

    /**
     * --------------------------------------------------
     * STEP 5 — Unfreeze
     * --------------------------------------------------
     */
    rootEl.style.contain = ''

    promotables.forEach(el => {
        el.style.willChange = 'auto'
    })

    console.log('✅ Renderer warmed & stabilized')
}

/* ---------------------------------- */
/* utils                              */
/* ---------------------------------- */

function nextFrame() {
    return new Promise(resolve =>
        requestAnimationFrame(() =>
            requestAnimationFrame(resolve)
        )
    )
}

function idle() {
    return new Promise(resolve => {
        if ('requestIdleCallback' in window) {
            requestIdleCallback(resolve)
        } else {
            setTimeout(resolve, 50)
        }
    })
}










// 通用的 freezeRenderer.js 是啥
//
// 通用版本，本质上是一个 工具函数，它可以作用在 任意 DOM 元素 上，让浏览器在首次渲染时达到 “Museum-grade Rendering Pipeline” 的状态：
//
// 效果：
//
// GPU promotion（比如把图片、文字放到独立 layer）
//
// 让文字和图片在首次绘制时不卡顿
//
// 防止字体加载、图片 decode 打断布局或抖动
//
// 实现方式（核心思路）：
//
// 给元素强制触发一次 getBoundingClientRect() 或 offsetHeight 等 layout read，确保浏览器生成 composite layer
//
// 暂时隐藏元素或应用 will-change: transform, opacity
//
// 图片 decode/字体加载等待完成
//
// 再恢复正常显示
//
// ✅ 通用：你可以给任意元素（如整个页面、某个 section、弹窗等）传入 DOM，它都会做“冻结、预热、GPU layer promotion”。


