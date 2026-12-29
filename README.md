# NEON DECK UI

[![npm version](https://img.shields.io/npm/v/neon-deck-ui.svg)](https://www.npmjs.com/package/neon-deck-ui)
[![npm downloads](https://img.shields.io/npm/dm/neon-deck-ui.svg)](https://www.npmjs.com/package/neon-deck-ui)
[![license](https://img.shields.io/npm/l/neon-deck-ui.svg)](https://github.com/LJG-111/neon-deck-ui/blob/main/LICENSE)
[![vue](https://img.shields.io/badge/vue-3.x-42b883.svg)](https://vuejs.org/)
[![demo](https://img.shields.io/badge/demo-online-00f0ff.svg)](https://ljg-111.github.io/neon-deck-ui/)

> 赛博终端风格 · PC 端 Vue 3 UI 组件库 · 零运行时依赖

在线演示文档：https://ljg-111.github.io/neon-deck-ui/

深空底色、霓虹描边、等宽字体、硬朗切角、终端窗口装饰——一套有鲜明个性的桌面端组件库。
基于 Vue 3 `<script setup>` 开发，纯 JavaScript，无 TypeScript 运行时负担，无第三方样式/工具库依赖。

## 特性

- **赛博终端视觉**：`--nd-cyan` / `--nd-magenta` 霓虹双主色 + 切角 + 扫描线 + 终端标题栏，一眼可辨
- **47 个组件 + Message 服务**：覆盖录入、展示、反馈、浮层、导航全场景，含上传、日期选择、级联选择、树形控件、颜色选择、评分、轮播图、图片与内置图标
- **CSS 变量驱动**：所有颜色、字体、尺寸、层级均可通过覆盖 `:root` 令牌重定义
- **开箱即用**：`app.use(NeonDeckUI)` 全量注册，或按需具名导入（支持 tree-shaking）
- **零外部依赖**：仅 `vue` 作为 peerDependency

## 安装

```bash
npm install neon-deck-ui
```

## 快速开始

### 全量引入

```js
import { createApp } from 'vue'
import NeonDeckUI from 'neon-deck-ui'
import 'neon-deck-ui/style.css'
import App from './App.vue'

createApp(App).use(NeonDeckUI).mount('#app')
```

### 按需引入

```vue
<script setup>
import { NdButton, NdInput, NdModal, message } from 'neon-deck-ui'
import 'neon-deck-ui/style.css'
</script>

<template>
  <nd-button type="primary" @click="message.success('链路已建立')">启动</nd-button>
</template>
```

### 浏览器直接引入（UMD）

```html
<link rel="stylesheet" href="https://unpkg.com/neon-deck-ui/dist/index.css" />
<script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"></script>
<script src="https://unpkg.com/neon-deck-ui/dist/neon-deck-ui.umd.cjs"></script>
<script>
  Vue.createApp(App).use(NeonDeckUI.default).mount('#app')
</script>
```

## 组件总览

| 分类 | 组件 |
| --- | --- |
| 基础 | `Button` `Input` `InputNumber` `Select` `Checkbox` `CheckboxGroup` `Radio` `RadioGroup` `Switch` `Slider` `Form` `FormItem` `Upload` `DatePicker` `Cascader` `Tree` `ColorPicker` `Rate` |
| 展示 | `Tag` `Badge` `Avatar` `Card` `Table` `Progress` `Timeline` `Collapse` `CollapseItem` `Tabs` `TabPane` `Empty` `Skeleton` `Divider` `Carousel` `CarouselItem` `Image` `Icon` |
| 反馈与浮层 | `Alert` `Modal` `Drawer` `Tooltip` `Popover` `Dropdown` `Loading` `message` |
| 导航 | `Menu` `Pagination` `Steps` `Breadcrumb` |

## API 文档

每个组件的完整参数（Props）、事件（Events）、插槽（Slots）与实例方法（defineExpose）见 [`docs/`](docs/)：

| 分类 | 组件 | 文档 |
| --- | --- | --- |
| 基础录入 | Button / Input / InputNumber / Select / Checkbox / CheckboxGroup / Radio / RadioGroup / Switch / Slider / Form / FormItem / Upload / DatePicker / Cascader / Tree / ColorPicker / Rate | [docs/api-base.md](docs/api-base.md) |
| 展示 | Tag / Badge / Avatar / Card / Table / Progress / Timeline / Collapse / CollapseItem / Tabs / TabPane / Empty / Skeleton / Divider / Carousel / CarouselItem / Image / Icon | [docs/api-display.md](docs/api-display.md) |
| 反馈与浮层 | Alert / Modal / Drawer / Loading / Tooltip / Popover / Dropdown / message | [docs/api-feedback.md](docs/api-feedback.md) |
| 导航 | Menu / Pagination / Steps / Breadcrumb | [docs/api-navigation.md](docs/api-navigation.md) |

## 使用示例

### Button

```vue
<nd-button type="primary">Primary</nd-button>
<nd-button type="secondary" plain>Plain</nd-button>
<nd-button type="danger" loading>Loading</nd-button>
<nd-button type="ghost" size="sm" shape="round">Small</nd-button>
```

`type`: `default | primary | secondary | success | warning | danger | ghost | text`
`size`: `sm | md | lg` · `shape`: `cut | round | square` · 支持 `plain` `loading` `disabled` `block` 与 `#icon` 插槽

### Form 表单校验

```vue
<script setup>
import { reactive, ref } from 'vue'
import { message } from 'neon-deck-ui'

const formRef = ref()
const form = reactive({ username: '', email: '' })
const rules = {
  username: [
    { required: true, message: '请输入操作员代号', trigger: 'blur' },
    { min: 3, max: 12, message: '代号长度需为 3-12 位' },
  ],
  email: [
    { required: true, message: '请输入通讯邮箱' },
    { type: 'email', message: '邮箱格式不正确' },
  ],
}

async function submit() {
  const ok = await formRef.value.validate()
  if (ok) message.success('校验通过')
}
</script>

<template>
  <nd-form ref="formRef" :model="form" :rules="rules" label-width="96px">
    <nd-form-item label="操作员代号" prop="username">
      <nd-input v-model="form.username" clearable />
    </nd-form-item>
    <nd-form-item label="通讯邮箱" prop="email">
      <nd-input v-model="form.email" />
    </nd-form-item>
    <nd-form-item>
      <nd-button type="primary" @click="submit">提交</nd-button>
    </nd-form-item>
  </nd-form>
</template>
```

规则支持 `required` / `min` / `max` / `type`（`email`、`number`、`url`）/ `pattern` / `validator(rule, value, callback)`，
`trigger` 支持 `blur`、`change`。Form 实例暴露 `validate()`、`validateField(prop)`、`resetFields()`、`clearValidate()`。

### Table

```vue
<script setup>
import { h } from 'vue'
const columns = [
  { key: 'id', title: 'ID', width: 90 },
  { key: 'name', title: '节点名称', minWidth: 140 },
  { key: 'load', title: '负载', align: 'right', render: (row) => h('b', `${row.load}%`) },
]
</script>

<template>
  <nd-table :columns="columns" :data="rows" stripe bordered row-key="id">
    <template #cell-status="{ value }">
      <nd-tag :type="value === 'ONLINE' ? 'lime' : 'red'">{{ value }}</nd-tag>
    </template>
  </nd-table>
</template>
```

支持 `loading`、`stripe`、`bordered`、`size`、`rowKey`、列 `render(row)`、作用域插槽 `#cell-{key}` 与 `#empty`，触发 `row-click`。

### Modal / Drawer

```vue
<nd-modal v-model="open" title="确认执行指令" :width="460" show-footer @ok="onOk">
  正文内容
</nd-modal>

<nd-drawer v-model="drawerOpen" title="节点详情" placement="right" :size="420" show-footer>
  正文内容
</nd-drawer>
```

`placement`: `right | left | top | bottom`；支持 `closable`、`maskClosable`、`#header`、`#footer` 插槽。

### Message 全局提示

```js
import { message } from 'neon-deck-ui'

message.info('正在扫描可用节点...')
message.success('同步完成 // 12 项已更新')
message.warning('链路延迟偏高', 2000)
message.error({ message: '认证失败', duration: 5000 })
message.closeAll()
```

### Menu

```vue
<nd-menu
  v-model="active"
  mode="vertical"
  :items="[
    { key: 'deck', label: '主控台', icon: '◈' },
    { key: 'nodes', label: '节点管理', children: [
      { key: 'nodes-list', label: '节点列表' },
      { key: 'nodes-map', label: '拓扑视图' },
    ] },
  ]"
  :default-open-keys="['nodes']"
  @select="(key, item) => {}"
/>
```

`mode`: `vertical | horizontal`；项支持 `key` `label` `icon` `badge` `disabled` `children`。

### Tooltip / Popover / Dropdown

```vue
<nd-tooltip content="霓虹提示" placement="top">
  <nd-button>Hover</nd-button>
</nd-tooltip>

<nd-popover title="节点信息" content="NODE-02 · 延迟 12ms" trigger="click">
  <nd-button>Click</nd-button>
</nd-popover>

<nd-dropdown :options="[{ key: 'sync', label: '立即同步' }, { divided: true }, { key: 'logout', label: '断开连接', danger: true }]" @select="onSelect">
  <nd-button>Dropdown ▾</nd-button>
</nd-dropdown>
```

## 主题定制

所有样式由 CSS 变量驱动，覆盖 `:root` 即可换肤：

```css
:root {
  --nd-cyan: #00f0ff;
  --nd-magenta: #ff2bd6;
  --nd-lime: #b6ff3c;
  --nd-amber: #ffb020;
  --nd-red: #ff3b5c;
  --nd-bg: #05070d;
  --nd-panel: #0a1020;
  --nd-text: #d9f6ff;
  --nd-text-2: #8aa8bd;
  --nd-text-3: #4d6579;
  --nd-line: rgba(0, 240, 255, 0.22);
  --nd-font: 'JetBrains Mono', Consolas, monospace;
  --nd-cut: 8px;          /* 切角尺寸 */
  --nd-control-h: 34px;   /* 控件高度 */
}
```

完整令牌见 [`src/styles/tokens.css`](src/styles/tokens.css)。

## 本地开发

```bash
npm install
npm run dev     # 启动演示页 http://localhost:5173
npm run build   # 构建库产物到 dist/
```

产物：

- `dist/neon-deck-ui.es.js` — ESM
- `dist/neon-deck-ui.umd.cjs` — UMD
- `dist/index.css` — 全量样式

## License

MIT
