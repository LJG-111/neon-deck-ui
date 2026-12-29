# 基础组件 API

neon-deck-ui 基础录入类组件的 API 参考，涵盖按钮、输入框、数字输入框、选择器、多选框、多选框组、单选框、单选框组、开关、滑块、表单、表单项、上传、日期选择器、级联选择、树形控件、颜色选择器与评分共 18 个组件。所有组件均已通过 `app.use(NeonDeckUI)` 全局注册（组件名 `NdXxx`，模板中使用 kebab-case 标签如 `<nd-button>`），也可从 `neon-deck-ui` 具名导入。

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

## Upload 上传

文件上传组件，支持点击选择与拖拽上传、多选、类型 / 大小 / 数量限制、文件列表（进度、删除）、图片预览。组件**不内置任何后端地址**，需由使用者传入 `action` 上传地址或 `customRequest` 自定义上传函数。

```vue
<script setup>
import { ref } from 'vue'

const fileList = ref([])

// 方式一：传入上传地址
// <nd-upload v-model="fileList" action="https://your-server.example/upload" />

// 方式二：自定义上传（以下为模拟上传进度的示例）
function mockRequest({ file, onProgress, onSuccess }) {
  let percent = 0
  const timer = setInterval(() => {
    percent += 20
    onProgress(Math.min(percent, 100))
    if (percent >= 100) {
      clearInterval(timer)
      onSuccess({ url: '' })
    }
  }, 300)
  return () => clearInterval(timer)
}
</script>

<template>
  <nd-upload
    v-model="fileList"
    action="https://your-server.example/upload"
    :headers="{ Authorization: 'Bearer token' }"
    multiple
    accept=".jpg,.png,.pdf"
    :max-size="2"
    :limit="5"
    list-type="picture"
  >
    <template #tip>单个文件不超过 2MB，最多 5 个</template>
  </nd-upload>

  <nd-upload v-model="fileList" drag :custom-request="mockRequest">
    <span>拖拽或点击上传</span>
  </nd-upload>
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `Array` | `[]` | 文件列表，配合 `v-model` 使用，列表项字段见下方「文件对象」 |
| action | `String` | `''` | 上传地址，组件不内置任何后端地址 |
| name | `String` | `'file'` | 上传文件对应的字段名 |
| method | `String` | `'POST'` | 上传请求方法 |
| headers | `Object` | `{}` | 上传请求附带的请求头 |
| data | `Object` | `{}` | 随文件一并提交的表单数据 |
| withCredentials | `Boolean` | `false` | 上传请求是否携带 cookie |
| customRequest | `Function` | `null` | 自定义上传实现，签名见下方「customRequest」；传入后不再使用 `action` |
| autoUpload | `Boolean` | `true` | 选择文件后是否自动上传；为 `false` 时需调用 `submit()` |
| multiple | `Boolean` | `false` | 是否支持多选 |
| accept | `String` | `''` | 接受的文件类型，同原生 `input` 的 `accept`（如 `.jpg,.png,image/*`） |
| maxSize | `Number` | `undefined` | 单个文件大小上限（MB），超出时该文件状态置为 `error` 并触发 `error` |
| limit | `Number` | `undefined` | 文件数量上限；超出时新文件被拒绝并触发 `exceed`，达到上限后隐藏触发区域 |
| drag | `Boolean` | `false` | 是否启用拖拽上传（拖拽区域即触发区域） |
| disabled | `Boolean` | `false` | 是否禁用 |
| listType | `String` | `'text'` | 列表样式，可选 `text`（文本列表带进度条）/ `picture`（缩略图） |
| beforeUpload | `Function` | `null` | 上传前校验，参数为原生 `File`；返回 `false` / `Promise<false>` / 抛出异常时该文件被移出列表 |
| preview | `Boolean` | `true` | `listType` 为 `picture` 时，点击图片缩略图是否打开全屏预览 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(fileList: Array)` | `v-model` 值更新时触发 |
| change | `(fileList: Array, file: Object \| undefined)` | 文件被加入 / 移除 / 清空时触发，`file` 为相关文件对象 |
| progress | `(file: Object, percent: number)` | 上传进度更新时触发 |
| success | `(file: Object, response: any)` | 上传成功时触发，`response` 为解析后的响应（JSON 自动解析，否则为原始文本） |
| error | `(file: Object, error: Error)` | 上传失败或文件超出 `maxSize` 时触发 |
| remove | `(file: Object)` | 文件被移除时触发 |
| exceed | `(files: File[])` | 选择文件后总数超过 `limit` 时触发，本批文件不会加入列表 |
| preview | `(file: Object)` | 打开图片预览时触发 |
| clear | `()` | 调用 `clear()` 清空列表时触发 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | — | 自定义触发区域内容，未传入时显示默认文案 |
| tip | — | 提示说明，显示在触发区域下方 |
| file | `{ file, index }` | 自定义文件列表项渲染，替换默认内容 |

### 方法

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| openPicker | — | — | 打开文件选择框 |
| submit | — | — | 上传列表中状态为 `ready` / `error` 的文件（`autoUpload` 为 `false` 时使用，或用于失败重试） |
| abort | `(file: Object)` | — | 中断指定文件正在进行的上传 |
| remove | `(file: Object)` | — | 移除指定文件 |
| clear | — | — | 清空文件列表并中断进行中的上传 |

文件对象字段：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| uid | `String` | 唯一标识 |
| name | `String` | 文件名 |
| size | `Number` | 文件大小（字节） |
| type | `String` | 文件 MIME 类型 |
| status | `String` | 状态：`ready` / `uploading` / `success` / `error` |
| percentage | `Number` | 上传进度（0-100） |
| url | `String` | 图片文件在本地生成的预览地址（非图片为空串） |
| raw | `File` | 原生文件对象 |
| response | `any` | 上传成功后的响应 |
| error | `String` | 失败原因 |

customRequest 签名：`({ file, onProgress, onSuccess, onError }) => abortFn`。`file` 为原生 `File`；`onProgress(percent)` 更新进度；`onSuccess(response)` 标记成功；`onError(error)` 标记失败；返回值若为函数，则在移除文件或组件卸载时调用以取消上传。

## DatePicker 日期选择器

日期选择器，支持日期、日期时间、月份、年份四种类型；面板传送至 `body` 渲染，自动跟随定位。

```vue
<script setup>
import { ref } from 'vue'

const date = ref('')
const datetime = ref('')
// 自定义快捷选项：value 可为 Date、时间戳、符合 format 的字符串，或返回它们的函数
const shortcuts = [
  { label: '今天', value: () => new Date() },
  { label: '一周前', value: () => { const d = new Date(); d.setDate(d.getDate() - 7); return d } },
  { label: '固定日期', value: '2026-01-01' },
]
</script>

<template>
  <nd-date-picker v-model="date" type="date" clearable />
  <nd-date-picker v-model="datetime" type="datetime" placeholder="选择日期时间" />
  <nd-date-picker v-model="date" type="month" />
  <nd-date-picker v-model="date" type="year" />
  <nd-date-picker v-model="date" :disabled-date="(d) => d.getDay() === 0" />
  <nd-date-picker v-model="date" :shortcuts="shortcuts" />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `String` | `''` | 日期字符串，格式由 `format` 决定，配合 `v-model` 使用 |
| type | `String` | `'date'` | 选择类型，可选 `date` / `datetime` / `month` / `year` |
| format | `String` | `''` | 值格式；留空时按 `type` 自动取 `YYYY-MM-DD` / `YYYY-MM-DD HH:mm:ss` / `YYYY-MM` / `YYYY` |
| placeholder | `String` | `'请选择日期'` | 未选择时的占位提示 |
| disabled | `Boolean` | `false` | 是否禁用 |
| clearable | `Boolean` | `false` | 是否显示清空按钮（仅在有值且非禁用时显示） |
| disabledDate | `Function` | `null` | 判断日期是否禁用，参数为 `Date`，返回 `true` 表示不可选（对日期面板生效） |
| shortcuts | `Array` | `null` | 快捷选项列表，每项 `{ label, value }`；`value` 可为 `Date`、时间戳、符合 `format` 的字符串或返回它们的函数；不传时使用内置默认项，传 `[]` 隐藏 |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md` / `lg` |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | `v-model` 值更新时触发 |
| change | `(value: string)` | 选择日期 / 时间或清空导致值变化时触发 |
| clear | `()` | 点击清空按钮时触发，同时发出值为 `''` 的 `update:modelValue` / `change` |
| visible-change | `(visible: boolean)` | 面板展开 / 收起时触发 |

其他说明：

- 组件设置了 `inheritAttrs: false`，attrs 透传到根元素。
- 面板默认展示日视图；点击头部「年份」切换到年视图（十年一组），点击「月份」切换到月视图；`year` / `month` 类型分别以年 / 月视图打开。
- `date` 类型点击某天即选定并关闭；`datetime` 类型点击某天后再通过时 / 分 / 秒下拉框设置时间，点击「此刻」取当前时间，点击「确定」提交并关闭。
- 头部「‹ ›」切换月份，「« »」切换年份（年视图下切换十年）。
- 今天以小圆点标记，非当月日期淡化显示；点击面板外部或按 `ESC` 关闭。
- 面板左侧默认展示快捷选项（`date`：今天 / 昨天 / 7 天前；`datetime`：此刻 / 1 小时前 / 今天 0 点 / 昨天 0 点；`month`：本月 / 上月；`year`：今年 / 去年）；传入 `shortcuts` 可自定义，传 `[]` 隐藏；点击后直接写入值并关闭面板，项支持 `disabled: true` 禁用，且若命中 `disabledDate` 则忽略。
- 嵌套在 `nd-form-item` 内时，选择后触发 `onFieldChange` / `onFieldBlur`，校验出错时显示错误边框。

## Cascader 级联选择

级联选择器，按列逐级展开选项，支持搜索、单选任意一级、悬停展开；面板传送至 `body` 渲染。

```vue
<script setup>
import { ref } from 'vue'

const value = ref([])
const options = [
  {
    value: 'neon',
    label: '夜之城',
    children: [
      { value: 'neon-core', label: '霓虹核心', children: [{ value: 'tower', label: '中枢塔' }] },
      { value: 'neon-edge', label: '边缘网关' },
    ],
  },
  { value: 'tokyo', label: '新东京', children: [{ value: 'tokyo-1', label: '一区' }] },
]
</script>

<template>
  <nd-cascader v-model="value" :options="options" clearable />
  <nd-cascader v-model="value" :options="options" expand-trigger="hover" change-on-select />
  <nd-cascader v-model="value" :options="options" filterable />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `Array` | `[]` | 选中路径各级的值数组，配合 `v-model` 使用 |
| options | `Array` | `[]` | 选项数组，字段见下方「options 字段」 |
| props | `Object` | `{ value: 'value', label: 'label', children: 'children', disabled: 'disabled' }` | 字段映射 |
| placeholder | `String` | `'请选择'` | 未选中时的占位提示 |
| disabled | `Boolean` | `false` | 是否禁用；禁用时若面板已展开会自动收起 |
| clearable | `Boolean` | `false` | 是否显示清空按钮（仅在有选中值且非禁用时显示） |
| filterable | `Boolean` | `false` | 是否可搜索：面板顶部显示输入框，按完整路径的 `label` 做不区分大小写的包含匹配，结果最多显示 50 条（仅匹配末级选项） |
| expandTrigger | `String` | `'click'` | 次级菜单展开方式，可选 `click` / `hover` |
| showAllLevels | `Boolean` | `true` | 输入框是否显示完整路径；为 `false` 时仅显示最后一级 |
| separator | `String` | `' / '` | 路径分隔符 |
| changeOnSelect | `Boolean` | `false` | 选中任意一级选项即触发值更新（无需选到末级） |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md` / `lg` |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: Array)` | `v-model` 值更新时触发 |
| change | `(value: Array, nodes: Array)` | 选中末级选项、`changeOnSelect` 下选中任意一级或清空时触发，`nodes` 为路径上各级选项对象 |
| clear | `()` | 点击清空按钮时触发；清空后值为 `[]` |
| visible-change | `(visible: boolean)` | 面板展开 / 收起时触发 |

### options 字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| value | `String \| Number` | 选项值 |
| label | `String` | 选项显示文本，也作为 `filterable` 的匹配依据 |
| children | `Array` | 子级选项，为空数组或不存在时视为末级选项 |
| disabled | `Boolean` | 是否禁用该选项（禁用项不可选、不可展开） |

其他说明：

- 组件设置了 `inheritAttrs: false`，attrs 透传到根元素。
- 点击面板外部或按 `ESC` 关闭；选择末级选项后自动关闭。
- 嵌套在 `nd-form-item` 内时自动联动校验，校验出错时显示错误边框。

## Tree 树形控件

树形控件，支持展开 / 折叠、手风琴模式、复选框级联勾选、自定义节点内容。

```vue
<script setup>
import { ref } from 'vue'

const checked = ref([])
const data = [
  {
    key: 'nodes',
    label: '节点管理',
    children: [
      { key: 'nodes-list', label: '节点列表' },
      { key: 'nodes-map', label: '拓扑视图', disabled: true },
    ],
  },
  { key: 'settings', label: '系统设置' },
]
</script>

<template>
  <nd-tree
    v-model="checked"
    :data="data"
    show-checkbox
    default-expand-all
    @node-click="(d) => console.log(d)"
  />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| data | `Array` | `[]` | 树数据，节点字段由 `props` 映射 |
| modelValue | `Array` | `[]` | 勾选的节点 key 数组（`show-checkbox` 时配合 `v-model` 使用） |
| props | `Object` | `{ key: 'key', label: 'label', children: 'children', disabled: 'disabled' }` | 字段映射 |
| showCheckbox | `Boolean` | `false` | 是否显示复选框 |
| defaultExpandedKeys | `Array` | `[]` | 初始展开的节点 key |
| defaultExpandAll | `Boolean` | `false` | 初始展开全部父节点；数据变化时重新展开全部 |
| expandOnClickNode | `Boolean` | `true` | 点击节点内容时是否展开 / 折叠 |
| accordion | `Boolean` | `false` | 手风琴模式：同级节点同一时间只展开一个 |
| disabled | `Boolean` | `false` | 是否禁用整棵树（父节点禁用时其子节点一并禁用） |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(keys: Array)` | `v-model` 值更新时触发 |
| change | `(keys: Array)` | 勾选状态变化时触发，`keys` 为全部勾选的节点 key（含子节点全部勾选的父节点） |
| check | `(node: Object)` | 点击复选框时触发，参数为该节点原始数据 |
| node-click | `(node: Object)` | 点击节点时触发，参数为节点原始数据 |
| node-expand | `(node: Object)` | 节点展开时触发 |
| node-collapse | `(node: Object)` | 节点折叠时触发 |

### Slots

| 插槽 | 作用域参数 | 说明 |
| --- | --- | --- |
| default | `{ node, data }` | 自定义节点内容；`node` 为内部节点对象（含 `key` / `label` / `level` 等），`data` 为节点原始数据 |

### 方法

| 方法 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| expandAll | — | — | 展开全部父节点 |
| collapseAll | — | — | 折叠全部节点 |
| getCheckedNodes | — | `Array` | 返回全部勾选节点的原始数据 |

其他说明：

- 勾选父节点会级联勾选全部子孙节点，勾选子节点后父节点按子节点状态显示为勾选或半选。
- 被点击过的节点以高亮样式标记为当前节点。

## ColorPicker 颜色选择器

颜色选择器，提供饱和度 / 明度面板、色相条、透明度条、十六进制输入与预设颜色。

```vue
<script setup>
import { ref } from 'vue'

const color = ref('#00f0ff')
</script>

<template>
  <nd-color-picker v-model="color" />
  <nd-color-picker v-model="color" show-alpha :predefine="['#00f0ff', '#ff2bd6', 'rgba(0, 240, 255, 0.5)']" />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `String` | `''` | 颜色字符串，配合 `v-model` 使用；支持 `#rgb` / `#rrggbb` / `#rrggbbaa` / `rgb()` / `rgba()` |
| disabled | `Boolean` | `false` | 是否禁用；禁用时若面板已展开会自动收起 |
| showAlpha | `Boolean` | `false` | 是否显示并支持透明度通道 |
| predefine | `Array` | `[]` | 预设颜色数组 |
| placeholder | `String` | `'请选择颜色'` | 未选择时的占位提示 |
| size | `String` | `'md'` | 尺寸，可选 `sm` / `md` / `lg` |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: string)` | 点击「确定」或清空时触发 |
| change | `(value: string)` | 与 `update:modelValue` 同步触发 |
| clear | `()` | 点击「清空」时触发，同时发出值为 `''` 的 `update:modelValue` / `change` |
| visible-change | `(visible: boolean)` | 面板展开 / 收起时触发 |

其他说明：

- 组件设置了 `inheritAttrs: false`，attrs 透传到根元素。
- 面板内的调整仅在点击「确定」后才更新 `v-model`；点击面板外部或按 `ESC` 关闭而不保存。
- 输出格式：透明度为 100% 或未开启 `showAlpha` 时输出 `#rrggbb`，否则输出 `rgba(r, g, b, a)`。
- 点击预设色仅更新面板内的当前颜色，仍需点击「确定」生效。
- 嵌套在 `nd-form-item` 内时自动联动校验，校验出错时显示错误边框。

## Rate 评分

评分组件，支持半星、只读、键盘操作与自定义文案。

```vue
<script setup>
import { ref } from 'vue'

const value = ref(3.5)
</script>

<template>
  <nd-rate v-model="value" allow-half show-text />
  <nd-rate v-model="value" :max="10" clearable :texts="['很差', '一般', '不错', '很好', '极好']" />
  <nd-rate :model-value="4" readonly />
</template>
```

### Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | `Number` | `0` | 评分值，配合 `v-model` 使用；`allowHalf` 时可为 `.5` 的倍数 |
| max | `Number` | `5` | 最大分值（图标数量） |
| disabled | `Boolean` | `false` | 是否禁用 |
| readonly | `Boolean` | `false` | 是否只读（显示但不可修改） |
| allowHalf | `Boolean` | `false` | 是否允许半选：点击图标左半侧为半分 |
| clearable | `Boolean` | `false` | 再次点击当前分值时重置为 0 |
| showText | `Boolean` | `false` | 是否显示当前分值文案 |
| texts | `Array` | `[]` | 各分值对应文案，索引为「分值 - 1」；未定义时显示 `当前值 / 最大值` |
| character | `String` | `'★'` | 评分图标 |

### Events

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| update:modelValue | `(value: number)` | `v-model` 值更新时触发 |
| change | `(value: number)` | 点击或键盘操作导致分值变化时触发 |

其他说明：

- 聚焦后可用 `ArrowRight` / `ArrowUp` 增加一分，`ArrowLeft` / `ArrowDown` 减少一分（`allowHalf` 时步长为 0.5）。
- 嵌套在 `nd-form-item` 内时自动联动校验，校验出错时已选图标显示为红色。

