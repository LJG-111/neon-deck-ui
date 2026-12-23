# 导航组件 API

本页收录 neon-deck-ui 的 4 个导航类组件——Menu 导航菜单、Pagination 分页、Steps 步骤条、Breadcrumb 面包屑，示例统一使用全局注册后的 `nd-*` 标签，全部 Props、Events、Slots 及行为描述均依据组件源码整理。

## Menu 导航菜单

支持垂直 / 水平两种形态的导航菜单，可渲染多级子菜单、图标、徽标与禁用项，通过 `v-model` 绑定当前激活项。

```vue
<template>
  <nd-menu v-model="activeKey" :items="items" :default-open-keys="['system']" />
</template>

<script setup>
import { ref } from 'vue'

const activeKey = ref('users')

const items = [
  { key: 'dashboard', label: '仪表盘', icon: '◈' },
  {
    key: 'system',
    label: '系统管理',
    icon: '▣',
    children: [
      { key: 'users', label: '用户管理' },
      { key: 'roles', label: '角色管理', badge: 'NEW' },
    ],
  },
  { key: 'logs', label: '操作日志', disabled: true },
]
</script>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | string \| number | `''` | 当前激活菜单项的 key，与 `items` 中项的 key 匹配以高亮；支持 `v-model` |
| items | Array | `[]` | 菜单数据，字段结构见下表，支持多级嵌套 |
| mode | string | `'vertical'` | 菜单形态：`vertical`（垂直，子菜单内联展开）或 `horizontal`（水平，根级子菜单以下拉浮层展开） |
| defaultOpenKeys | Array | `[]` | 初始展开的子菜单 key 数组；展开状态为非受控，该参数仅作为初始值 |

#### items 数据结构

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| key | string \| number | 项的唯一标识，用于与 `v-model` 匹配高亮、与 `defaultOpenKeys` 匹配展开 |
| label | string | 菜单项显示文本 |
| icon | string | 图标内容，以文本形式渲染在标签前；不传则不显示 |
| badge | string \| number | 徽标内容（如数量、提示文字）；不传则不显示 |
| disabled | boolean | 是否禁用；禁用后不可点击，不会触发 `select`，也不会更新激活项 |
| children | Array | 子菜单数据，结构与本表相同（递归嵌套）；非空时该项渲染为可展开的子菜单，点击仅切换展开 / 收起，不会触发选中 |

### Events

| 事件名 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | (key: string \| number) | 点击可用的叶子菜单项时触发，参数为该项的 key，用于 `v-model` |
| select | (key: string \| number, item: object) | 点击可用的叶子菜单项时触发；`item` 为该项的原始数据对象 |
| open-change | (openKeys: Array) | 子菜单展开 / 收起时触发，参数为当前展开的子菜单 key 数组（最新状态） |

## Pagination 分页

分页控件，通过 `v-model` 绑定当前页码，页码过多时自动折叠为带「···」省略按钮的页码序列。

```vue
<template>
  <nd-pagination v-model="page" :total="120" :page-size="10" />
</template>

<script setup>
import { ref } from 'vue'

const page = ref(1)
</script>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | number | `1` | 当前页码；支持 `v-model`，展示与跳转时都会被自动钳制到 `[1, 总页数]` |
| total | number | `0` | 数据总条数；总页数 = `Math.ceil(total / pageSize)`，最小为 1 |
| pageSize | number | `10` | 每页条数 |
| showTotal | boolean | `true` | 是否显示左侧统计文案「共 N 条 · PAGE 当前页/总页数」 |

### Events

| 事件名 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | (page: number) | 页码变化时触发，参数为跳转后的新页码（已钳制到有效范围），用于 `v-model` |
| change | (page: number) | 页码变化时触发，与 `update:modelValue` 同时发出，参数为新页码 |

> 跳转目标与当前页相同时，不会触发任何事件。

### 页码展示与省略跳页

- 总页数不超过 7 时，直接展示全部页码按钮。
- 总页数超过 7 时，固定展示第 1 页与最后一页；中间展示当前页前后各 2 页（范围钳制在第 2 页至倒数第 2 页之间），其余位置以「···」省略按钮占位。
- 点击「···」省略按钮：左侧省略为向前跳 5 页（当前页 − 5），右侧省略为向后跳 5 页（当前页 + 5），跳转结果再次钳制到 `[1, 总页数]`。
- 当前处于第一页 / 最后一页时，上一页 / 下一页按钮自动禁用。

## Steps 步骤条

按步骤展示流程进度的组件，支持水平 / 垂直两种方向以及当前步骤的错误状态。

```vue
<template>
  <nd-steps :active="1" :items="items" />
</template>

<script setup>
const items = [
  { title: '填写信息' },
  { title: '验证身份', description: '输入邮箱收到的验证码' },
  { title: '完成注册' },
]
</script>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| active | number | `0` | 当前步骤的索引（从 0 开始） |
| items | Array | `[]` | 步骤数据，字段结构见下表 |
| direction | string | `'horizontal'` | 展示方向：`horizontal`（水平）或 `vertical`（垂直） |
| status | string | `'process'` | 当前步骤（索引等于 `active`）的状态：`process`（进行中）/ `error`（错误）/ `finish`（完成） |

每一步的最终状态由组件按 `active` 自动计算：索引小于 `active` 的步骤为 `finish`（已完成，节点渲染为对勾图标）；索引等于 `active` 的步骤取 `status` 的值；索引大于 `active` 的步骤为 `wait`（等待中，节点渲染为序号）。`error` 状态的节点渲染为「!」。

#### items 数据结构

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| title | string | 步骤标题 |
| description | string | 步骤描述，可选；不传或为空时不渲染描述行 |

## Breadcrumb 面包屑

展示当前页面层级路径的面包屑组件。

```vue
<template>
  <nd-breadcrumb :items="items" />
</template>

<script setup>
const items = [
  { label: '首页', href: '/' },
  { label: '系统管理', href: '/system' },
  { label: '用户列表' },
]
</script>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| items | Array | `[]` | 面包屑数据，字段结构见下表 |
| separator | string | `'/'` | 相邻项之间的分隔符 |

#### items 数据结构

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| label | string | 项的显示文本 |
| href | string | 链接地址，可选；设置后该项渲染为可点击链接，未设置则渲染为纯文本。最后一项无论是否带 `href` 都会以高亮样式标记为当前页 |

### Slots

| 插槽名 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | 无 | 自定义面包屑内容；不传入插槽时按 `items` 渲染默认结构 |
