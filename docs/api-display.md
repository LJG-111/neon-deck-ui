# 展示组件 API

neon-deck-ui 展示类组件的 API 参考，涵盖标签、徽标、头像、卡片、表格、进度条、时间轴、折叠面板、标签页、空状态、骨架屏、分割线、轮播图、轮播图项、图片与图标共 18 个组件。所有组件均已通过 `app.use(NeonDeckUI)` 全局注册（组件名 `NdXxx`，模板中使用 kebab-case 标签如 `<nd-tag>`），也可从 `neon-deck-ui` 具名导入。

## Tag 标签

用于展示状态、分类等轻量信息的霓虹切角标签，自带发光圆点，可选可关闭。

```vue
<template>
  <nd-tag>运行中</nd-tag>
  <nd-tag type="red" effect="solid" size="sm">异常</nd-tag>
  <nd-tag type="violet" effect="outline" closable @close="onClose">已归档</nd-tag>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | `String` | `'cyan'` | 标签色彩类型，可选 `cyan` / `magenta` / `lime` / `amber` / `red` / `violet` / `default` |
| effect | `String` | `'light'` | 视觉风格，可选 `light`（半透明底）/ `solid`（实底）/ `outline`（虚线描边） |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md` |
| closable | `Boolean` | `false` | 是否显示关闭按钮，点击后触发 `close` 事件（组件本身不移除自身，删除逻辑由外部实现） |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| close | `(event: MouseEvent)` | 点击关闭按钮时触发，参数为原生的鼠标点击事件对象 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 标签文本内容 |

## Badge 徽标

数字 / 状态徽标。包裹内容时以 `sup` 角标形式悬浮在右上角；不传默认插槽时独立显示为胶囊形态。

```vue
<template>
  <!-- 包裹模式：角标悬浮于右上角 -->
  <nd-badge :value="9" type="cyan">
    <button>消息</button>
  </nd-badge>

  <!-- 独立模式：直接渲染胶囊 -->
  <nd-badge :value="120" />
  <nd-badge dot />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `String \| Number` | `''` | 徽标内容。为数字且超过 `max` 时显示 `max+`（如 `99+`）；为非数字字符串时原样显示；为 `''` / `null` / `undefined` 时不显示（`dot` 模式除外） |
| max | `Number` | `99` | 数字封顶值，超过后显示 `max+` |
| dot | `Boolean` | `false` | 小圆点模式，不显示数字，始终可见 |
| type | `String` | `'red'` | 颜色类型，可选 `cyan` / `magenta` / `lime` / `amber` / `red` / `violet` |
| showZero | `Boolean` | `false` | 数值为 `0` 时是否仍显示（默认 `0` 隐藏，非 `0` 数字与 `dot` 模式不受影响） |
| color | `String` | `''` | 自定义徽标背景色（如 `'#0ff'`），设置后优先于 `type` 的颜色 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 需要挂载角标的目标内容；传入后进入「包裹模式」，未传时渲染为独立胶囊 |

## Avatar 头像

头像组件，支持图片与自动缩略文字两种展示；图片加载失败时自动回退为文字头像。

```vue
<template>
  <nd-avatar src="/user.png" alt="Lv Hua" :size="48" />
  <nd-avatar text="霓虹" shape="square" size="56px" />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| src | `String` | `''` | 图片地址；为空或加载失败（`error`）时显示文字头像，`src` 变化后失败状态会被重置 |
| alt | `String` | `''` | 图片替代文字；未传 `text` 时也会作为生成缩略文字的兜底来源 |
| size | `Number \| String` | `40` | 头像尺寸。数字按 `px` 处理，字符串原样作为 CSS 宽高（如 `'56px'`、`'2em'`）；字号按尺寸自动计算 |
| shape | `String` | `'circle'` | 形状，可选 `circle`（圆形）/ `square`（切角方形） |
| text | `String` | `''` | 无图时展示的缩略文字来源（优先于 `alt`）。中文取前 2 字；英文多词取首字母缩写（如 `John Doe` → `JD`）；其余取前 2 字符并大写；完全为空时显示 `?` |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 自定义无图状态的内容，替换默认的自动缩略文字 |

## Card 卡片

信息容器卡片，支持标题 / 副标题、自定义头部与底部、悬停浮起效果及加载态。

```vue
<template>
  <nd-card title="系统状态" subtitle="SYSTEM STATUS" hoverable>
    <p>核心模块运行正常，延迟 12ms。</p>
    <template #footer>
      <button>查看详情</button>
    </template>
  </nd-card>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| title | `String` | `''` | 卡片标题，位于头部左侧（存在 `title` / `subtitle` / `#header` / `#extra` 任一内容时才渲染头部） |
| subtitle | `String` | `''` | 副标题，显示在标题下方 |
| bordered | `Boolean` | `true` | 是否显示边框 |
| hoverable | `Boolean` | `false` | 悬停时上浮 + 辉光效果 |
| padding | `String \| Number` | `undefined` | 内容区内边距，数字按 `px` 处理；未设置时使用内置 `18px` |
| loading | `Boolean` | `false` | 加载态：显示 `LOADING...` 动画并隐藏默认插槽内容 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 卡片主体内容 |
| header | — | 自定义头部，替换默认的 `title` + `subtitle` 渲染 |
| extra | — | 头部右侧额外区域（如操作按钮） |
| footer | — | 底部区域，提供时才渲染 |

## Table 数据表格

基于 `columns` 配置的数据表格，支持自定义单元格渲染（`render` 或作用域插槽）、斑马纹、边框、加载与空数据态。

```vue
<script setup>
const columns = [
  { key: 'name', title: '名称', width: 140 },
  { key: 'status', title: '状态', align: 'center' },
  { key: 'score', title: '评分', minWidth: 120, align: 'right' },
]
const data = [
  { name: '节点 A', status: 'online', score: 96 },
  { name: '节点 B', status: 'offline', score: 42 },
]
</script>

<template>
  <nd-table :columns="columns" :data="data" stripe row-key="name" />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| columns | `Array` | `[]` | 列配置数组，字段见下表 |
| data | `Array` | `[]` | 行数据数组；为空且非加载态时显示空数据区 |
| loading | `Boolean` | `false` | 加载态，覆盖在表格之上 |
| stripe | `Boolean` | `false` | 斑马纹（偶数行底色） |
| bordered | `Boolean` | `false` | 单元格竖向边框 |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md` |
| emptyText | `String` | `'// NO DATA'` | 无数据时的提示文案，可被 `#empty` 插槽替换 |
| rowKey | `String \| Function` | `''` | 行 `key`。字符串取 `row[rowKey]`；函数签名 `(row) => key`；未设置时使用行索引 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| row-click | `(row: object, index: number)` | 点击行时触发，参数为该行数据对象与行索引 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| `#cell-{key}` | `row`（行数据）、`column`（列配置）、`value`（`row[col.key]`）、`index`（行索引） | 某列的单元格内容，`{key}` 为对应列的 `key`，优先级高于列的 `render` |
| empty | — | 空数据时的自定义展示，替换 `emptyText` 文案 |

### columns 字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| key | `String` | 字段名，作为列的唯一标识并用于取单元格值 `row[key]` |
| title | `String` | 表头文案 |
| width | `Number \| String` | 列宽度，数字按 `px` 处理，字符串原样作为 CSS 宽度 |
| minWidth | `Number \| String` | 列最小宽度，规则同 `width` |
| align | `String` | 单元格对齐，可选 `left`（默认）/ `center` / `right` |
| render | `Function` | 自定义单元格渲染，签名 `(row, index) => VNode`（需用 `h()` 返回 VNode），会作为渲染函数组件执行 |

单元格内容的取值优先级：`#cell-{key}` 插槽 > 列 `render` > 默认格式化（`null` / `undefined` / `''` 显示为 `—`，布尔值显示 `TRUE` / `FALSE`，其余原样输出）。

使用 `render` 的示例：

```vue
<script setup>
import { h } from 'vue'

const columns = [
  {
    key: 'status',
    title: '状态',
    render: (row) => h('span', { style: { color: row.status === 'online' ? '#0f0' : '#f33' } }, row.status),
  },
]
</script>
```

## Progress 进度条

线性或环形进度条，自动按进度映射状态色，支持自定义颜色与文案显隐。

```vue
<template>
  <nd-progress :percentage="62" />
  <nd-progress type="circle" :percentage="45" :size="120" status="warning" />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| percentage | `Number` | `0` | 进度百分比，非数字与越界值会被自动钳制到 `0` – `100` |
| type | `String` | `'line'` | 形态，可选 `line`（线性）/ `circle`（环形） |
| status | `String` | `''` | 状态，可选 `''` / `success` / `warning` / `error`；未设置且进度达到 `100` 时自动视为 `success` |
| color | `String` | `''` | 自定义进度颜色，优先于状态色（`normal` → 青色、`success` → 绿、`warning` → 琥珀、`error` → 红） |
| strokeWidth | `Number` | `8` | 进度条粗细（`px`），线性为轨道高度、环形为 SVG 描边宽度 |
| showText | `Boolean` | `true` | 是否显示百分比文案（线性在右侧、环形居中） |
| size | `Number` | `120` | 环形进度条直径（`px`），仅 `type="circle"` 时生效 |

## Timeline 时间轴

按时间顺序展示事件流，节点支持类型色与自定义颜色，内容区可用作用域插槽完全接管。

```vue
<script setup>
const items = [
  { time: '09:00', title: '系统启动', content: '自检完成，全部模块就绪。' },
  { time: '10:32', title: '链路告警', type: 'danger' },
  { time: '11:05', title: '恢复正常', type: 'success' },
]
</script>

<template>
  <nd-timeline :items="items" />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| items | `Array` | `[]` | 时间轴节点数组，字段见下表 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| item | `item`（当前节点数据）、`index`（节点索引） | 自定义单个节点的内容区，替换默认的 `time` / `title` / `content` 渲染 |

### items 字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| time | `String` | 时间文案，显示在内容区顶部（可选） |
| title | `String` | 事件标题（可选） |
| content | `String` | 事件描述（可选） |
| type | `String` | 节点类型，可选 `default` / `success` / `warning` / `danger` / `info`，控制节点默认颜色 |
| color | `String` | 自定义节点颜色（如 `'#0ff'`），设置后应用于节点边框、辉光与圆点，优先于 `type` 颜色 |

## Collapse 折叠面板

可折叠 / 展开的内容面板容器，需与 `CollapseItem`（`<nd-collapse-item>`）配合使用，支持手风琴与多开两种模式。

```vue
<script setup>
import { ref } from 'vue'
// 非手风琴模式：数组；手风琴模式：单值，如 ref('a')
const active = ref(['a'])
</script>

<template>
  <nd-collapse v-model="active">
    <nd-collapse-item name="a" title="面板一">面板一内容</nd-collapse-item>
    <nd-collapse-item name="b" title="面板二">面板二内容</nd-collapse-item>
  </nd-collapse>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| v-model (modelValue) | `Array \| String \| Number` | `[]` | 当前展开项。非手风琴模式为 `name` 数组；手风琴模式为单个 `name`，全部收起时为 `''` |
| accordion | `Boolean` | `false` | 手风琴模式：仅允许一个面板展开，`modelValue` 使用单值形式 |
| bordered | `Boolean` | `true` | 容器外边框与面板间分隔线 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value)` | `v-model` 更新，参数与新 `modelValue` 相同（见 `change`） |
| change | `(value)` | 展开状态变化时触发。手风琴模式下为单值（`name` 或全部收起时 `''`），非手风琴模式下为 `name` 数组 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 面板列表，应放置若干 `<nd-collapse-item>` |

## CollapseItem 折叠面板项

折叠面板的单个面板，必须作为 `<nd-collapse>` 的子组件使用。

```vue
<template>
  <nd-collapse v-model="active">
    <nd-collapse-item name="a">
      <template #title>自定义标题</template>
      面板内容
    </nd-collapse-item>
  </nd-collapse>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| name | `String \| Number` | — | **必填**。面板唯一标识，对应父组件 `modelValue` 中的值 |
| title | `String` | `''` | 面板标题文字，可被 `#title` 插槽替换 |
| disabled | `Boolean` | `false` | 禁用该面板的展开 / 收起 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 面板展开后的内容 |
| title | — | 自定义面板标题，替换 `title` 文字 |

## Tabs 标签页

页签导航，需与 `TabPane`（`<nd-tab-pane>`）配合使用，通过 `v-model` 绑定当前激活面板的 `name`。

```vue
<script setup>
import { ref } from 'vue'
const active = ref('a')
</script>

<template>
  <nd-tabs v-model="active" type="line">
    <nd-tab-pane name="a" label="概览">概览内容</nd-tab-pane>
    <nd-tab-pane name="b" label="日志">日志内容</nd-tab-pane>
    <nd-tab-pane name="c" label="配置" disabled>配置内容</nd-tab-pane>
  </nd-tabs>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| v-model (modelValue) | `String \| Number` | `''` | 当前激活面板的 `name`（对应 `TabPane` 的 `name`） |
| type | `String` | `'line'` | 风格，可选 `line`（下划线）/ `card`（卡片）/ `pill`（胶囊） |
| stretch | `Boolean` | `false` | 页签平分整行宽度并居中文字 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(name: String \| Number)` | `v-model` 更新，参数为被点击面板的 `name` |
| tab-change | `(name: String \| Number)` | 激活面板即将切换时触发，参数为新面板的 `name` |
| tab-click | `(pane: Object)` | 点击页签时触发，参数为该面板的信息对象（`{ name, label, disabled }`） |

点击禁用面板或当前已激活面板时不触发上述任何事件。

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 面板列表，应放置若干 `<nd-tab-pane>` |
| tab | `pane`（面板信息对象 `{ name, label, disabled }`） | 自定义页签文字，默认显示 `pane.label` |

## TabPane 标签页面板

标签页的单个面板，必须作为 `<nd-tabs>` 的子组件使用。

```vue
<template>
  <nd-tabs v-model="active">
    <nd-tab-pane name="a" label="概览">概览内容</nd-tab-pane>
  </nd-tabs>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| name | `String \| Number` | — | **必填**。面板唯一标识，对应父组件 `modelValue` |
| label | `String` | `''` | 页签上显示的文字，可被父级 `#tab` 插槽替换；运行时更新会同步到页签 |
| disabled | `Boolean` | `false` | 禁用该页签（不可点击且样式变淡） |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 面板内容；首次激活前不渲染（懒渲染），激活过之后使用 `v-show` 缓存切换 |

## Empty 空状态

空数据占位展示，内置赛博终端风格图形与描述文字，可在下方追加操作区。

```vue
<template>
  <nd-empty description="暂无记录">
    <button>刷新</button>
  </nd-empty>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| description | `String` | `'暂无数据'` | 描述文案 |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md` |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 底部操作区（如「刷新」按钮），提供内容时才渲染 |

## Skeleton 骨架屏

内容加载前的占位动画，`loading` 为 `false` 时切换为插槽中的真实内容。

```vue
<template>
  <nd-skeleton :loading="loading" :rows="4" title>
    <p>加载完成的真实内容</p>
  </nd-skeleton>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| loading | `Boolean` | `true` | `true` 时显示骨架屏，`false` 时渲染默认插槽内容 |
| rows | `Number` | `3` | 占位内容行数；行数大于 1 时最后一行宽度为 `62%`，其余为 `100%` |
| title | `Boolean` | `true` | 是否显示标题占位块（宽 `42%`） |
| animated | `Boolean` | `true` | 是否开启流光扫描动画 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 真实内容，仅在 `loading` 为 `false` 时渲染 |

## Divider 分割线

分隔内容的水平 / 垂直分割线，水平方向可携带居中 / 偏侧文案。

```vue
<template>
  <p>段落一</p>
  <nd-divider content="SECTION" content-position="left" border-style="solid" />
  <p>段落二</p>
  <span>左</span>
  <nd-divider direction="vertical" />
  <span>右</span>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| direction | `String` | `'horizontal'` | 方向，可选 `horizontal` / `vertical`；垂直模式为纯线条，文案不生效 |
| contentPosition | `String` | `'center'` | 文案位置，可选 `left` / `center` / `right`，仅水平方向生效 |
| borderStyle | `String` | `'dashed'` | 线型，可选 `solid` / `dashed` / `dotted` |
| content | `String` | `''` | 分割线上的文案；提供默认插槽时插槽内容优先 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 分割线文案内容，替换 `content` 属性的纯文本，仅水平方向且存在内容时渲染 |

## Carousel 轮播图

轮播图容器，需配合 `nd-carousel-item` 使用；支持自动播放、循环、横向 / 纵向方向、指示器位置与箭头显示方式。

```vue
<script setup>
import { ref } from 'vue'

const active = ref(0)
</script>

<template>
  <nd-carousel v-model="active" height="240px" :interval="4000" indicator-position="outside">
    <nd-carousel-item>
      <div class="slide slide-1">SLIDE 01</div>
    </nd-carousel-item>
    <nd-carousel-item>
      <div class="slide slide-2">SLIDE 02</div>
    </nd-carousel-item>
    <nd-carousel-item>
      <div class="slide slide-3">SLIDE 03</div>
    </nd-carousel-item>
  </nd-carousel>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `Number` | `0` | 当前激活项索引，配合 `v-model` 使用 |
| height | `String` | `'300px'` | 容器高度（任意合法 CSS 高度值） |
| autoplay | `Boolean` | `true` | 是否自动切换 |
| interval | `Number` | `3000` | 自动切换间隔（毫秒），最小 300 |
| loop | `Boolean` | `true` | 是否循环播放；为 `false` 时在首 / 尾项不再继续切换 |
| arrow | `String` | `'hover'` | 切换箭头显示方式，可选 `hover`（悬停时显示）/ `always` / `never` |
| indicatorPosition | `String` | `''` | 指示器位置，可选 `''`（容器内）/ `outside`（容器外下方） |
| direction | `String` | `'horizontal'` | 滚动方向，可选 `horizontal` / `vertical` |
| pauseOnHover | `Boolean` | `true` | 鼠标悬停时是否暂停自动切换 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(index: number)` | `v-model` 值更新时触发 |
| change | `(index: number)` | 激活项变化时触发 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 通常嵌套多个 `nd-carousel-item` |

### 方法

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| prev | — | — | 切换到上一项 |
| next | — | — | 切换到下一项 |
| goTo | `(index: number)` | — | 切换到指定项；索引越界时按 `loop` 设置处理 |
| play | — | — | 重新开始自动切换 |
| stop | — | — | 停止自动切换 |

其他说明：

- 未插入任何 `nd-carousel-item` 时容器内显示 `// NO SLIDES`。
- 仅有一项时不显示切换箭头，也不会自动切换。
- `autoplay` / `interval` 变化或幻灯片数量变化时，自动切换计时器会重新开始。

## CarouselItem 轮播图项

轮播图子项，必须嵌套在 `nd-carousel` 的默认插槽中，内容由默认插槽提供。

```vue
<nd-carousel v-model="active">
  <nd-carousel-item>
    <img src="/slide-1.jpg" alt="slide 1" style="width: 100%; height: 100%; object-fit: cover" />
  </nd-carousel-item>
</nd-carousel>
```

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 幻灯片内容 |

其他说明：

- 无 Props、无 Events、无 defineExpose 方法；子项在挂载时向所属 `nd-carousel` 注册，卸载时注销。
- 子项铺满轮播容器；非激活项处于隐藏状态（`display: none`），激活项按切换方向播放滑入动画。

## Image 图片

图片组件，提供加载占位、加载失败提示、懒加载与全屏预览（支持多图切换）。

```vue
<script setup>
const slides = ['/slide-1.jpg', '/slide-2.jpg']
</script>

<template>
  <nd-image src="/slide-1.jpg" alt="示例" :width="160" :height="120" fit="cover" />
  <nd-image src="/slide-1.jpg" alt="示例" :preview-src-list="slides" lazy />
  <nd-image src="/broken.jpg" alt="加载失败">
    <template #error><span>图片加载失败</span></template>
  </nd-image>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| src | `String` | `''` | 图片地址 |
| alt | `String` | `''` | 原生 `alt` 属性 |
| width | `String \| Number` | `''` | 宽度，数字按 `px` 处理 |
| height | `String \| Number` | `''` | 高度，数字按 `px` 处理 |
| fit | `String` | `'cover'` | 图片填充方式，对应原生 `object-fit` |
| lazy | `Boolean` | `false` | 是否懒加载：图片进入可视区域后才加载 |
| placeholder | `String` | `'LOADING...'` | 加载中显示的占位文案 |
| previewSrcList | `Array` | `[]` | 预览图地址列表；为非空数组时点击图片打开全屏预览 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| load | `(event: Event)` | 图片加载成功时触发 |
| error | `(event: Event)` | 图片加载失败时触发 |
| switch | `(index: number)` | 预览切换图片时触发，参数为新图片索引 |
| close | `()` | 预览关闭时触发 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| placeholder | — | 自定义加载中占位内容，替换 `placeholder` 文案 |
| error | — | 自定义加载失败内容 |

其他说明：

- 预览浮层传送至 `body` 渲染，打开期间锁定 `body` 滚动；点击遮罩、关闭按钮或按 `ESC` 关闭；多图时可通过左右箭头按钮或键盘 `←` / `→` 切换。
- 初始预览图片为 `previewSrcList` 中与 `src` 相等的一项，找不到时取第一项。

## Icon 图标

内置线性图标组件，提供一套 24x24 网格的描边 SVG 图标，支持自定义尺寸、颜色与旋转。

```vue
<template>
  <nd-icon name="terminal" :size="20" color="var(--nd-cyan)" />
  <nd-icon name="heart" :size="20" color="var(--nd-magenta)" />
  <nd-icon name="refresh" spin />
  <nd-button type="primary">
    <template #icon><nd-icon name="upload" :size="14" /></template>
    上传
  </nd-button>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| name | `String` | `''` | 图标名称，见下方内置图标列表；未知名称渲染为空 SVG |
| size | `Number \| String` | `'1em'` | 尺寸。数字或纯数字字符串按 `px` 处理，其他字符串原样作为 CSS 宽高（如 `'1em'`、`'20px'`） |
| color | `String` | `'currentColor'` | 描边颜色；默认继承当前文字颜色，也可传入任意 CSS 颜色值 |
| spin | `Boolean` | `false` | 是否持续旋转（1s 线性无限循环） |

其他说明：

- 图标为纯 SVG 描边实现，`aria-hidden="true"`，不参与无障碍朗读，可放在按钮插槽或文本旁。
- 内置图标（共 49 个）：
  - 操作：`check` `close` `plus` `minus` `search` `filter` `refresh` `more` `edit` `copy` `save` `trash` `download` `upload` `sliders`
  - 方向：`chevron-up` `chevron-down` `chevron-left` `chevron-right` `chevrons-left` `chevrons-right` `arrow-up` `arrow-down` `arrow-left` `arrow-right`
  - 常用：`calendar` `clock` `user` `home` `bell` `mail` `lock` `eye` `info` `warning` `error` `star` `heart` `link` `external`
  - 布局与终端：`menu` `grid` `list` `folder` `file` `terminal` `shield` `zap` `image`

