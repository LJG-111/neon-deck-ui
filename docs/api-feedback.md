# 反馈与浮层组件 API

本文档覆盖 neon-deck-ui 反馈与浮层类组件：`Alert`、`Modal`、`Drawer`、`Loading`、`Tooltip`、`Popover`、`Dropdown` 及 `message` 全局提示服务，所有接口描述均以组件源码为准。

## Alert 警告提示

在页面内常驻展示状态反馈信息，支持四种语义类型、可选图标与关闭按钮。

```vue
<nd-alert
  type="warning"
  title="链路延迟偏高"
  description="NODE-02 延迟 320ms，建议切换节点"
  closable
/>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | String | `'info'` | 警告类型，可选 `info` / `success` / `warning` / `error` |
| title | String | `''` | 标题文本，也可用 `#title` 插槽自定义 |
| description | String | `''` | 描述文本，也可用默认插槽自定义 |
| closable | Boolean | `false` | 是否显示关闭按钮 |
| showIcon | Boolean | `true` | 是否显示左侧类型标记（`[i]` `[✓]` `[!]` `[×]`） |

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| close | — | 点击关闭按钮时触发。组件随即隐藏（内部状态控制，无 prop 或方法可使其重新显示，需重新挂载组件） |

### Slots

| 插槽 | 说明 |
| --- | --- |
| title | 自定义标题，未提供时回退显示 `title` 属性；`title` 属性与插槽均为空时不渲染标题行 |
| default | 自定义描述内容，未提供时回退显示 `description` 属性；`description` 属性与插槽均为空时不渲染描述行 |

## Modal 对话框

终端窗口风格的模态对话框，通过 `v-model` 控制显隐，支持遮罩、Escape 关闭、滚动锁定与内置页脚按钮。

```vue
<script setup>
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
  <nd-button @click="open = true">打开对话框</nd-button>

  <nd-modal v-model="open" title="确认执行指令" show-footer @ok="open = false">
    该操作将立即下发至所有节点，是否继续？
  </nd-modal>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | Boolean | `false` | 是否可见，支持 `v-model` |
| title | String | `''` | 标题文本，也可用 `#header` 插槽自定义 |
| width | String \| Number | `520` | 对话框宽度，数字按 px 处理 |
| closable | Boolean | `true` | 是否显示右上角关闭按钮；为 `false` 时 Escape 键也不关闭 |
| maskClosable | Boolean | `true` | 点击遮罩是否关闭 |
| showFooter | Boolean | `false` | 是否显示内置页脚（取消 / 确认按钮）；提供 `#footer` 插槽时页脚同样显示 |
| okText | String | `'确认'` | 内置确认按钮文字（仅在未使用 `#footer` 插槽时生效） |
| cancelText | String | `'取消'` | 内置取消按钮文字（仅在未使用 `#footer` 插槽时生效） |

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: Boolean)` | `v-model` 更新事件 |
| ok | — | 点击内置「确认」按钮时触发。仅发出事件，不会自动关闭对话框，需在回调中置 `v-model` 为 `false` |
| cancel | `(reason: 'x' \| 'esc' \| 'mask' \| 'cancel')` | 对话框以取消方式关闭时触发：`'x'` 右上角关闭按钮、`'esc'` Escape 键、`'mask'` 点击遮罩、`'cancel'` 内置取消按钮。触发时会同时发出 `update:modelValue(false)` |
| open | — | 对话框打开后触发 |
| close | — | 对话框关闭后触发 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| header | 自定义标题区，未提供时回退显示 `title` 属性；`title` 属性与插槽均为空时不渲染该区域 |
| default | 对话框主体内容 |
| footer | 自定义页脚操作区，未提供时回退渲染内置取消 / 确认按钮；仅在 `showFooter` 为 `true` 或提供本插槽时渲染 |

## Drawer 抽屉

从屏幕四侧滑出的抽屉面板，通过 `v-model` 控制显隐，交互行为与 Modal 一致（遮罩、Escape 关闭、滚动锁定、内置页脚）。

```vue
<script setup>
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
  <nd-button @click="open = true">打开抽屉</nd-button>

  <nd-drawer v-model="open" title="节点详情" placement="right" :size="420">
    <p>NODE-02 · 状态在线</p>
  </nd-drawer>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | Boolean | `false` | 是否可见，支持 `v-model` |
| title | String | `''` | 标题文本，也可用 `#header` 插槽自定义 |
| placement | String | `'right'` | 抽屉弹出方向，可选 `right` / `left` / `top` / `bottom` |
| size | String \| Number | — | 面板尺寸：`left` / `right` 时为宽度（默认 `420px`），`top` / `bottom` 时为高度（默认 `280px`）；数字按 px 处理 |
| closable | Boolean | `true` | 是否显示右上角关闭按钮；为 `false` 时 Escape 键也不关闭 |
| maskClosable | Boolean | `true` | 点击遮罩是否关闭 |
| showFooter | Boolean | `false` | 是否显示内置页脚（取消 / 确认按钮）；提供 `#footer` 插槽时页脚同样显示 |
| okText | String | `'确认'` | 内置确认按钮文字（仅在未使用 `#footer` 插槽时生效） |
| cancelText | String | `'取消'` | 内置取消按钮文字（仅在未使用 `#footer` 插槽时生效） |

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: Boolean)` | `v-model` 更新事件 |
| ok | — | 点击内置「确认」按钮时触发。仅发出事件，不会自动关闭抽屉，需在回调中置 `v-model` 为 `false` |
| cancel | `(reason: 'x' \| 'esc' \| 'mask' \| 'cancel')` | 抽屉以取消方式关闭时触发：`'x'` 右上角关闭按钮、`'esc'` Escape 键、`'mask'` 点击遮罩、`'cancel'` 内置取消按钮。触发时会同时发出 `update:modelValue(false)` |
| open | — | 抽屉打开后触发 |
| close | — | 抽屉关闭后触发 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| header | 自定义标题区，未提供时回退显示 `title` 属性；`title` 属性与插槽均为空时不渲染该区域 |
| default | 抽屉主体内容 |
| footer | 自定义页脚操作区，未提供时回退渲染内置取消 / 确认按钮；仅在 `showFooter` 为 `true` 或提供本插槽时渲染 |

## Loading 加载

霓虹旋转指示器。当前版本不提供指令（无 `v-loading`），以组件方式使用：非全屏时在原地以内联元素渲染，可放入任意容器实现局部加载；全屏模式下传送到 `body` 并覆盖整个视口。

```vue
<nd-loading text="SYNCING..." :size="32" />

<!-- 全屏遮罩 -->
<nd-loading fullscreen text="正在同步节点..." />
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| text | String | `'LOADING...'` | 加载文案；传空字符串则不显示文字 |
| size | Number | `28` | 旋转指示器尺寸（px） |
| fullscreen | Boolean | `false` | 是否全屏：`true` 时传送到 `body`，以固定定位覆盖全屏（z-index 3000，带半透明遮罩与模糊） |
| visible | Boolean | `true` | 是否显示（内部使用 `v-show`，元素始终保留在 DOM 中，可用于频繁切换的场景） |

## Tooltip 文字提示

鼠标悬停或聚焦时在触发元素附近显示的轻量文字提示，浮层无指针事件、自动延迟显示。

```vue
<nd-tooltip content="霓虹提示" placement="top">
  <nd-button>悬停查看</nd-button>
</nd-tooltip>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| content | String | `''` | 提示文本，也可用 `#content` 插槽自定义 |
| placement | String | `'top'` | 浮层位置，取值见[浮层公共行为](#浮层公共行为) |
| disabled | Boolean | `false` | 是否禁用（禁用时不显示浮层） |
| openDelay | Number | `100` | 显示延迟（毫秒） |
| offset | Number | `8` | 浮层与触发元素的间距（px） |

### Slots

| 插槽 | 说明 |
| --- | --- |
| default | 触发元素（单一根元素） |
| content | 自定义浮层内容，未提供时回退显示 `content` 属性 |

## Popover 弹出框

点击或悬停触发的弹出面板，相比 Tooltip 可承载更丰富的标题与内容，支持点击外部与 Escape 关闭。

```vue
<nd-popover title="节点信息" content="NODE-02 · 延迟 12ms" trigger="click">
  <nd-button>点击查看</nd-button>
</nd-popover>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | String | `''` | 弹出框标题，也可用 `#title` 插槽自定义 |
| content | String | `''` | 弹出框内容，也可用 `#content` 插槽自定义 |
| placement | String | `'bottom'` | 浮层位置，取值见[浮层公共行为](#浮层公共行为) |
| trigger | String | `'click'` | 触发方式：`click` 点击切换显示 / `hover` 悬停显示（显示延迟 80ms，隐藏延迟 140ms，悬停在浮层内可保持显示） |
| width | String \| Number | `260` | 弹出框宽度，数字按 px 处理 |
| disabled | Boolean | `false` | 是否禁用（禁用时触发不生效） |
| offset | Number | `8` | 浮层与触发元素的间距（px） |

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| show | — | 浮层显示时触发 |
| hide | — | 浮层隐藏时触发（点击外部、Escape 键、切换关闭等所有关闭路径均会触发） |

### Slots

| 插槽 | 说明 |
| --- | --- |
| default | 触发元素（单一根元素） |
| title | 自定义浮层标题，未提供时回退显示 `title` 属性；`title` 属性与插槽均为空时不渲染标题 |
| content | 自定义浮层内容，未提供时回退显示 `content` 属性 |

## Dropdown 下拉菜单

点击或悬停触发的下拉菜单，支持通过 `options` 声明式配置或 `#menu` 插槽完全自定义菜单内容。

```vue
<script setup>
const options = [
  { key: 'sync', label: '立即同步' },
  { key: 'reboot', label: '重启节点', icon: '⟳', disabled: true },
  { key: 'logout', label: '断开连接', danger: true, divided: true },
]

function onSelect(key, option) {
  console.log(key, option)
}
</script>

<template>
  <nd-dropdown :options="options" @select="onSelect">
    <nd-button>操作 ▾</nd-button>
  </nd-dropdown>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| options | Array | `[]` | 菜单选项数组，项字段见下表；提供 `#menu` 插槽时可忽略 |
| trigger | String | `'click'` | 触发方式：`click` 点击切换显示 / `hover` 悬停显示（显示延迟 60ms，隐藏延迟 140ms） |
| placement | String | `'bottom-start'` | 浮层位置，取值见[浮层公共行为](#浮层公共行为) |
| disabled | Boolean | `false` | 是否禁用整个下拉 |
| hideOnClick | Boolean | `true` | 点击菜单项后是否自动关闭菜单 |

### Options 项字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| key | String \| Number | 选项标识，作为 `select` 事件的第一参数；缺省时回退使用 `value`，两者均缺省则以数组索引作为列表 key |
| value | String \| Number | `key` 缺省时作为 `select` 事件的参数来源 |
| label | String | 菜单项显示文本 |
| icon | String | 左侧图标文本 |
| extra | String | 右侧辅助文本 |
| disabled | Boolean | 禁用该项，禁用项不触发 `select` 事件 |
| danger | Boolean | 危险操作样式（红色文字） |
| divided | Boolean | 在该项之前渲染一条分隔线 |

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| select | `(key, option)` | 点击未被禁用的菜单项时触发。`key` 为该项的 `key` 字段（缺省时为 `value` 字段），`option` 为该选项对象 |
| visible-change | `(visible: Boolean)` | 菜单显示 / 隐藏时触发 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| default | 触发元素（单一根元素） |
| menu | 自定义菜单面板，作用域参数 `close` 为关闭菜单的函数；未提供时按 `options` 渲染内置菜单 |

## Message 全局提示

以命令式调用在视口顶部居中显示的全局消息栈，同一时刻可堆叠多条，自动或点击关闭。消息内容支持字符串或选项对象。

### 方法

| 方法 | 参数 | 说明 |
| --- | --- | --- |
| message(options) | `options: String \| Object` | 通用方法：字符串直接作为提示文本，对象字段见下表。返回消息 id（`Number`；非浏览器环境返回 `undefined`） |
| message.info(text, options) | `text: String`，`options?: Number \| Object` | info 类型提示。`options` 为数字时直接作为 `duration`；为对象时合并入选项。返回消息 id |
| message.success(text, options) | 同上 | success 类型提示 |
| message.warning(text, options) | 同上 | warning 类型提示 |
| message.error(text, options) | 同上 | error 类型提示 |
| message.closeAll() | — | 关闭当前全部消息 |

### Options

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| message | String | `''` | 提示文本 |
| type | String | `'info'` | 消息类型：`info` / `success` / `warning` / `error`。通过 `message.info()` 等快捷方法调用时自动注入，通常无需手动指定 |
| duration | Number | `3000` | 自动关闭延时（毫秒）；设为 `0` 或负数时不自动关闭，仅能通过点击该条消息关闭 |

### MessageStack 实例方法

message 服务内部渲染一个 `MessageStack` 组件管理消息列表，该组件实例通过 `defineExpose` 暴露以下方法（通常无需直接使用）：

| 方法 | 参数 | 说明 |
| --- | --- | --- |
| add | `(options: String \| Object)` | 添加一条消息，返回消息 id |
| remove | `(id: Number)` | 按 id 移除一条消息；点击单条消息即调用它实现立即关闭 |
| closeAll | — | 清空消息列表 |

公开服务仅包装了 `add`（即 `message` / `message.info` 等的返回值）与 `closeAll`，未暴露按 id 关闭单条消息的快捷方法。

### 使用示例

```js
import { message } from 'neon-deck-ui'

// 快捷方法：第一个参数为提示文本，
// 第二个参数可传数字（作为 duration）或选项对象
message.info('正在扫描可用节点...')
message.success('同步完成 // 12 项已更新')
message.warning('链路延迟偏高', 2000)
message.error({ message: '认证失败', duration: 5000 })

// 通用方法：只接受一个参数（字符串或选项对象），返回消息 id
const id = message({ type: 'error', message: '认证失败', duration: 5000 })

// 关闭全部
message.closeAll()
```

### 全局属性 $message

全量引入（`app.use(NeonDeckUI)`）时，服务会同时挂载到全局属性 `app.config.globalProperties.$message`：

```js
// 选项式组件（Options API）
this.$message.success('链路已建立')
this.$message.closeAll()
```

在组合式 API（`<script setup>`）中，推荐直接具名导入使用：

```vue
<script setup>
import { message } from 'neon-deck-ui'

message.success('链路已建立')
</script>
```

## 浮层公共行为

以下行为以各组件源码实现为准：

- **placement 取值**（Tooltip / Popover / Dropdown）：支持 `top` / `bottom` / `left` / `right` 四个方向，可加 `-start` / `-end` 后缀控制与触发元素的对齐方式（如 `bottom-start`、`top-end`），无后缀时居中对齐。定位基于触发元素与浮层的实际尺寸计算，超出视口时自动做简单翻转与边界收敛（保留 4px 视口安全边距）。各组件默认值：Tooltip `top`、Popover `bottom`、Dropdown `bottom-start`。Drawer 的 `placement` 为弹出方向（`right | left | top | bottom`），不属于定位算法。
- **trigger 取值**（Popover / Dropdown）：`click`（点击触发器切换显示）或 `hover`（悬停延迟显示 / 移出延迟隐藏，悬停在浮层内可保持显示）。Tooltip 未提供 `trigger` 属性，固定由鼠标悬停与键盘焦点（`focusin` / `focusout`）触发。
- **Escape 关闭**：Modal 与 Drawer 在 `closable` 为 `true` 时按 Escape 触发 `cancel('esc')` 并关闭；Popover 与 Dropdown 在打开状态下按 Escape 直接隐藏；Tooltip、Loading、Alert 无 Escape 处理。
- **点击遮罩关闭**：Modal 与 Drawer 的 `maskClosable` 默认为 `true`，点击遮罩空白处（`mousedown.self`）触发 `cancel('mask')`；点击对话框 / 面板本体不会关闭。
- **点击外部关闭**：Popover 与 Dropdown 在点击触发器和浮层之外的区域时自动隐藏。
- **滚动锁定**：Modal 与 Drawer 打开期间锁定 `body` 滚动，支持多层嵌套计数，全部关闭后恢复。
- **层级管理**：Modal / Drawer / Tooltip / Popover / Dropdown 每次打开时获取自增 z-index（全局种子从 2000 开始逐次加一，后打开的浮层在上）；Loading 全屏模式固定 z-index 3000；message 容器使用主题令牌 `--nd-z-message`。
- **传送位置**：Modal、Drawer、Tooltip、Popover、Dropdown 均传送到 `body` 渲染；Loading 仅在 `fullscreen` 模式下传送到 `body`。
- **属性透传**：Tooltip、Popover、Dropdown 均设置 `inheritAttrs: false`，未被声明为 prop 的属性（如 `class`、`style`）会透传到触发元素上。
