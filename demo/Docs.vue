<script setup>
import { computed, reactive, ref } from 'vue'
import { marked } from 'marked'
import { message } from '../src/index.js'
import baseMd from '../docs/api-base.md?raw'
import displayMd from '../docs/api-display.md?raw'
import feedbackMd from '../docs/api-feedback.md?raw'
import navigationMd from '../docs/api-navigation.md?raw'
import { iconNames } from '../src/components/icon/icons.js'

/* ---------- Markdown 解析 ---------- */
const renderer = {
  link(token) {
    if (token.href && token.href.startsWith('#')) {
      return `<span class="docs-xref">${token.text}</span>`
    }
    return `<a href="${token.href}" target="_blank" rel="noopener">${token.text}</a>`
  },
}

marked.use({ gfm: true, renderer })

const categories = [
  { key: 'base', label: '基础录入', md: baseMd },
  { key: 'display', label: '展示', md: displayMd },
  { key: 'feedback', label: '反馈与浮层', md: feedbackMd },
  { key: 'navigation', label: '导航', md: navigationMd },
]

function parseDoc(cat) {
  const cleaned = cat.md.replace(/^#\s+.*\n+/, '')
  return cleaned
    .split(/^##\s+/m)
    .slice(1)
    .map((part) => {
      const nl = part.indexOf('\n')
      const title = part.slice(0, nl).trim()
      const content = part.slice(nl + 1).trim()
      const enMatch = title.match(/^([A-Za-z][A-Za-z0-9]*)/)
      const key = enMatch ? enMatch[1].toLowerCase() : 'overlay-common'
      const fence = content.match(/```(\w*)\n([\s\S]*?)```/)
      const example = fence ? fence[2].trim() : ''
      const rest = fence ? content.replace(fence[0], '').trim() : content
      const idx = rest.indexOf('### ')
      const descMd = idx >= 0 ? rest.slice(0, idx).trim() : rest
      const apiMd = idx >= 0 ? rest.slice(idx).trim() : ''
      return {
        key,
        title,
        categoryKey: cat.key,
        categoryLabel: cat.label,
        hasDemo: key !== 'overlay-common',
        example,
        descHtml: descMd ? marked.parse(descMd) : '',
        apiHtml: apiMd ? marked.parse(apiMd) : '',
      }
    })
}

const groups = categories.map((cat) => ({
  key: cat.key,
  label: cat.label,
  items: parseDoc(cat),
}))

const allComponents = groups.flatMap((g) => g.items)
const activeKey = ref(allComponents[0].key)
const active = computed(
  () => allComponents.find((c) => c.key === activeKey.value) || allComponents[0],
)

/* 侧栏搜索 */
const keyword = ref('')
const filteredGroups = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return groups
  return groups
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => item.title.toLowerCase().includes(q)),
    }))
    .filter((g) => g.items.length)
})

/* ---------- 各组件演示状态 ---------- */
const demo = reactive({
  inputVal: 'root@neon.deck',
  pwd: '',
  textarea: '',
  num: 3,
  sel: 'node-02',
  multi: ['scan', 'trace'],
  checkSingle: true,
  checkGroup: ['scan'],
  radioSingle: 'a',
  radioGroup: 'auto',
  sw: true,
  slider: 64,
  tagList: [
    { text: 'CYBER', type: 'cyan' },
    { text: 'NEON', type: 'magenta' },
    { text: 'VUE3', type: 'lime' },
    { text: 'TERMINAL', type: 'amber' },
  ],
  pct: 42,
  collapse: ['a'],
  tab: 'overview',
  tabCard: 'spec',
  skeletonLoading: true,
  modalOpen: false,
  drawerOpen: false,
  fullscreenLoading: false,
  page: 2,
  stepActive: 1,
  menuActive: 'deck',
  date: '2026-12-25',
  datetime: '',
  cascader: ['neon', 'neon-core'],
  treeChecked: ['nodes-list'],
  color: '#00f0ff',
  rate: 3.5,
  slide: 0,
  uploadFiles: [],
  uploadPics: [],
})

const dateShortcuts = [
  { label: '今天', value: () => new Date() },
  { label: '一周前', value: () => { const d = new Date(); d.setDate(d.getDate() - 7); return d } },
  { label: '本月 1 日', value: () => { const d = new Date(); d.setDate(1); return d } },
  { label: '固定日期', value: '2026-01-01' },
]

const cascaderOptions = [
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

const treeData = [
  {
    key: 'nodes',
    label: '节点管理',
    children: [
      { key: 'nodes-list', label: '节点列表' },
      { key: 'nodes-map', label: '拓扑视图' },
    ],
  },
  { key: 'settings', label: '系统设置', children: [{ key: 'settings-net', label: '网络配置' }] },
]

/* 模拟上传：仅用于演示进度，不请求任何服务器 */
function mockUpload({ onProgress, onSuccess }) {
  let percent = 0
  const timer = setInterval(() => {
    percent = Math.min(percent + 20, 100)
    onProgress(percent)
    if (percent >= 100) {
      clearInterval(timer)
      onSuccess({ url: '' })
    }
  }, 260)
  return () => clearInterval(timer)
}

const slide = (c1, c2) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/></svg>`,
  )}`
const slides = [slide('#0a1020', '#00f0ff'), slide('#0a1020', '#ff2bd6'), slide('#0a1020', '#8b5cff')]

const selectOptions = [
  { label: 'NODE-01 / 核心节点', value: 'node-01' },
  { label: 'NODE-02 / 数据中继', value: 'node-02' },
  { label: 'NODE-03 / 边缘网关', value: 'node-03' },
  { label: 'NODE-04 / 冷备节点', value: 'node-04', disabled: true },
]
const multiOptions = [
  { label: '端口扫描', value: 'scan' },
  { label: '链路追踪', value: 'trace' },
  { label: '流量镜像', value: 'mirror' },
  { label: '深度包检测', value: 'dpi' },
]

/* 表单 */
const formRef = ref(null)
const form = reactive({ username: '', email: '', password: '' })
const rules = {
  username: [
    { required: true, message: '请输入操作员代号', trigger: 'blur' },
    { min: 3, max: 12, message: '代号长度需为 3-12 位' },
  ],
  email: [
    { required: true, message: '请输入通讯邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确' },
  ],
  password: [
    { required: true, message: '请输入访问密钥', trigger: 'blur' },
    { min: 6, message: '密钥至少 6 位', trigger: 'change' },
  ],
}
async function submitForm() {
  const ok = await formRef.value.validate()
  if (ok) message.success('校验通过 // 数据已写入终端')
  else message.error('校验失败 // 请检查高亮字段')
}
function resetForm() {
  formRef.value.resetFields()
  message.info('表单已重置')
}
const fiForm = reactive({ name: '' })

/* 展示类 */
function resetTags() {
  demo.tagList = [
    { text: 'CYBER', type: 'cyan' },
    { text: 'NEON', type: 'magenta' },
    { text: 'VUE3', type: 'lime' },
    { text: 'TERMINAL', type: 'amber' },
  ]
}

const tableColumns = [
  { key: 'id', title: 'ID', width: 84 },
  { key: 'name', title: '节点名称', minWidth: 130 },
  { key: 'status', title: '状态', width: 110 },
]
const tableRows = [
  { id: 'ND-01', name: '霓虹核心', status: 'ONLINE' },
  { id: 'ND-02', name: '数据中继', status: 'ONLINE' },
  { id: 'ND-03', name: '边缘网关', status: 'SYNC' },
]

const timelineItems = [
  { time: '09:41:02', title: '身份验证通过', content: '操作员 root@neon.deck 已通过密钥校验', type: 'success' },
  { time: '09:41:07', title: '加密通道建立', content: 'AES-256-GCM 链路握手完成' },
  { time: '09:42:19', title: '检测到异常流量', content: 'NODE-03 上行负载达到 88%', type: 'warning' },
]

/* 反馈与浮层 */
function onModalOk() {
  demo.modalOpen = false
  message.success('指令已确认执行')
}
function showFullscreen() {
  demo.fullscreenLoading = true
  setTimeout(() => {
    demo.fullscreenLoading = false
    message.success('链路已就绪')
  }, 1200)
}
const dropdownOptions = [
  { key: 'profile', label: '个人档案', icon: '▸' },
  { key: 'tokens', label: '令牌管理', icon: '◆' },
  { key: 'sync', label: '立即同步', icon: '↻', extra: '⌘S' },
  { divided: true, key: 'logout', label: '断开连接', danger: true },
]

/* 导航 */
const menuItems = [
  { key: 'deck', label: '主控台', icon: '◈' },
  {
    key: 'nodes',
    label: '节点管理',
    icon: '▤',
    children: [
      { key: 'nodes-list', label: '节点列表' },
      { key: 'nodes-map', label: '拓扑视图' },
    ],
  },
  {
    key: 'security',
    label: '安全中心',
    icon: '⛨',
    children: [
      { key: 'security-key', label: '密钥托管' },
      { key: 'security-log', label: '审计日志', badge: 'NEW' },
    ],
  },
  { key: 'settings', label: '系统设置', icon: '⚙', disabled: true },
]
const stepsItems = [
  { title: '身份验证', description: '校验操作员密钥' },
  { title: '链路握手', description: '建立加密通道' },
  { title: '数据同步', description: '增量写入节点' },
  { title: '任务完成', description: '释放会话资源' },
]
</script>

<template>
  <div class="docs-layout">
    <!-- 左侧组件菜单 -->
    <aside class="docs-side">
      <div class="docs-side__head">
        <span class="docs-side__title">组件导航</span>
        <span class="docs-side__count">{{ allComponents.length }}</span>
      </div>
      <input
        v-model="keyword"
        class="docs-side__search"
        type="text"
        placeholder="搜索组件..."
      />
      <nav class="docs-side__nav">
        <div v-for="g in filteredGroups" :key="g.key" class="docs-side__group">
          <div class="docs-side__group-label">{{ g.label }}</div>
          <button
            v-for="item in g.items"
            :key="item.key"
            type="button"
            class="docs-side__item"
            :class="{ 'is-active': item.key === activeKey }"
            @click="activeKey = item.key"
          >
            {{ item.title }}
          </button>
        </div>
        <div v-if="!filteredGroups.length" class="docs-side__empty">
          // 未找到匹配组件
        </div>
      </nav>
    </aside>

    <!-- 右侧组件详情 -->
    <main class="docs-main">
      <div class="docs-main__head">
        <div class="docs-main__eyebrow">
          // {{ active.categoryLabel }} / {{ active.key.toUpperCase() }}
        </div>
        <h2 class="docs-main__title">{{ active.title }}</h2>
        <div v-if="active.descHtml" class="docs-desc" v-html="active.descHtml"></div>
      </div>

      <!-- 交互预览 -->
      <div v-if="active.hasDemo" class="docs-block">
        <div class="docs-block__label">示例预览</div>
        <div class="demo-stage">
          <!-- Button -->
          <template v-if="active.key === 'button'">
            <div class="demo-row">
              <nd-button>Default</nd-button>
              <nd-button type="primary">Primary</nd-button>
              <nd-button type="secondary" plain>Secondary</nd-button>
              <nd-button type="success">Success</nd-button>
              <nd-button type="danger" loading>Loading</nd-button>
              <nd-button type="ghost" size="sm" shape="round">Small Round</nd-button>
            </div>
          </template>

          <!-- Input -->
          <template v-else-if="active.key === 'input'">
            <div class="demo-col">
              <nd-input v-model="demo.inputVal" placeholder="请输入操作员代号" clearable />
              <nd-input v-model="demo.pwd" type="password" placeholder="访问密钥" />
              <nd-input v-model="demo.textarea" type="textarea" :rows="2" placeholder="写入日志备注..." />
            </div>
          </template>

          <!-- InputNumber -->
          <template v-else-if="active.key === 'inputnumber'">
            <div class="demo-row">
              <nd-input-number v-model="demo.num" :min="0" :max="10" />
              <span class="text-dim">当前值：{{ demo.num }}</span>
            </div>
          </template>

          <!-- Select -->
          <template v-else-if="active.key === 'select'">
            <div class="demo-col">
              <nd-select v-model="demo.sel" :options="selectOptions" clearable />
              <nd-select v-model="demo.multi" :options="multiOptions" multiple filterable />
            </div>
          </template>

          <!-- Checkbox -->
          <template v-else-if="active.key === 'checkbox'">
            <div class="demo-row">
              <nd-checkbox v-model="demo.checkSingle">接收系统通知</nd-checkbox>
              <nd-checkbox :model-value="true" disabled>已锁定选项</nd-checkbox>
              <nd-checkbox :model-value="false" indeterminate>半选状态</nd-checkbox>
            </div>
          </template>

          <!-- CheckboxGroup -->
          <template v-else-if="active.key === 'checkboxgroup'">
            <nd-checkbox-group v-model="demo.checkGroup">
              <nd-checkbox value="scan">端口扫描</nd-checkbox>
              <nd-checkbox value="trace">链路追踪</nd-checkbox>
              <nd-checkbox value="mirror">流量镜像</nd-checkbox>
            </nd-checkbox-group>
          </template>

          <!-- Radio -->
          <template v-else-if="active.key === 'radio'">
            <div class="demo-row">
              <nd-radio v-model="demo.radioSingle" value="a">选项 A</nd-radio>
              <nd-radio v-model="demo.radioSingle" value="b">选项 B</nd-radio>
              <nd-radio v-model="demo.radioSingle" value="c" disabled>禁用项</nd-radio>
            </div>
          </template>

          <!-- RadioGroup -->
          <template v-else-if="active.key === 'radiogroup'">
            <nd-radio-group v-model="demo.radioGroup">
              <nd-radio value="auto">自动路由</nd-radio>
              <nd-radio value="direct">直连</nd-radio>
              <nd-radio value="relay">中继</nd-radio>
              <nd-radio value="manual">手动</nd-radio>
            </nd-radio-group>
          </template>

          <!-- Switch -->
          <template v-else-if="active.key === 'switch'">
            <div class="demo-row">
              <nd-switch v-model="demo.sw" active-text="ENABLED" inactive-text="OFF" />
              <nd-switch :model-value="true" disabled />
            </div>
          </template>

          <!-- Slider -->
          <template v-else-if="active.key === 'slider'">
            <div style="max-width: 380px">
              <nd-slider v-model="demo.slider" show-stops />
            </div>
          </template>

          <!-- Upload -->
          <template v-else-if="active.key === 'upload'">
            <div class="demo-col" style="width: 100%; max-width: 460px">
              <nd-upload v-model="demo.uploadFiles" drag multiple :max-size="2" :limit="5" :custom-request="mockUpload">
                <template #tip>单个文件不超过 2MB，最多 5 个（演示为模拟上传，不请求服务器）</template>
              </nd-upload>
              <nd-upload v-model="demo.uploadPics" accept="image/*" list-type="picture" multiple :limit="3" :custom-request="mockUpload" />
            </div>
          </template>

          <!-- DatePicker -->
          <template v-else-if="active.key === 'datepicker'">
            <div class="demo-row" style="width: 100%; max-width: 560px">
              <nd-date-picker v-model="demo.date" clearable />
              <nd-date-picker v-model="demo.datetime" type="datetime" placeholder="选择日期时间" />
              <nd-date-picker v-model="demo.date" :shortcuts="dateShortcuts" placeholder="自定义快捷选项" />
            </div>
          </template>

          <!-- Cascader -->
          <template v-else-if="active.key === 'cascader'">
            <div class="demo-row" style="width: 100%; max-width: 560px">
              <nd-cascader v-model="demo.cascader" :options="cascaderOptions" clearable />
              <nd-cascader v-model="demo.cascader" :options="cascaderOptions" filterable />
            </div>
          </template>

          <!-- Tree -->
          <template v-else-if="active.key === 'tree'">
            <div style="width: 100%; max-width: 420px">
              <nd-tree v-model="demo.treeChecked" :data="treeData" show-checkbox default-expand-all />
            </div>
          </template>

          <!-- ColorPicker -->
          <template v-else-if="active.key === 'colorpicker'">
            <div class="demo-row" style="width: 100%; max-width: 560px">
              <nd-color-picker v-model="demo.color" />
              <nd-color-picker v-model="demo.color" show-alpha :predefine="['#00f0ff', '#ff2bd6', '#b6ff3c', '#ffb020']" />
            </div>
          </template>

          <!-- Rate -->
          <template v-else-if="active.key === 'rate'">
            <div class="demo-col">
              <nd-rate v-model="demo.rate" allow-half show-text />
              <nd-rate v-model="demo.rate" :max="10" clearable />
              <nd-rate :model-value="4" readonly />
            </div>
          </template>

          <!-- Form -->
          <template v-else-if="active.key === 'form'">
            <nd-form ref="formRef" :model="form" :rules="rules" label-width="92px">
              <nd-form-item label="操作员代号" prop="username">
                <nd-input v-model="form.username" clearable />
              </nd-form-item>
              <nd-form-item label="通讯邮箱" prop="email">
                <nd-input v-model="form.email" />
              </nd-form-item>
              <nd-form-item label="访问密钥" prop="password">
                <nd-input v-model="form.password" type="password" />
              </nd-form-item>
              <nd-form-item>
                <div class="demo-row">
                  <nd-button type="primary" size="sm" @click="submitForm">校验并提交</nd-button>
                  <nd-button size="sm" @click="resetForm">重置</nd-button>
                </div>
              </nd-form-item>
            </nd-form>
          </template>

          <!-- FormItem -->
          <template v-else-if="active.key === 'formitem'">
            <nd-form :model="fiForm" label-width="92px">
              <nd-form-item
                label="节点名称"
                prop="name"
                required
                :rules="[{ min: 3, message: '节点名称至少 3 个字符', trigger: 'blur' }]"
              >
                <nd-input v-model="fiForm.name" placeholder="输入至少 3 个字符" />
              </nd-form-item>
            </nd-form>
          </template>

          <!-- Tag -->
          <template v-else-if="active.key === 'tag'">
            <div class="demo-row">
              <nd-tag
                v-for="(t, i) in demo.tagList"
                :key="t.text"
                :type="t.type"
                closable
                @close="demo.tagList.splice(i, 1)"
              >
                {{ t.text }}
              </nd-tag>
              <nd-button v-if="!demo.tagList.length" size="sm" type="ghost" @click="resetTags">
                恢复标签
              </nd-button>
            </div>
            <div class="demo-row">
              <nd-tag type="cyan" effect="solid">SOLID</nd-tag>
              <nd-tag type="magenta" effect="outline">OUTLINE</nd-tag>
              <nd-tag type="lime" size="sm">SMALL</nd-tag>
            </div>
          </template>

          <!-- Badge -->
          <template v-else-if="active.key === 'badge'">
            <div class="demo-row">
              <nd-badge :value="5">
                <nd-button>收件箱</nd-button>
              </nd-badge>
              <nd-badge :value="120">
                <nd-button>告警</nd-button>
              </nd-badge>
              <nd-badge dot type="lime">
                <nd-button>在线</nd-button>
              </nd-badge>
            </div>
          </template>

          <!-- Avatar -->
          <template v-else-if="active.key === 'avatar'">
            <div class="demo-row">
              <nd-avatar text="ND" />
              <nd-avatar text="赛博" :size="48" />
              <nd-avatar text="L" :size="48" shape="square" />
            </div>
          </template>

          <!-- Card -->
          <template v-else-if="active.key === 'card'">
            <nd-card
              title="系统面板"
              subtitle="SYS://DECK/CORE — 实时状态"
              hoverable
              style="max-width: 420px"
            >
              <div class="text-dim">
                当前在线节点 12 个，链路延迟 12ms，系统负载 67%。
              </div>
            </nd-card>
          </template>

          <!-- Table -->
          <template v-else-if="active.key === 'table'">
            <nd-table :columns="tableColumns" :data="tableRows" stripe bordered />
          </template>

          <!-- Progress -->
          <template v-else-if="active.key === 'progress'">
            <div class="demo-row" style="gap: 24px">
              <nd-progress :percentage="demo.pct" style="width: 220px" />
              <nd-progress :percentage="demo.pct" type="circle" :size="88" />
              <nd-button
                size="sm"
                type="ghost"
                @click="demo.pct = demo.pct >= 100 ? 0 : demo.pct + 20"
              >
                +20%
              </nd-button>
            </div>
          </template>

          <!-- Timeline -->
          <template v-else-if="active.key === 'timeline'">
            <nd-timeline :items="timelineItems" />
          </template>

          <!-- Collapse -->
          <template v-else-if="active.key === 'collapse'">
            <nd-collapse v-model="demo.collapse">
              <nd-collapse-item name="a" title="系统架构">
                采用 Vue 3 组合式 API 构建，所有组件以原生 CSS 变量驱动主题。
              </nd-collapse-item>
              <nd-collapse-item name="b" title="主题定制">
                覆盖 :root 下的 --nd-cyan 等令牌即可完成换肤。
              </nd-collapse-item>
              <nd-collapse-item name="c" title="受保护的配置" disabled>
                该面板已锁定。
              </nd-collapse-item>
            </nd-collapse>
          </template>

          <!-- CollapseItem -->
          <template v-else-if="active.key === 'collapseitem'">
            <nd-collapse v-model="demo.collapse">
              <nd-collapse-item name="a" title="面板一">
                面板内容区域，可嵌套任意组件。
              </nd-collapse-item>
              <nd-collapse-item name="b" title="面板二">
                通过 name 与父级 Collapse 的 v-model 对应。
              </nd-collapse-item>
            </nd-collapse>
          </template>

          <!-- Tabs -->
          <template v-else-if="active.key === 'tabs'">
            <nd-tabs v-model="demo.tab">
              <nd-tab-pane name="overview" label="概览">
                终端概览面板：展示核心指标与实时遥测数据。
              </nd-tab-pane>
              <nd-tab-pane name="detail" label="详情">
                详情面板：包含完整字段说明与调试信息。
              </nd-tab-pane>
              <nd-tab-pane name="locked" label="禁用" disabled>
                不可访问。
              </nd-tab-pane>
            </nd-tabs>
          </template>

          <!-- TabPane -->
          <template v-else-if="active.key === 'tabpane'">
            <nd-tabs v-model="demo.tabCard" type="card">
              <nd-tab-pane name="spec" label="规格">
                CARD 风格标签页面板内容。
              </nd-tab-pane>
              <nd-tab-pane name="api" label="接口">
                第二个标签页面板内容。
              </nd-tab-pane>
            </nd-tabs>
          </template>

          <!-- Empty -->
          <template v-else-if="active.key === 'empty'">
            <nd-empty description="暂无告警记录" />
          </template>

          <!-- Skeleton -->
          <template v-else-if="active.key === 'skeleton'">
            <div class="demo-col">
              <div>
                <nd-button
                  size="sm"
                  type="ghost"
                  @click="demo.skeletonLoading = !demo.skeletonLoading"
                >
                  {{ demo.skeletonLoading ? '载入数据' : '重置骨架' }}
                </nd-button>
              </div>
              <nd-skeleton :loading="demo.skeletonLoading" :rows="3">
                <div class="text-dim">
                  数据已就绪：NODE-02 响应延迟 12ms，丢包率 0.00%。
                </div>
              </nd-skeleton>
            </div>
          </template>

          <!-- Divider -->
          <template v-else-if="active.key === 'divider'">
            <div class="demo-col">
              <span class="text-dim">上方内容区域</span>
              <nd-divider content="SYNC" />
              <span class="text-dim">下方内容区域</span>
            </div>
          </template>

          <!-- Carousel -->
          <template v-else-if="['carousel', 'carouselitem'].includes(active.key)">
            <div style="width: 100%; max-width: 520px">
              <nd-carousel v-model="demo.slide" height="200px" indicator-position="outside">
                <nd-carousel-item v-for="(s, i) in slides" :key="i">
                  <img :src="s" alt="" style="width: 100%; height: 100%; object-fit: cover" />
                </nd-carousel-item>
              </nd-carousel>
            </div>
          </template>

          <!-- Image -->
          <template v-else-if="active.key === 'image'">
            <div class="demo-row">
              <nd-image v-for="(s, i) in slides" :key="i" :src="s" alt="slide" :width="120" :height="90" :preview-src-list="slides" />
              <nd-image src="/broken-image.png" alt="broken" :width="120" :height="90" />
            </div>
          </template>

          <!-- Icon -->
          <template v-else-if="active.key === 'icon'">
            <div class="demo-col" style="width: 100%">
              <div class="demo-row">
                <nd-icon name="terminal" :size="22" color="var(--nd-cyan)" />
                <nd-icon name="shield" :size="22" color="var(--nd-lime)" />
                <nd-icon name="zap" :size="22" color="var(--nd-amber)" />
                <nd-icon name="heart" :size="22" color="var(--nd-magenta)" />
                <nd-icon name="refresh" :size="22" spin color="var(--nd-cyan)" />
                <nd-button type="primary" size="sm">
                  <template #icon><nd-icon name="upload" :size="14" /></template>
                  上传
                </nd-button>
              </div>
              <div class="icon-wall">
                <div v-for="n in iconNames" :key="n" class="icon-wall__item">
                  <nd-icon :name="n" :size="20" />
                  <span>{{ n }}</span>
                </div>
              </div>
            </div>
          </template>

          <!-- Alert -->
          <template v-else-if="active.key === 'alert'">
            <div class="demo-col">
              <nd-alert type="info" title="系统提示" description="所有遥测通道运行正常，无异常事件。" />
              <nd-alert type="success" title="链路已建立" description="加密通道握手完成。" />
              <nd-alert type="warning" title="负载预警" description="NODE-03 上行负载达到 88%。" />
              <nd-alert
                type="error"
                title="连接中断"
                description="检测到异常流量，已自动熔断。"
                closable
                @close="message.warning('告警已关闭')"
              />
            </div>
          </template>

          <!-- Modal -->
          <template v-else-if="active.key === 'modal'">
            <div class="demo-row">
              <nd-button type="primary" @click="demo.modalOpen = true">打开 Modal</nd-button>
            </div>
            <nd-modal
              v-model="demo.modalOpen"
              title="确认执行指令"
              :width="440"
              show-footer
              @ok="onModalOk"
            >
              <p style="margin: 0">
                即将向 NODE-02 / 数据中继推送新的路由配置，确认继续吗？
              </p>
            </nd-modal>
          </template>

          <!-- Drawer -->
          <template v-else-if="active.key === 'drawer'">
            <div class="demo-row">
              <nd-button type="primary" @click="demo.drawerOpen = true">打开 Drawer</nd-button>
            </div>
            <nd-drawer
              v-model="demo.drawerOpen"
              title="节点详情"
              :size="360"
              show-footer
              @ok="demo.drawerOpen = false"
            >
              <div class="text-dim">
                NODE-02 / 数据中继<br />
                状态：ONLINE · 区域：华东-2 · 负载：67%
              </div>
            </nd-drawer>
          </template>

          <!-- Loading -->
          <template v-else-if="active.key === 'loading'">
            <div class="demo-row">
              <nd-loading :size="22" text="SYNCING" />
              <nd-button size="sm" type="ghost" @click="showFullscreen">全屏加载</nd-button>
            </div>
            <nd-loading :visible="demo.fullscreenLoading" fullscreen text="ESTABLISHING LINK..." />
          </template>

          <!-- Tooltip -->
          <template v-else-if="active.key === 'tooltip'">
            <div class="demo-row">
              <nd-tooltip content="顶部提示：支持自动翻转与边界收敛">
                <nd-button size="sm">Hover Top</nd-button>
              </nd-tooltip>
              <nd-tooltip content="右侧提示" placement="right">
                <nd-button size="sm">Hover Right</nd-button>
              </nd-tooltip>
            </div>
          </template>

          <!-- Popover -->
          <template v-else-if="active.key === 'popover'">
            <div class="demo-row">
              <nd-popover title="节点信息" content="NODE-02 · 数据中继 · 延迟 12ms">
                <nd-button size="sm">Click Popover</nd-button>
              </nd-popover>
              <nd-popover title="悬停触发" content="trigger 设为 hover" trigger="hover">
                <nd-button size="sm">Hover Popover</nd-button>
              </nd-popover>
            </div>
          </template>

          <!-- Dropdown -->
          <template v-else-if="active.key === 'dropdown'">
            <div class="demo-row">
              <nd-dropdown
                :options="dropdownOptions"
                @select="(key) => message.info(`已选择：${key}`)"
              >
                <nd-button size="sm" type="secondary">操作 ▾</nd-button>
              </nd-dropdown>
            </div>
          </template>

          <!-- Message -->
          <template v-else-if="active.key === 'message'">
            <div class="demo-row">
              <nd-button size="sm" type="ghost" @click="message.info('正在扫描可用节点...')">
                INFO
              </nd-button>
              <nd-button size="sm" type="ghost" @click="message.success('同步完成 // 12 项已更新')">
                SUCCESS
              </nd-button>
              <nd-button size="sm" type="ghost" @click="message.warning('链路延迟偏高，请留意')">
                WARNING
              </nd-button>
              <nd-button size="sm" type="ghost" @click="message.error('认证失败 // 密钥已过期')">
                ERROR
              </nd-button>
            </div>
          </template>

          <!-- Menu -->
          <template v-else-if="active.key === 'menu'">
            <div class="panel" style="max-width: 250px">
              <nd-menu
                v-model="demo.menuActive"
                :items="menuItems"
                :default-open-keys="['nodes']"
                @select="(key) => message.info(`当前模块：${key}`)"
              />
            </div>
          </template>

          <!-- Pagination -->
          <template v-else-if="active.key === 'pagination'">
            <nd-pagination v-model="demo.page" :total="120" :page-size="10" />
          </template>

          <!-- Steps -->
          <template v-else-if="active.key === 'steps'">
            <div class="demo-col">
              <nd-steps :active="demo.stepActive" :items="stepsItems" />
              <div class="demo-row">
                <nd-button
                  size="sm"
                  type="ghost"
                  :disabled="demo.stepActive === 0"
                  @click="demo.stepActive--"
                >
                  ← 上一步
                </nd-button>
                <nd-button
                  size="sm"
                  type="primary"
                  :disabled="demo.stepActive >= stepsItems.length - 1"
                  @click="demo.stepActive++"
                >
                  下一步 →
                </nd-button>
              </div>
            </div>
          </template>

          <!-- Breadcrumb -->
          <template v-else-if="active.key === 'breadcrumb'">
            <nd-breadcrumb
              :items="[
                { label: '控制台', href: '#' },
                { label: '节点管理', href: '#' },
                { label: 'NODE-02 数据中继' },
              ]"
            />
          </template>
        </div>
      </div>

      <!-- 示例代码 -->
      <div v-if="active.example" class="docs-block">
        <div class="docs-block__label">示例代码</div>
        <pre class="docs-code"><code>{{ active.example }}</code></pre>
      </div>

      <!-- API 表格 -->
      <div v-if="active.apiHtml" class="docs-block">
        <div class="docs-block__label">API · Props / Events / Slots / 方法</div>
        <div class="docs-api" v-html="active.apiHtml"></div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.docs-layout {
  display: grid;
  grid-template-columns: 232px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
  margin-bottom: 22px;
}

/* ---------- 左侧菜单 ---------- */
.docs-side {
  position: sticky;
  top: 14px;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 28px);
  padding: 12px 10px;
  background: linear-gradient(180deg, rgba(13, 21, 43, 0.85), rgba(5, 7, 13, 0.9));
  border: 1px solid var(--nd-line);
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));
}

.docs-side__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px 10px;
  border-bottom: 1px dashed var(--nd-line-soft);
}

.docs-side__title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: var(--nd-cyan);
}

.docs-side__count {
  padding: 0 6px;
  font-size: 10px;
  color: var(--nd-cyan);
  border: 1px solid rgba(0, 240, 255, 0.4);
}

.docs-side__search {
  width: 100%;
  box-sizing: border-box;
  margin: 10px 0 6px;
  padding: 7px 9px;
  font-family: var(--nd-font);
  font-size: 11px;
  color: var(--nd-text);
  background: rgba(2, 6, 14, 0.7);
  border: 1px solid var(--nd-line-soft);
  outline: none;
  transition: border-color 0.16s;
}

.docs-side__search::placeholder {
  color: var(--nd-text-3);
}

.docs-side__search:focus {
  border-color: var(--nd-cyan);
}

.docs-side__nav {
  flex: 1;
  overflow-y: auto;
  padding-right: 2px;
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 240, 255, 0.3) transparent;
}

.docs-side__group {
  margin-top: 10px;
}

.docs-side__group-label {
  padding: 4px 4px 6px;
  font-size: 9px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--nd-text-3);
}

.docs-side__item {
  display: block;
  width: 100%;
  padding: 7px 10px;
  margin-bottom: 3px;
  text-align: left;
  font-family: var(--nd-font);
  font-size: 12px;
  letter-spacing: 0.04em;
  color: var(--nd-text-2);
  cursor: pointer;
  background: transparent;
  border: 1px solid transparent;
  border-left: 2px solid transparent;
  transition: color 0.14s, background 0.14s, border-color 0.14s;
}

.docs-side__item:hover {
  color: var(--nd-text);
  background: rgba(0, 240, 255, 0.05);
}

.docs-side__item.is-active {
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.1);
  border-color: var(--nd-line-soft);
  border-left-color: var(--nd-cyan);
}

.docs-side__empty {
  padding: 14px 4px;
  font-size: 11px;
  color: var(--nd-text-3);
}

/* ---------- 右侧内容 ---------- */
.docs-main {
  min-width: 0;
  padding: 20px 22px 24px;
  background: linear-gradient(180deg, rgba(13, 21, 43, 0.72), rgba(5, 7, 13, 0.78));
  border: 1px solid var(--nd-line);
  clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));
}

.docs-main__eyebrow {
  font-size: 10px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--nd-cyan);
}

.docs-main__title {
  margin: 8px 0 0;
  font-size: 22px;
  letter-spacing: 0.08em;
  color: var(--nd-text);
}

.docs-desc {
  margin-top: 10px;
  font-size: 12px;
  line-height: 1.75;
  color: var(--nd-text-2);
}

.docs-desc :deep(p) {
  margin: 4px 0;
}

.docs-block {
  margin-top: 20px;
}

.docs-block__label {
  margin-bottom: 10px;
  font-size: 10px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--nd-text-3);
}

.demo-stage {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 96px;
  padding: 22px 18px;
  background:
    radial-gradient(420px 180px at 8% 0%, rgba(0, 240, 255, 0.08), transparent 70%),
    rgba(2, 6, 14, 0.55);
  border: 1px dashed var(--nd-line-soft);
}

.demo-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.demo-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 图标一览 */
.icon-wall {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
  padding-right: 4px;
}

.icon-wall__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 4px;
  font-size: 10px;
  color: var(--nd-text-2);
  border: 1px solid var(--nd-line-soft);
  transition: var(--nd-transition);
}

.icon-wall__item:hover {
  color: var(--nd-cyan);
  border-color: rgba(0, 240, 255, 0.4);
  background: rgba(0, 240, 255, 0.06);
}

.docs-code {
  margin: 0;
  padding: 14px 16px;
  overflow-x: auto;
  font-family: var(--nd-font);
  font-size: 12px;
  line-height: 1.7;
  color: var(--nd-text);
  background: rgba(2, 6, 14, 0.85);
  border: 1px solid var(--nd-line-soft);
  border-left: 2px solid var(--nd-cyan);
}

.docs-code code {
  font-family: inherit;
  white-space: pre;
}

/* API 渲染样式 */
.docs-api {
  font-size: 13px;
  line-height: 1.75;
  color: var(--nd-text);
}

.docs-api :deep(h3) {
  margin: 22px 0 8px;
  font-size: 13px;
  letter-spacing: 0.1em;
  color: var(--nd-magenta);
}

.docs-api :deep(h3:first-child) {
  margin-top: 0;
}

.docs-api :deep(p) {
  margin: 8px 0;
  font-size: 12px;
  color: var(--nd-text-2);
}

.docs-api :deep(a) {
  color: var(--nd-cyan);
}

.docs-api :deep(.docs-xref) {
  color: var(--nd-cyan);
}

.docs-api :deep(code) {
  padding: 1px 5px;
  font-family: var(--nd-font);
  font-size: 12px;
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid var(--nd-line-soft);
}

.docs-api :deep(pre) {
  margin: 12px 0;
  padding: 12px 14px;
  overflow-x: auto;
  background: rgba(2, 6, 14, 0.85);
  border: 1px solid var(--nd-line-soft);
  border-left: 2px solid var(--nd-cyan);
}

.docs-api :deep(pre code) {
  padding: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--nd-text);
  background: transparent;
  border: none;
  white-space: pre;
}

.docs-api :deep(table) {
  width: 100%;
  margin: 10px 0 16px;
  border-collapse: collapse;
  font-size: 12px;
}

.docs-api :deep(th) {
  padding: 8px 10px;
  text-align: left;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.07);
  border: 1px solid var(--nd-line-soft);
  white-space: nowrap;
}

.docs-api :deep(td) {
  padding: 7px 10px;
  color: var(--nd-text-2);
  border: 1px solid var(--nd-line-soft);
  vertical-align: top;
}

.docs-api :deep(tbody tr:nth-child(even) td) {
  background: rgba(255, 255, 255, 0.015);
}

.docs-api :deep(ul),
.docs-api :deep(ol) {
  padding-left: 20px;
  color: var(--nd-text-2);
  font-size: 12px;
}

.docs-api :deep(li) {
  margin: 4px 0;
}

.docs-api :deep(blockquote) {
  margin: 10px 0;
  padding: 6px 12px;
  color: var(--nd-text-2);
  border-left: 2px solid var(--nd-magenta);
  background: rgba(255, 43, 214, 0.05);
}

.docs-api :deep(hr) {
  margin: 20px 0;
  border: none;
  border-top: 1px dashed var(--nd-line-soft);
}

@media (max-width: 720px) {
  .docs-layout {
    grid-template-columns: 1fr;
  }

  .docs-side {
    position: static;
    max-height: none;
  }

  .docs-side__nav {
    max-height: 260px;
  }
}
</style>
