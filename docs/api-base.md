# 基础组件 API

neon-deck-ui 基础录入类组件的 API 参考，涵盖按钮、输入框、数字输入框、选择器、多选框、多选框组、单选框、单选框组、开关、滑块、表单与表单项共 12 个组件。所有组件均已通过 `app.use(NeonDeckUI)` 全局注册（组件名 `NdXxx`，模板中使用 kebab-case 标签如 `<nd-button>`），也可从 `neon-deck-ui` 具名导入。

## Button 按钮

霓虹切角风格的按钮，提供 8 种色彩类型、3 种尺寸、朴素 / 块级 / 加载等状态，并支持图标插槽。

```vue
<template>
  <nd-button>默认按钮</nd-button>
  <nd-button type="primary">主要按钮</nd-button>
  <nd-button type="danger" plain block @click="onClick">危险操作</nd-button>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | `String` | `'default'` | 按钮类型，可选 `default` / `primary` / `secondary` / `success` / `warning` / `danger` / `ghost` / `text` |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md` / `lg` |
| loading | `Boolean` | `false` | 加载中状态：显示旋转 spinner（替换图标），按钮同时被禁用且不再触发 `click` |
| disabled | `Boolean` | `false` | 是否禁用 |
| block | `Boolean` | `false` | 是否为块级按钮，占满整行宽度 |
| plain | `Boolean` | `false` | 朴素样式，去掉渐变底色改为透明底 |
| shape | `String` | `'cut'` | 形状，可选 `cut`（默认切角）/ `round`（胶囊）/ `square`（圆角直角） |
| nativeType | `String` | `'button'` | 原生 `type` 属性，可选 `button` / `submit` / `reset`（设为 `submit` 时可在 `nd-form` 中触发表单提交） |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| click | `(event: MouseEvent)` | 点击按钮时触发；`disabled` 或 `loading` 状态下不触发 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| icon | — | 图标内容，显示在文本左侧（`loading` 时被 spinner 替换，不渲染） |
| default | — | 按钮文本内容 |

## Input 输入框

单行 / 多行文本输入框，支持前后缀插槽、一键清空、字数上限，并自动联动表单校验。

```vue
<script setup>
import { ref } from 'vue'

const name = ref('')
</script>

<template>
  <nd-input v-model="name" placeholder="请输入代号" clearable />

  <!-- textarea 模式 -->
  <nd-input v-model="name" type="textarea" :rows="4" maxlength="200" />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `String \| Number` | `''` | 输入值，配合 `v-model` 使用 |
| type | `String` | `'text'` | 输入类型，可为原生 input 类型（`text` / `password` / `email` 等）；为 `textarea` 时渲染为多行文本域 |
| placeholder | `String` | `''` | 占位提示文本 |
| disabled | `Boolean` | `false` | 是否禁用 |
| readonly | `Boolean` | `false` | 是否只读 |
| clearable | `Boolean` | `false` | 是否显示清空按钮（仅在有值且非禁用 / 只读时显示） |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md` / `lg` |
| rows | `Number` | `3` | 文本域行数，仅在 `type` 为 `textarea` 时生效 |
| maxlength | `String \| Number` | `undefined` | 最大可输入长度，透传给原生元素 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | `v-model` 值更新时触发 |
| input | `(value: string)` | 输入时触发，参数为当前输入值 |
| change | `(value: string)` | 原生 `change` 事件触发时（失焦且值有变化），参数为当前值 |
| focus | `(event: FocusEvent)` | 获得焦点时触发 |
| blur | `(event: FocusEvent)` | 失去焦点时触发 |
| clear | `()` | 点击清空按钮时触发；同时会发出值为 `''` 的 `update:modelValue` / `input` / `change`，并重新聚焦输入框 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| prefix | — | 输入框前缀内容 |
| suffix | — | 输入框后缀内容 |

### 方法

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| focus | — | — | 聚焦输入框 |
| blur | — | — | 取消焦点 |
| inputRef | — | — | 内部原生 `input` / `textarea` 元素的 ref |

其他说明：

- `v-model` 对应 `modelValue` / `update:modelValue`，值为 `null` / `undefined` 时内部按 `''` 处理。
- 组件设置了 `inheritAttrs: false`：传入的 `class` / `style` 应用于根元素，其余 attrs（如 `name`、`autocomplete`）透传给内部 `input` / `textarea`。
- 嵌套在 `nd-form-item` 内时自动联动校验：输入触发 `onFieldChange`，失焦触发 `onFieldBlur`；校验出错时输入框显示错误边框（详见 [FormItem](#formitem-表单项)）。

## InputNumber 数字输入框

带步进按钮的数字输入框，数值被约束在 `[min, max]` 区间内，可指定小数精度，并支持键盘方向键步进。

```vue
<script setup>
import { ref } from 'vue'

const age = ref(18)
</script>

<template>
  <nd-input-number v-model="age" :min="0" :max="150" :step="1" />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `Number` | `undefined` | 当前数值，配合 `v-model` 使用 |
| min | `Number` | `-Infinity` | 最小值，超出会被收敛 |
| max | `Number` | `Infinity` | 最大值，超出会被收敛 |
| step | `Number` | `1` | 步长，用于按钮与键盘步进 |
| precision | `Number` | `undefined` | 数值精度（小数位数）；设置后显示按 `toFixed` 格式化，取值按四舍五入处理 |
| placeholder | `String` | `''` | 占位提示文本 |
| disabled | `Boolean` | `false` | 是否禁用 |
| readonly | `Boolean` | `false` | 是否只读（只读时按钮与键盘步进无效） |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md` / `lg` |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: number)` | `v-model` 值更新时触发；输入过程中输入了有效数字即实时更新 |
| change | `(value: number)` | 提交值（失焦、按钮步进或键盘步进）且与当前值不同时触发 |
| focus | `(event: FocusEvent)` | 获得焦点时触发 |
| blur | `(event: FocusEvent)` | 失去焦点时触发，失焦时会对输入内容做区间收敛与精度处理 |

其他说明：

- 达到 `min` 时减按钮自动禁用，达到 `max` 时加按钮自动禁用。
- 键盘 `ArrowUp` / `ArrowDown` 可步进增减。
- 失焦时若输入为空或非数字，输入框回显为当前 `modelValue`，不发出任何事件。

## Select 选择器

下拉选择器，支持单选 / 多选、选项过滤、一键清空、选项禁用；下拉面板挂载于 `body` 并自动跟随定位。

```vue
<script setup>
import { ref } from 'vue'

const city = ref()
const cities = ref([])
const options = [
  { label: '夜之城', value: 'nc' },
  { label: '新东京', value: 'nt' },
  { label: '禁区', value: 'zx', disabled: true },
]
</script>

<template>
  <!-- 单选 -->
  <nd-select v-model="city" :options="options" placeholder="请选择城市" clearable />

  <!-- 多选 + 过滤 -->
  <nd-select v-model="cities" :options="options" multiple filterable />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `String \| Number \| Boolean \| Array` | `undefined` | 选中值，配合 `v-model` 使用；`multiple` 模式下为数组 |
| options | `Array` | `[]` | 选项数组，字段见下方「options 字段」 |
| placeholder | `String` | `'请选择'` | 未选中时的占位提示 |
| clearable | `Boolean` | `false` | 是否显示清空按钮（仅在有选中值且非禁用时显示） |
| disabled | `Boolean` | `false` | 是否禁用；禁用时若面板已展开会自动收起 |
| multiple | `Boolean` | `false` | 是否多选；多选时 `v-model` 为选中值数组，选项点击为切换选中，面板不自动关闭 |
| filterable | `Boolean` | `false` | 是否可搜索过滤：面板顶部显示输入框，按选项 `label` 做不区分大小写的包含匹配 |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md` / `lg` |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string \| number \| boolean \| Array)` | `v-model` 值更新时触发 |
| change | `(value: string \| number \| boolean \| Array)` | 选中 / 取消选中 / 移除标签 / 清空导致值变化时触发 |
| clear | `()` | 点击清空按钮时触发；清空后单选值为 `undefined`，多选值为 `[]` |
| visible-change | `(visible: boolean)` | 下拉面板展开 / 收起时触发 |

### options 字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| label | `String` | 选项显示文本，也作为 `filterable` 过滤的匹配依据 |
| value | `String \| Number \| Boolean` | 选项值 |
| disabled | `Boolean` | 是否禁用该选项（禁用项不可选） |

其他说明：

- 组件设置了 `inheritAttrs: false`，attrs 透传到根元素。
- 下拉面板通过 `Teleport` 挂载到 `body`，采用固定定位并随窗口滚动 / 缩放自动更新位置；点击面板外部或按 `ESC` 关闭。
- 多选时选中项以标签形式展示，点击标签上的 `×` 可移除单个选中项。
- 过滤后无匹配项时面板显示 `// NO MATCH`。

## Checkbox 多选框

多选框，可单独使用（`v-model` 为布尔勾选态），也可嵌套在 `nd-checkbox-group` 中作为选项使用。

```vue
<script setup>
import { ref } from 'vue'

const checked = ref(false)
</script>

<template>
  <nd-checkbox v-model="checked">记住登录状态</nd-checkbox>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `Boolean` | `false` | 单独使用时的勾选状态，配合 `v-model` 使用；在 `nd-checkbox-group` 内使用时被忽略 |
| value | `String \| Number \| Boolean` | `undefined` | 在组内的选项值；未设置时取 `label` 作为选项值 |
| label | `String \| Number` | `''` | 显示文本；同时也作为 `value` 的兜底（组内至少设置 `value` 或 `label` 之一） |
| disabled | `Boolean` | `false` | 是否禁用；在组内时组级禁用同样生效 |
| indeterminate | `Boolean` | `false` | 不确定态：在未选中时以「-」样式展示（仅视觉效果，不参与勾选逻辑） |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(checked: boolean)` | 单独使用时切换勾选触发；组内使用时不触发（由 `nd-checkbox-group` 统一发出） |
| change | `(checked: boolean)` | 同上，勾选状态变化时触发 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 自定义显示文本，未传时显示 `label` |

## CheckboxGroup 多选框组

多选框组容器，用 `v-model` 数组统一管理一组 `nd-checkbox` 的选中状态，支持选中数量上下限。

```vue
<script setup>
import { ref } from 'vue'

const skills = ref([])
</script>

<template>
  <nd-checkbox-group v-model="skills" :max="3">
    <nd-checkbox value="js" label="JavaScript" />
    <nd-checkbox value="vue" label="Vue" />
    <nd-checkbox value="rust" label="Rust" />
  </nd-checkbox-group>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `Array` | `[]` | 选中的选项值数组，配合 `v-model` 使用 |
| disabled | `Boolean` | `false` | 是否禁用整组（通过注入上下文使组内所有多选框禁用） |
| min | `Number` | `undefined` | 最少选中数：已选中数量不大于 `min` 时禁止再取消 |
| max | `Number` | `undefined` | 最多选中数：已选中数量达到 `max` 时禁止再选择 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: Array)` | `v-model` 值更新时触发 |
| change | `(value: Array)` | 选中项变化（且未触达 `min` / `max` 限制）时触发 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 通常嵌套多个 `nd-checkbox` |

## Radio 单选框

单选框，可嵌套在 `nd-radio-group` 中作为选项使用，也可单独使用（`v-model` 绑定「当前选中项的值」）。

```vue
<script setup>
import { ref } from 'vue'

const plan = ref('a')
</script>

<template>
  <!-- 单独使用：v-model 为选中项的 value -->
  <nd-radio v-model="plan" value="a" label="方案 A" />
  <nd-radio v-model="plan" value="b" label="方案 B" />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `String \| Number \| Boolean` | `undefined` | 单独使用时的选中值，与自身选项值比对；在 `nd-radio-group` 内使用时被忽略 |
| value | `String \| Number \| Boolean` | `undefined` | 选项值；未设置时取 `label` |
| label | `String \| Number` | `''` | 显示文本，同时是 `value` 的兜底 |
| disabled | `Boolean` | `false` | 是否禁用；在组内时组级禁用同样生效 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string \| number \| boolean)` | 单独使用、点击未选中项时触发，参数为该项的选项值；组内使用时不触发 |
| change | `(value: string \| number \| boolean)` | 同上 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 自定义显示文本，未传时显示 `label` |

## RadioGroup 单选框组

单选框组容器，`v-model` 为当前选中项的值，通过注入上下文管理组内 `nd-radio`。

```vue
<script setup>
import { ref } from 'vue'

const plan = ref('a')
</script>

<template>
  <nd-radio-group v-model="plan">
    <nd-radio value="a" label="方案 A" />
    <nd-radio value="b" label="方案 B" />
  </nd-radio-group>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `String \| Number \| Boolean` | `undefined` | 当前选中项的值，配合 `v-model` 使用 |
| disabled | `Boolean` | `false` | 是否禁用整组 |
| name | `String` | `''` | 组标识。声明于 props，当前版本源码内部未引用（保留字段） |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string \| number \| boolean)` | `v-model` 值更新时触发；点击当前已选中项时为空操作，不触发 |
| change | `(value: string \| number \| boolean)` | 选中项变化时触发 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 通常嵌套多个 `nd-radio` |

## Switch 开关

切换开关，轨道内置 `ON` / `OFF` 文案，支持自定义开 / 关状态的附加文字。

```vue
<script setup>
import { ref } from 'vue'

const enabled = ref(false)
</script>

<template>
  <nd-switch v-model="enabled" active-text="已启用" inactive-text="已停用" />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `Boolean` | `false` | 开关状态，配合 `v-model` 使用 |
| disabled | `Boolean` | `false` | 是否禁用 |
| activeText | `String` | `''` | 开启状态时显示的附加文字（位于开关右侧） |
| inactiveText | `String` | `''` | 关闭状态时显示的附加文字 |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md`；`sm` 模式下不显示轨道内的 `ON` / `OFF` 文案 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: boolean)` | `v-model` 值更新时触发 |
| change | `(value: boolean)` | 开关状态变化时触发 |

## Slider 滑块

滑块选择器，支持指针拖动、点击轨道定位与键盘方向键步进，可显示当前值与步进刻度。

```vue
<script setup>
import { ref } from 'vue'

const power = ref(30)
</script>

<template>
  <nd-slider v-model="power" :step="10" show-stops />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `Number` | `0` | 当前值，配合 `v-model` 使用 |
| min | `Number` | `0` | 最小值 |
| max | `Number` | `100` | 最大值 |
| step | `Number` | `1` | 步长，取值会按步长取整并对齐 `min` |
| disabled | `Boolean` | `false` | 是否禁用（禁用后不可拖动、点击与键盘操作） |
| showValue | `Boolean` | `true` | 是否在右侧显示当前值 |
| showStops | `Boolean` | `false` | 是否显示步进刻度点；当 `(max - min) / step` 大于 20 时不显示 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: number)` | `v-model` 值更新时触发（拖动过程、点击轨道、键盘步进导致值变化时） |
| change | `(value: number)` | 与 `update:modelValue` 同步触发，值为变化后的新值 |

其他说明：

- 拖动滑块或点击轨道即可按指针位置换算数值，并自动按 `step` 取整、收敛到 `[min, max]`。
- 键盘操作：`ArrowRight` / `ArrowUp` 增加一个 `step`，`ArrowLeft` / `ArrowDown` 减少一个 `step`。

## Form 表单

表单容器，统一管理表单数据与校验规则，提供整表校验、单字段校验、重置与清除校验能力。

```vue
<script setup>
import { reactive, ref } from 'vue'

const formRef = ref()
const model = reactive({ name: '', city: '' })
const rules = {
  name: [{ required: true, message: '请输入代号', trigger: 'blur' }],
  city: [{ required: true, message: '请选择城市', trigger: 'change' }],
}
const options = [
  { label: '夜之城', value: 'nc' },
  { label: '新东京', value: 'nt' },
]

async function onSubmit() {
  const valid = await formRef.value.validate()
  if (valid) {
    // 校验通过，提交数据
  }
}
</script>

<template>
  <nd-form ref="formRef" :model="model" :rules="rules" label-width="80" @submit="onSubmit">
    <nd-form-item label="代号" prop="name">
      <nd-input v-model="model.name" />
    </nd-form-item>
    <nd-form-item label="城市" prop="city">
      <nd-select v-model="model.city" :options="options" />
    </nd-form-item>
    <nd-form-item>
      <nd-button type="primary" native-type="submit">提交</nd-button>
    </nd-form-item>
  </nd-form>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| model | `Object` | `{}` | 表单数据对象，`nd-form-item` 按 `prop` 从中读取字段值，重置时也写回该对象 |
| rules | `Object` | `{}` | 表单级校验规则，键为字段名（与 `nd-form-item` 的 `prop` 对应），值为规则对象或规则数组 |
| labelWidth | `String \| Number` | `'auto'` | 标签宽度；数字按 `px` 处理，通过 CSS 变量下发 |
| labelPosition | `String` | `'right'` | 标签位置，可选 `left` / `right` / `top` |
| disabled | `Boolean` | `false` | 表单禁用状态。仅作用于根元素样式类，当前版本录入控件不会据此自动禁用，需在各控件上单独设置 `disabled` |
| size | `String` | `'md'` | 表单尺寸，可选 `sm` / `md` / `lg`，通过注入上下文下发并作用于根元素样式 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| validate | `(valid: boolean)` | `validate()` 完成后触发，参数为是否全部通过 |
| submit | `(event: SubmitEvent)` | 原生表单提交被阻止默认行为后触发（如内部按钮 `native-type="submit"` 被点击） |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 表单内容，通常为若干 `nd-form-item` |

### 方法

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| validate | — | `Promise<boolean>` | 并行校验全部已注册的 `nd-form-item`：全部通过时 `resolve(true)`，任一失败时 `resolve(false)`；**该 Promise 永远不会被 reject**。完成后同时发出 `validate` 事件 |
| validateField | `(prop: string)` | `Promise<boolean>` | 校验 `prop` 对应的表单项，返回其校验结果；找不到对应表单项时直接 `resolve(true)` |
| resetFields | — | — | 调用各表单项的 `reset`，把 `model` 中对应字段恢复为初始值并清除校验状态 |
| clearValidate | — | — | 清除全部表单项的校验状态与错误信息 |

注入上下文：Form 通过 `provide('ndForm')` 向 `nd-form-item` 提供 `model`、`rules`（computed）、`disabled`（computed）、`size`（computed）以及字段注册接口 `register` / `unregister`（表单项挂载时注册、卸载时注销）、`validateField` 与 `validate`。

## FormItem 表单项

表单项容器，负责标签渲染、必填标识、错误信息展示，并作为 Form 与录入控件之间的校验桥梁。

```vue
<template>
  <nd-form-item label="用户名" prop="username">
    <nd-input v-model="model.username" />
  </nd-form-item>
</template>
```

通常嵌套在 `nd-form` 内使用，完整示例见 [Form](#form-表单) 一节。

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| prop | `String` | `''` | 字段名，对应 Form 的 `model` / `rules` 中的键，支持 `.` 分隔的嵌套路径（如 `user.name`） |
| label | `String` | `''` | 标签文本 |
| rules | `Array \| Object` | `[]` | 本项自身的校验规则（对象会被当作单条规则），与 Form 的 `rules[prop]` 合并，表单级规则在前、自身规则在后 |
| required | `Boolean` | `undefined` | 是否显示必填星号。显式设置时优先于规则推断（设为 `false` 可在含 `required` 规则时隐藏星号） |
| showMessage | `Boolean` | `true` | 校验失败时是否显示错误信息 |
| labelWidth | `String \| Number` | `undefined` | 单独设置本项标签宽度（数字按 `px` 处理），覆盖 Form 的 `labelWidth` |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 表单控件内容 |
| label | — | 自定义标签内容，替换 `label` 文本 |

### rules 规则字段

单条规则对象支持以下字段（校验逻辑位于库内置的 `validateRule` 工具中）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| required | `Boolean` | 是否必填。空值指 `undefined` / `null` / `''` / 空数组；未通过时默认提示「该字段为必填项」 |
| type | `String` | 内置类型校验，可选 `email` / `number` / `url`，默认提示分别为「邮箱格式不正确」/「请输入数字」/「链接格式不正确」 |
| min | `Number` | 下限：值为数字（或 `type` 为 `number`）时比较数值大小，值为字符串 / 数组时比较长度；默认提示「不能小于 x」或「长度不能少于 x」 |
| max | `Number` | 上限，判定逻辑同 `min`；默认提示「不能大于 x」或「长度不能超过 x」 |
| pattern | `RegExp` | 正则校验，对 `String(value)` 执行 `test`；默认提示「格式不正确」 |
| validator | `Function` | 自定义校验器，签名 `(rule, value, callback, model)`，详见下方说明 |
| trigger | `String` | 触发时机，`'change'` / `'blur'`；未指定 `trigger` 的规则在任何时机校验时都会执行，指定了则仅在匹配的触发下执行 |
| message | `String` | 自定义错误提示，优先于各内置默认文案 |

`validator` 校验器支持三种风格，返回错误为字符串时直接作为错误信息，为 `Error` 对象时取其 `message`（其次取 `rule.message`，最后回退「校验失败」）：

- 回调风格：调用 `callback(err)`，`err` 为空值（`null` / `undefined` 等）表示通过；
- Promise 风格：返回 Promise，`resolve`（除 `resolve(false)` 外）视为通过，`resolve(false)` 或 `reject` 视为失败；
- 同步风格：直接返回 `false` 视为失败，返回 `undefined` 表示等待回调，抛出异常视为失败。

校验过程说明：

- 校验状态 `validateState` 依次为 `''`（未校验）/ `'validating'`（校验中）/ `'error'`（失败）/ `'success'`（通过）。
- 每次校验按合并后的规则顺序执行，命中第一条错误即停止并展示 `message`；无规则时直接置为 `success`。
- 无 `defineEmits` 事件、无 `defineExpose` 方法。

注入与联动：

- FormItem 注入 Form 提供的 `ndForm` 上下文，读取 `model` / `rules`，并在挂载 / 卸载时通过 `register` / `unregister` 注册自身字段（包含 `prop`、`validate`、`clearValidate`、`reset`）。
- FormItem 通过 `provide('ndFormItem')` 向内部录入控件（`nd-input`、`nd-input-number`、`nd-select`、`nd-checkbox`、`nd-radio`、`nd-switch`、`nd-slider` 等）提供 `validateState`、`errorMessage`、`onFieldChange()`、`onFieldBlur()`，这些控件会自动注入并联动校验、显示错误态。
- 触发规则：控件**失焦**时校验 `trigger` 为 `blur` 及未指定 `trigger` 的规则；控件**值变化**时，仅当该项已处于校验错误状态、或存在显式 `trigger: 'change'` 的规则时才重新校验。
- `resetFields()` 的行为：把挂载时记录的字段初始值克隆写回 `model` 中 `prop` 对应的路径（支持嵌套路径），随后清除校验状态。
