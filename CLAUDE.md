# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

BLOOM 时尚女装品牌官方网站，纯静态页面（HTML + CSS + vanilla JS），无需构建工具。

## 开发方式

```bash
# 1. 生成图片清单（新增图片后需执行）
node generate-manifest.js

# 2. 启动静态服务器预览
python3 -m http.server 8080
```

## 架构

- **`index.html`** — 单页面，四个区块：首屏 Coverflow 轮播(`#home`)、系列商品(`#collection`)、Lookbook(`#lookbook`)、页脚(`#contact`)。轮播内容由 JS 动态渲染
- **`styles.css`** — 全局样式，CSS 变量定义在 `:root`，响应式断点 960px / 640px。轮播卡片背景色由 JS 按 8 色调色板分配
- **`script.js`** — IIFE 包裹，动态轮播组件：
  - `init()` 异步加载 `images-manifest.json` → Fisher-Yates 随机洗牌 → 取前 `SLIDE_COUNT=8` 张 → `buildCarousel()` 动态创建 DOM → 绑定事件 → 启动
  - 保留 Coverflow 3D 环形逻辑（`styleFor` 4 档视觉参数、`applyPositions`、自动播放、hover 暂停、键盘/触摸）
  - 加载失败或图片为空时 `showFallbackState()` 显示友好提示
  - caption 优先用 manifest 中的文案，缺省用 `DEFAULT_TITLES`/`DEFAULT_SUBS` 兜底池
- **`generate-manifest.js`** — Node.js 脚本，扫描 `images/` 目录生成 `images-manifest.json`（过滤 `.jpg/.jpeg/.png/.webp/.avif`），自动从文件名生成 `caption.name`
- **`images-manifest.json`** — 图片清单文件，可手动编辑 `caption` 字段为每张图片配置标题/副标题/品名/价格
- **`images/`** — 存放产品图片，新增图片后重新运行 `node generate-manifest.js` 即可
