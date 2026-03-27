# 🧭 uni-app 微信小程序页面迁移与动态布局指南  
> 从原生 HTML + Tailwind CSS 到 uni-app Vue 页面的正确迁移与自适应布局实现

---

## 一、迁移背景与设计目标

在从 Web 前端（HTML + Tailwind CSS）迁移至 **uni-app 微信小程序** 时，常见问题不仅包括 **语法与平台限制**，还涉及 **页面缩放、自适应布局** 的适配。  
本指南旨在帮助开发者：
1. 正确地从传统 HTML 页面迁移到 uni-app；
2. 理解并实现页面缩放时的动态布局调整；
3. 在不依赖 Tailwind CDN 的情况下，仍保持良好的响应式设计。

---

## 二、❌ 常见迁移误区与解决方案

### 1. 错误：直接使用 Tailwind CSS CDN
```html
<script src="https://cdn.tailwindcss.com"></script>
```
**问题**：微信小程序运行在 WebView 中，**不支持动态注入 `<script>` 或 `<link>`**。  
**后果**：所有 `flex`、`grid`、`bg-[#xxx]`、`rounded-lg` 等类名不生效，布局错乱。  
**解决方案**：  
- 使用原生 CSS 或 SCSS；
- 在 HBuilderX 中可手动引入编译后的 Tailwind（但复杂，不推荐）；
- 推荐直接使用原生 CSS 或微信小程序内置单位（如 `rpx`、`vw`）。

---

### 2. 错误：使用 Vue 3 `<script setup>`
```vue
<script setup>
import { ref } from 'vue'
const activeTab = ref(0)
</script>
```
**原因**：uni-app 默认基于 **Vue 2**，且小程序平台不支持 Vue 3 的语法糖。  
**正确写法**：
```vue
<script>
export default {
  data() {
    return {
      activeTab: 0
    }
  }
}
</script>
```

---

### 3. 错误：直接使用 HTML 标签  
应使用 **uni-app 平台标准组件**：
| HTML 标签 | 对应 uni-app 组件 |
|------------|------------------|
| `<div>` | `<view>` |
| `<span>` | `<text>` |
| `<img>` | `<image>` |
| `<a>` | `<navigator>` 或 `<view @click>` |

---

### 4. 错误：未在 `pages.json` 注册页面
即使 `.vue` 文件存在，也必须在 `pages.json` 声明：
```json
{
  "path": "pages/RuralWisdom/RuralWisdom",
  "style": {
    "navigationBarTitleText": "农民推荐"
  }
}
```

---

## 三、✅ 正确迁移步骤

### 步骤 1：创建页面文件
```vue
<template>
  <view class="container">
    <text>{{ tabs[activeTab] }}</text>
  </view>
</template>

<script>
export default {
  data() {
    return {
      activeTab: 0,
      tabs: ['水果', '蔬菜']
    }
  }
}
</script>
```

---

### 步骤 2：使用原生 CSS 实现布局

在微信小程序中，应使用 **Flexbox** 或 **Grid** 进行自适应布局。  
例如：

```css
.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
}
```

> 💡 Flexbox 能在容器大小变化时自动调整元素位置，保持布局稳定。

---

## 四、📱 页面缩放与动态布局调整指南

### 1. 使用 Flexbox 实现自适应布局
```css
.container {
  display: flex;
  justify-content: space-around;
  align-items: center;
  flex-wrap: wrap;
}
```
- 当屏幕变化时，组件会自动换行；
- 小程序中同样支持 `flex` 布局。

---

### 2. 使用 Grid 布局管理二维排布
```css
.container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200rpx, 1fr));
  gap: 20rpx;
}
```
- `auto-fill` 让网格在缩放时自动调整；
- `rpx` 单位可确保在不同设备上等比例缩放。

---

### 3. 使用响应式单位
微信小程序支持：
- `rpx`（推荐）——根据屏幕宽度动态换算；
- `%`、`vw`、`vh`（H5 端支持较好）；
- 避免固定 `px`。

示例：
```css
.banner {
  width: 100%;
  height: 40vh;
}
```

---

### 4. 使用媒体查询（仅 H5 有效）
在小程序端，`@media` 支持有限，但可通过 `wx.getSystemInfo()` 获取设备宽度动态控制样式。  
示例：
```js
onLoad() {
  uni.getSystemInfo({
    success: res => {
      this.isSmallScreen = res.windowWidth < 768
    }
  })
}
```

---

### 5. 动态类绑定（Vue 数据驱动）
```vue
<view :class="isGrid ? 'grid-layout' : 'flex-layout'"></view>
```
```js
data() { return { isGrid: true } }
```

---

### 6. 固定导航与底部栏
使用：
```css
.fixed-header {
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 10;
}
```
保持关键组件在页面缩放时不移位。

---

## 五、⚙️ 调试与优化建议

1. 先用基础布局验证逻辑；
2. 再增加样式美化；
3. 避免使用不兼容的 CSS 特性（如 `aspect-ratio`、`backdrop-filter`）；
4. 对警告如 `SharedArrayBuffer` 可安全忽略；
5. 生产构建使用 `npm run build:mp-weixin`。

---

## 六、🔚 总结：uni-app 小程序开发黄金法则

| 原则 | 说明 |
|------|------|
| **不用 Tailwind CDN** | 改用原生 CSS 或本地集成 |
| **坚持 Vue 2** | 小程序对 Vue 3 支持有限 |
| **用标准组件** | `<view>`、`<text>`、`<image>`、`<button>` |
| **必注册 pages.json** | 否则无法识别页面 |
| **使用 Flex/Grid** | 实现响应式与缩放自适应 |
| **使用 rpx 单位** | 适配所有设备屏幕 |
| **动态布局绑定** | 根据状态切换布局 |
| **忽略非关键警告** | SharedArrayBuffer、SourceMap 可忽略 |

---

## 七、附录：推荐实践代码结构

```
src/
 ├─ pages/
 │   ├─ ProductList/
 │   │   ├─ ProductList.vue
 │   │   └─ style.css
 │   └─ index.vue
 ├─ static/
 │   └─ icons/
 └─ pages.json
```
