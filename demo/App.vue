<script setup>
import { h, reactive, ref } from 'vue'
import { message } from '../src/index.js'
import Docs from './Docs.vue'

const view = ref('demo')

/* ---------- 表单 ---------- */
const inputVal = ref('root@neon.deck')
const pwd = ref('')
const textarea = ref('')
const num = ref(3)
const select = ref('node-02')
const multi = ref(['scan', 'trace'])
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
const checks = ref(['proxy'])
const radio = ref('auto')
const sw = ref(true)
const slider = ref(64)
const date = ref('2026-12-25')
const dateShortcuts = [
  { label: '今天', value: () => new Date() },
  { label: '一周前', value: () => { const d = new Date(); d.setDate(d.getDate() - 7); return d } },
  { label: '本月 1 日', value: () => { const d = new Date(); d.setDate(1); return d } },
  { label: '固定日期', value: '2026-01-01' },
]
const cascader = ref(['neon', 'neon-core'])
const treeChecked = ref(['nodes-list'])
const color = ref('#00f0ff')
const rate = ref(3.5)
const slide = ref(0)
const uploadFiles = ref([])
const uploadPics = ref([])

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
  { key: 'settings', label: '系统设置' },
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

const makeSlide = (c1, c2) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/></svg>`,
  )}`
const slides = [makeSlide('#0a1020', '#00f0ff'), makeSlide('#0a1020', '#ff2bd6'), makeSlide('#0a1020', '#8b5cff')]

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

/* ---------- 展示类 ---------- */
const tags = ref([
  { text: 'CYBER', type: 'cyan' },
  { text: 'NEON', type: 'magenta' },
  { text: 'VUE3', type: 'lime' },
  { text: 'TERMINAL', type: 'amber' },
  { text: 'OFFLINE', type: 'red' },
  { text: 'V0.1.0', type: 'violet' },
])
function closeTag(i) {
  tags.value.splice(i, 1)
}

/* ---------- 表格 ---------- */
const columns = [
  { key: 'id', title: 'ID', width: 86 },
  { key: 'name', title: '节点名称', minWidth: 150 },
  { key: 'status', title: '状态', width: 120 },
  { key: 'region', title: '区域', width: 120 },
  {
    key: 'load',
    title: '负载',
    width: 110,
    align: 'right',
    render: (row) =>
      h(
        'span',
        {
          style: {
            color: row.load > 80 ? 'var(--nd-red)' : 'var(--nd-cyan)',
            fontWeight: 700,
          },
        },
        `${row.load}%`,
      ),
  },
]
const allRows = [
  { id: 'ND-01', name: '霓虹核心', status: 'ONLINE', region: '华东-1', load: 42 },
  { id: 'ND-02', name: '数据中继', status: 'ONLINE', region: '华东-2', load: 67 },
  { id: 'ND-03', name: '边缘网关', status: 'SYNC', region: '华北-1', load: 88 },
  { id: 'ND-04', name: '冷备节点', status: 'OFFLINE', region: '西南-3', load: 0 },
  { id: 'ND-05', name: '流量镜像', status: 'ONLINE', region: '华南-1', load: 55 },
  { id: 'ND-06', name: '日志归档', status: 'SYNC', region: '华中-2', load: 73 },
  { id: 'ND-07', name: '密钥托管', status: 'ONLINE', region: '华北-2', load: 31 },
  { id: 'ND-08', name: '沙箱环境', status: 'OFFLINE', region: '华东-3', load: 12 },
]
const tableLoading = ref(false)
const tablePage = ref(1)
const tablePageSize = 4
const tableRows = () => {
  const start = (tablePage.value - 1) * tablePageSize
  return allRows.slice(start, start + tablePageSize)
}
const tableData = () => tableRows()
function statusType(v) {
  return v === 'ONLINE' ? 'lime' : v === 'SYNC' ? 'amber' : 'red'
}
function reloadTable() {
  tableLoading.value = true
  setTimeout(() => {
    tableLoading.value = false
    message.success('节点列表已刷新')
  }, 900)
}

/* ---------- 其他交互 ---------- */
const collapseActive = ref(['sys'])
const accordionActive = ref('a1')
const tabLine = ref('overview')
const tabCard = ref('spec')
const tabPill = ref('log')
const skeletonLoading = ref(true)
const loadingBlock = ref(false)
const page = ref(2)
const activeStep = ref(1)
const steps = [
  { title: '身份验证', description: '校验操作员密钥' },
  { title: '链路握手', description: '建立加密通道' },
  { title: '数据同步', description: '增量写入节点' },
  { title: '任务完成', description: '释放会话资源' },
]
const menuActive = ref('deck')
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
const hMenuActive = ref('home')
const hMenuItems = [
  { key: 'home', label: '首页' },
  {
    key: 'console',
    label: '控制台',
    children: [
      { key: 'console-overview', label: '总览' },
      { key: 'console-monitor', label: '实时监控' },
      { key: 'console-alerts', label: '告警中心' },
    ],
  },
  { key: 'docs', label: '文档' },
  { key: 'about', label: '关于' },
]

const modalOpen = ref(false)
const modalOk = ref(false)
const drawerOpen = ref(false)
const drawerPlacement = ref('right')
const fullscreenLoading = ref(false)
const alertVisible = ref(true)
const dropdownOptions = [
  { key: 'profile', label: '个人档案', icon: '▸' },
  { key: 'tokens', label: '令牌管理', icon: '◆' },
  { key: 'sync', label: '立即同步', icon: '↻', extra: '⌘S' },
  { divided: true, key: 'logout', label: '断开连接', danger: true },
]

function openDrawer(placement) {
  drawerPlacement.value = placement
  drawerOpen.value = true
}
function showFullscreenLoading() {
  fullscreenLoading.value = true
  setTimeout(() => {
    fullscreenLoading.value = false
    message.success('链路已就绪')
  }, 1400)
}
function onModalOk() {
  modalOk.value = true
  modalOpen.value = false
  message.success('指令已确认执行')
}
function onMenuSelect(key) {
  message.info(`当前模块：${key}`)
}
</script>

<template>
  <header class="hero">
    <div>
      <div class="hero__eyebrow">// Terminal-Grade Vue 3 Component Library</div>
      <h1 class="hero__title">NEON DECK UI</h1>
      <p class="hero__sub">
        赛博终端风格 · PC 端 Vue 3 组件库 · 38 个组件 · 零运行时依赖
      </p>
    </div>
    <div class="hero__meta">
      <nd-tag type="cyan" effect="solid">VUE 3</nd-tag>
      <nd-tag type="magenta" effect="outline">CYBERPUNK</nd-tag>
      <nd-tag type="lime">NPM READY</nd-tag>
      <nd-tag type="amber" effect="outline">v0.1.2</nd-tag>
    </div>
  </header>

  <div class="view-switch">
    <nd-button
      size="sm"
      :type="view === 'demo' ? 'primary' : 'ghost'"
      @click="view = 'demo'"
    >
      组件演示
    </nd-button>
    <nd-button
      size="sm"
      :type="view === 'docs' ? 'primary' : 'ghost'"
      @click="view = 'docs'"
    >
      使用文档 / API
    </nd-button>
    <span class="view-switch__hint">
      {{ view === 'demo' ? '// 交互预览' : '// 参数 · 事件 · 插槽 · 方法' }}
    </span>
  </div>

  <template v-if="view === 'demo'">
  <!-- 01 Button -->
  <section class="section">
    <div class="section__head">
      <span class="section__index">01</span>
      <h2 class="section__title">Button 按钮</h2>
      <span class="section__hint">8 TYPES / 3 SIZES</span>
    </div>
    <div class="stack">
      <div class="row">
        <nd-button>Default</nd-button>
        <nd-button type="primary">Primary</nd-button>
        <nd-button type="secondary">Secondary</nd-button>
        <nd-button type="success">Success</nd-button>
        <nd-button type="warning">Warning</nd-button>
        <nd-button type="danger">Danger</nd-button>
        <nd-button type="ghost">Ghost</nd-button>
        <nd-button type="text">Text</nd-button>
      </div>
      <div class="row">
        <nd-button type="primary" plain>Plain Primary</nd-button>
        <nd-button type="secondary" plain>Plain Secondary</nd-button>
        <nd-button type="danger" plain>Plain Danger</nd-button>
        <nd-button type="primary" shape="round">Round</nd-button>
        <nd-button type="ghost" shape="square">Square</nd-button>
        <nd-button type="primary" loading>Loading</nd-button>
        <nd-button disabled>Disabled</nd-button>
      </div>
      <div class="row">
        <nd-button type="primary" size="sm">Small</nd-button>
        <nd-button type="primary">Medium</nd-button>
        <nd-button type="primary" size="lg">Large</nd-button>
        <nd-button type="secondary">
          <template #icon>◈</template>
          With Icon
        </nd-button>
      </div>
    </div>
  </section>

  <!-- 02 Inputs -->
  <section class="section">
    <div class="section__head">
      <span class="section__index">02</span>
      <h2 class="section__title">Data Entry 数据录入</h2>
      <span class="section__hint">INPUT / SELECT / PICKER</span>
    </div>
    <div class="grid-2">
      <div class="stack">
        <div>
          <div class="field-label">Input / clearable / prefix</div>
          <nd-input v-model="inputVal" clearable placeholder="输入终端指令...">
            <template #prefix>&gt;</template>
          </nd-input>
        </div>
        <div>
          <div class="field-label">Password</div>
          <nd-input v-model="pwd" type="password" placeholder="输入访问密钥" />
        </div>
        <div>
          <div class="field-label">Textarea</div>
          <nd-input
            v-model="textarea"
            type="textarea"
            :rows="2"
            placeholder="写入日志备注..."
          />
        </div>
        <div>
          <div class="field-label">InputNumber</div>
          <nd-input-number v-model="num" :min="0" :max="10" :step="1" />
        </div>
        <div>
          <div class="field-label">Select / clearable</div>
          <nd-select
            v-model="select"
            :options="selectOptions"
            clearable
            placeholder="选择节点"
          />
        </div>
        <div>
          <div class="field-label">Select / multiple / filterable</div>
          <nd-select
            v-model="multi"
            :options="multiOptions"
            multiple
            filterable
            placeholder="选择协议"
          />
        </div>
      </div>

      <div class="stack">
        <div>
          <div class="field-label">CheckboxGroup</div>
          <nd-checkbox-group v-model="checks">
            <nd-checkbox value="proxy" label="代理转发" />
            <nd-checkbox value="cache" label="本地缓存" />
            <nd-checkbox value="sandbox" label="沙箱隔离" />
          </nd-checkbox-group>
        </div>
        <div class="row">
          <nd-checkbox :model-value="true" label="已勾选" />
          <nd-checkbox :indeterminate="true" label="半选" />
          <nd-checkbox disabled label="禁用" />
        </div>
        <div>
          <div class="field-label">RadioGroup</div>
          <nd-radio-group v-model="radio">
            <nd-radio value="auto" label="自动路由" />
            <nd-radio value="direct" label="直连" />
            <nd-radio value="relay" label="中继" />
            <nd-radio value="manual" label="手动" disabled />
          </nd-radio-group>
        </div>
        <div>
          <div class="field-label">Switch</div>
          <div class="row">
            <nd-switch v-model="sw" active-text="ENABLED" inactive-text="DISABLED" />
            <nd-switch :model-value="false" size="sm" />
            <nd-switch :model-value="true" disabled />
          </div>
        </div>
        <div>
          <div class="field-label">Slider / show-stops</div>
          <nd-slider v-model="slider" :step="10" show-stops />
        </div>
        <div>
          <div class="field-label">Disabled states</div>
          <div class="row">
            <nd-input
              model-value="READ-ONLY CHANNEL"
              disabled
              style="max-width: 200px"
            />
            <nd-select
              model-value="node-01"
              :options="selectOptions"
              disabled
              style="max-width: 180px"
            />
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 03 Form -->
  <section class="section">
    <div class="section__head">
      <span class="section__index">03</span>
      <h2 class="section__title">Form 表单校验</h2>
      <span class="section__hint">ASYNC VALIDATE / RESET</span>
    </div>
    <div class="grid-2">
      <nd-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="96px"
      >
        <nd-form-item label="操作员代号" prop="username">
          <nd-input v-model="form.username" placeholder="3-12 位代号" clearable />
        </nd-form-item>
        <nd-form-item label="通讯邮箱" prop="email">
          <nd-input v-model="form.email" placeholder="operator@neon.deck" />
        </nd-form-item>
        <nd-form-item label="访问密钥" prop="password">
          <nd-input v-model="form.password" type="password" placeholder="至少 6 位" />
        </nd-form-item>
        <nd-form-item>
          <div class="row">
            <nd-button type="primary" @click="submitForm">校验并提交</nd-button>
            <nd-button type="ghost" @click="resetForm">重置</nd-button>
          </div>
        </nd-form-item>
      </nd-form>
      <div class="panel">
        <div class="field-label">Top Label / Disabled Form</div>
        <nd-form :model="form" label-position="top" disabled>
          <nd-form-item label="只读频道" prop="username">
            <nd-input v-model="form.username" placeholder="disabled" />
          </nd-form-item>
          <nd-form-item label="已锁定的密钥" prop="password">
            <nd-input v-model="form.password" type="password" />
          </nd-form-item>
        </nd-form>
      </div>
    </div>
  </section>

  <!-- 04 Display -->
  <section class="section">
    <div class="section__head">
      <span class="section__index">04</span>
      <h2 class="section__title">Display 展示</h2>
      <span class="section__hint">TAG / BADGE / AVATAR / CARD / ICON</span>
    </div>
    <div class="grid-2">
      <div class="stack">
        <div>
          <div class="field-label">Tag / closable / effects</div>
          <div class="row">
            <nd-tag
              v-for="(t, i) in tags"
              :key="t.text"
              :type="t.type"
              closable
              @close="closeTag(i)"
            >{{ t.text }}</nd-tag>
          </div>
          <div class="row" style="margin-top: 10px">
            <nd-tag type="cyan" effect="solid">SOLID</nd-tag>
            <nd-tag type="magenta" effect="solid">SOLID</nd-tag>
            <nd-tag type="lime" effect="outline">OUTLINE</nd-tag>
            <nd-tag type="amber" effect="outline">OUTLINE</nd-tag>
            <nd-tag type="default" size="sm">SMALL</nd-tag>
          </div>
        </div>
        <div>
          <div class="field-label">Badge</div>
          <div class="row" style="gap: 18px">
            <nd-badge :value="5">
              <nd-button type="ghost" size="sm">收件箱</nd-button>
            </nd-badge>
            <nd-badge :value="128" :max="99" type="magenta">
              <nd-button type="ghost" size="sm">告警</nd-button>
            </nd-badge>
            <nd-badge dot type="lime">
              <nd-button type="ghost" size="sm">在线</nd-button>
            </nd-badge>
            <nd-badge value="NEW" type="cyan" />
            <nd-badge :value="7" type="violet" />
          </div>
        </div>
        <div>
          <div class="field-label">Avatar</div>
          <div class="row">
            <nd-avatar text="赛博" />
            <nd-avatar :size="48" shape="square" text="Neo Deck" />
            <nd-avatar :size="36" src="/nonexistent-avatar.png" alt="ND" />
            <nd-avatar :size="52" text="L" />
          </div>
        </div>
        <div>
          <div class="field-label">Icon / built-in set</div>
          <div class="row" style="gap: 14px">
            <nd-icon name="terminal" :size="20" color="var(--nd-cyan)" />
            <nd-icon name="shield" :size="20" color="var(--nd-lime)" />
            <nd-icon name="zap" :size="20" color="var(--nd-amber)" />
            <nd-icon name="heart" :size="20" color="var(--nd-magenta)" />
            <nd-icon name="star" :size="20" />
            <nd-icon name="refresh" :size="20" spin color="var(--nd-cyan)" />
            <nd-button type="primary" size="sm">
              <template #icon><nd-icon name="upload" :size="14" /></template>
              上传
            </nd-button>
            <nd-button size="sm">
              <template #icon><nd-icon name="download" :size="14" /></template>
              下载
            </nd-button>
          </div>
        </div>
        <div>
          <div class="field-label">Divider</div>
          <nd-divider content="SECTION BREAK" />
          <div class="row">
            <span class="text-dim">LEFT</span>
            <nd-divider content-position="left" content="LEFT" style="flex: 1; margin: 0" />
          </div>
          <div class="row" style="margin-top: 8px">
            <span class="text-dim">A</span>
            <nd-divider direction="vertical" />
            <span class="text-dim">B</span>
            <nd-divider direction="vertical" />
            <span class="text-dim">C</span>
          </div>
        </div>
      </div>

      <div class="stack">
        <nd-card title="系统面板" subtitle="SYS://DECK/CORE — 实时状态" hoverable>
          <template #extra>
            <nd-tag type="lime" effect="outline" size="sm">LIVE</nd-tag>
          </template>
          <p style="margin: 0">
            当前节点运行稳定，加密链路已建立。所有遥测数据均通过本地终端采集，
            不依赖任何外部运行时。
          </p>
          <template #footer>
            <div class="row" style="justify-content: space-between">
              <span class="text-dim">UPTIME 72:14:09</span>
              <nd-button type="text" size="sm">查看详情 →</nd-button>
            </div>
          </template>
        </nd-card>
        <nd-card title="加载态卡片" loading />
      </div>
    </div>
  </section>

  <!-- 05 Table -->
  <section class="section">
    <div class="section__head">
      <span class="section__index">05</span>
      <h2 class="section__title">Table 数据表格</h2>
      <span class="section__hint">RENDER / SLOT / PAGINATION</span>
    </div>
    <div class="row" style="margin-bottom: 12px">
      <nd-button type="ghost" size="sm" @click="reloadTable">↻ 刷新数据</nd-button>
      <span class="text-dim">共 {{ allRows.length }} 个节点 · 第 {{ tablePage }} 页</span>
    </div>
    <nd-table
      :columns="columns"
      :data="tableData()"
      :loading="tableLoading"
      stripe
      bordered
      row-key="id"
    >
      <template #cell-status="{ value }">
        <nd-tag :type="statusType(value)" effect="outline" size="sm">{{ value }}</nd-tag>
      </template>
      <template #empty>
        <nd-empty size="sm" description="没有匹配的节点" />
      </template>
    </nd-table>
    <div class="row" style="margin-top: 14px; justify-content: space-between">
      <nd-pagination
        v-model="tablePage"
        :total="allRows.length"
        :page-size="tablePageSize"
      />
      <nd-pagination v-model="page" :total="46" :page-size="10" :show-total="false" />
    </div>
  </section>

  <!-- 06 Progress / Timeline / Feedback display -->
  <section class="section">
    <div class="section__head">
      <span class="section__index">06</span>
      <h2 class="section__title">Progress / Timeline / State</h2>
      <span class="section__hint">LINE / CIRCLE / DIAMOND</span>
    </div>
    <div class="grid-2">
      <div class="stack">
        <div>
          <div class="field-label">Progress / line</div>
          <nd-progress :percentage="42" />
        </div>
        <nd-progress :percentage="76" status="warning" />
        <nd-progress :percentage="100" />
        <div class="row" style="gap: 24px; margin-top: 6px">
          <nd-progress :percentage="68" type="circle" :size="104" />
          <nd-progress :percentage="92" type="circle" :size="104" status="error" />
          <nd-progress :percentage="35" type="circle" :size="104" color="var(--nd-magenta)" />
        </div>
      </div>
      <div class="panel">
        <div class="field-label">Timeline</div>
        <nd-timeline
          :items="[
            { time: '09:41:02', title: '身份验证通过', content: '操作员 root@neon.deck 已通过密钥校验', type: 'success' },
            { time: '09:41:07', title: '加密通道建立', content: 'AES-256-GCM 链路握手完成', type: 'default' },
            { time: '09:42:19', title: '检测到异常流量', content: 'NODE-03 上行负载达到 88%', type: 'warning' },
            { time: '09:43:00', title: '自动熔断', content: '已隔离异常节点并切换到冷备链路', type: 'danger' },
          ]"
        />
      </div>
    </div>
  </section>

  <!-- 07 Collapse / Tabs / Empty / Skeleton -->
  <section class="section">
    <div class="section__head">
      <span class="section__index">07</span>
      <h2 class="section__title">Collapse / Tabs / Placeholder</h2>
      <span class="section__hint">ACCORDION / PANES</span>
    </div>
    <div class="grid-2">
      <div class="stack">
        <div class="field-label">Collapse</div>
        <nd-collapse v-model="collapseActive">
          <nd-collapse-item name="sys" title="系统架构">
            采用 Vue 3 组合式 API 构建，所有组件均以原生 CSS 变量驱动主题，
            打包后仅依赖 Vue 运行时，无第三方样式或工具库。
          </nd-collapse-item>
          <nd-collapse-item name="theme" title="主题定制">
            覆盖 :root 中的 --nd-cyan / --nd-magenta 等令牌，即可将整套组件
            切换为你自己的配色方案。
          </nd-collapse-item>
          <nd-collapse-item name="locked" title="受保护的配置" disabled>
            该面板已锁定。
          </nd-collapse-item>
        </nd-collapse>
        <div class="field-label">Accordion</div>
        <nd-collapse v-model="accordionActive" accordion>
          <nd-collapse-item name="a1" title="单开模式 · 第一项">
            同一时间仅允许展开一个面板。
          </nd-collapse-item>
          <nd-collapse-item name="a2" title="单开模式 · 第二项">
            点击后自动收起上一项。
          </nd-collapse-item>
        </nd-collapse>
      </div>
      <div class="stack">
        <div class="field-label">Tabs / line</div>
        <nd-tabs v-model="tabLine">
          <nd-tab-pane name="overview" label="概览">
            终端概览面板：展示核心指标与实时遥测数据。
          </nd-tab-pane>
          <nd-tab-pane name="detail" label="详情">
            详情面板：包含完整的字段说明与调试信息。
          </nd-tab-pane>
          <nd-tab-pane name="disabled" label="禁用" disabled>
            不可访问。
          </nd-tab-pane>
        </nd-tabs>
        <div class="field-label">Tabs / card & pill</div>
        <nd-tabs v-model="tabCard" type="card">
          <nd-tab-pane name="spec" label="规格">CARD 风格标签页内容</nd-tab-pane>
          <nd-tab-pane name="api" label="接口">CARD 风格第二个标签页</nd-tab-pane>
        </nd-tabs>
        <nd-tabs v-model="tabPill" type="pill">
          <nd-tab-pane name="log" label="日志">PILL 风格标签页内容</nd-tab-pane>
          <nd-tab-pane name="stat" label="统计">PILL 风格第二个标签页</nd-tab-pane>
        </nd-tabs>
        <div class="grid-2" style="gap: 14px">
          <div class="panel">
            <nd-empty description="暂无告警记录" />
          </div>
          <div class="panel">
            <div class="row" style="justify-content: space-between; margin-bottom: 8px">
              <span class="field-label" style="margin: 0">Skeleton</span>
              <nd-button type="text" size="sm" @click="skeletonLoading = !skeletonLoading">
                {{ skeletonLoading ? '载入数据' : '重置骨架' }}
              </nd-button>
            </div>
            <nd-skeleton :loading="skeletonLoading" :rows="3">
              <div class="text-dim">
                数据已就绪：NODE-02 响应延迟 12ms，丢包率 0.00%。
              </div>
            </nd-skeleton>
          </div>
        </div>
        <div class="row">
          <nd-loading :size="22" text="SYNCING" />
          <nd-button type="ghost" size="sm" @click="showFullscreenLoading">
            全屏加载演示
          </nd-button>
        </div>
      </div>
    </div>
  </section>

  <!-- 08 Feedback & Overlay -->
  <section class="section">
    <div class="section__head">
      <span class="section__index">08</span>
      <h2 class="section__title">Feedback & Overlay 反馈浮层</h2>
      <span class="section__hint">ALERT / MODAL / DRAWER / TOAST</span>
    </div>
    <div class="grid-2">
      <div class="stack">
        <div class="field-label">Alert</div>
        <nd-alert type="info" title="系统提示" description="所有遥测通道运行正常，无异常事件。" />
        <nd-alert type="success" title="链路已建立" description="加密通道握手完成，可以开始传输数据。" />
        <nd-alert type="warning" title="负载预警" description="NODE-03 上行负载达到 88%，建议分流。" />
        <nd-alert
          v-if="alertVisible"
          type="error"
          title="连接中断"
          description="检测到异常流量，已自动熔断。"
          closable
          @close="message.warning('告警已手动关闭')"
        />
        <nd-button v-if="!alertVisible" type="ghost" size="sm" @click="alertVisible = true">
          恢复告警
        </nd-button>
      </div>
      <div class="stack">
        <div class="field-label">Message</div>
        <div class="row">
          <nd-button type="ghost" size="sm" @click="message.info('正在扫描可用节点...')">INFO</nd-button>
          <nd-button type="ghost" size="sm" @click="message.success('同步完成 // 12 项已更新')">SUCCESS</nd-button>
          <nd-button type="ghost" size="sm" @click="message.warning('链路延迟偏高，请留意')">WARNING</nd-button>
          <nd-button type="ghost" size="sm" @click="message.error('认证失败 // 密钥已过期')">ERROR</nd-button>
        </div>

        <div class="field-label">Modal & Drawer</div>
        <div class="row">
          <nd-button type="primary" size="sm" @click="modalOpen = true">打开 Modal</nd-button>
          <nd-button type="ghost" size="sm" @click="openDrawer('right')">Drawer →</nd-button>
          <nd-button type="ghost" size="sm" @click="openDrawer('bottom')">Drawer ↓</nd-button>
        </div>

        <div class="field-label">Tooltip / Popover / Dropdown</div>
        <div class="row">
          <nd-tooltip content="这是一条霓虹提示：支持自动翻转与边界收敛">
            <nd-button type="ghost" size="sm">Hover Tooltip</nd-button>
          </nd-tooltip>
          <nd-popover title="节点信息" content="NODE-02 · 数据中继 · 延迟 12ms">
            <nd-button type="ghost" size="sm">Click Popover</nd-button>
          </nd-popover>
          <nd-dropdown
            :options="dropdownOptions"
            @select="(key) => message.info(`已选择：${key}`)"
          >
            <nd-button type="secondary" size="sm">Dropdown ▾</nd-button>
          </nd-dropdown>
          <nd-tooltip content="底部提示" placement="bottom">
            <nd-tag type="amber" effect="outline">Bottom</nd-tag>
          </nd-tooltip>
        </div>
      </div>
    </div>
  </section>

  <!-- 09 Navigation -->
  <section class="section">
    <div class="section__head">
      <span class="section__index">09</span>
      <h2 class="section__title">Navigation 导航</h2>
      <span class="section__hint">MENU / STEPS / BREADCRUMB</span>
    </div>
    <div class="grid-2">
      <div class="stack">
        <div class="field-label">Menu / vertical</div>
        <div class="panel" style="max-width: 260px">
          <nd-menu
            v-model="menuActive"
            :items="menuItems"
            :default-open-keys="['nodes']"
            @select="onMenuSelect"
          />
        </div>
        <div class="field-label">Menu / horizontal</div>
        <div class="panel">
          <nd-menu
            v-model="hMenuActive"
            :items="hMenuItems"
            mode="horizontal"
          />
        </div>
        <div class="field-label">Breadcrumb</div>
        <nd-breadcrumb
          :items="[
            { label: '控制台', href: '#' },
            { label: '节点管理', href: '#' },
            { label: 'NODE-02 数据中继' },
          ]"
        />
      </div>
      <div class="stack">
        <div class="field-label">Steps / horizontal</div>
        <div class="panel">
          <nd-steps :active="activeStep" :items="steps" />
          <div class="row" style="margin-top: 16px">
            <nd-button type="ghost" size="sm" :disabled="activeStep === 0" @click="activeStep--">
              ← 上一步
            </nd-button>
            <nd-button type="primary" size="sm" :disabled="activeStep >= steps.length - 1" @click="activeStep++">
              下一步 →
            </nd-button>
            <span class="text-dim">STEP {{ activeStep + 1 }} / {{ steps.length }}</span>
          </div>
        </div>
        <div class="field-label">Steps / vertical</div>
        <div class="panel">
          <nd-steps
            direction="vertical"
            :active="1"
            :items="[
              { title: '身份验证', description: '密钥校验通过' },
              { title: '链路握手', description: '正在协商加密参数...' },
              { title: '数据同步', description: '等待中' },
            ]"
          />
        </div>
      </div>
    </div>
  </section>

  <!-- 10 Data Entry Extensions / Media -->
  <section class="section">
    <div class="section__head">
      <span class="section__index">10</span>
      <h2 class="section__title">Data Entry & Media 数据录入与媒体</h2>
      <span class="section__hint">UPLOAD / DATE PICKER / CASCADER / TREE / COLOR / RATE / CAROUSEL / IMAGE</span>
    </div>
    <div class="grid-2">
      <div class="stack">
        <div class="field-label">Upload / drag &amp; picture list（模拟上传，不请求服务器）</div>
        <nd-upload v-model="uploadFiles" drag multiple :max-size="2" :limit="5" :custom-request="mockUpload" />
        <nd-upload v-model="uploadPics" accept="image/*" list-type="picture" multiple :limit="3" :custom-request="mockUpload" />

        <div class="field-label">DatePicker / date &amp; datetime</div>
        <div class="row">
          <nd-date-picker v-model="date" clearable />
          <nd-date-picker type="datetime" placeholder="选择日期时间" />
          <nd-date-picker v-model="date" :shortcuts="dateShortcuts" placeholder="自定义快捷选项" />
        </div>

        <div class="field-label">Cascader / filterable</div>
        <div class="row">
          <nd-cascader v-model="cascader" :options="cascaderOptions" clearable />
          <nd-cascader v-model="cascader" :options="cascaderOptions" filterable />
        </div>

        <div class="field-label">ColorPicker / Rate</div>
        <div class="row">
          <nd-color-picker v-model="color" />
          <nd-color-picker v-model="color" show-alpha :predefine="['#00f0ff', '#ff2bd6', '#b6ff3c']" />
        </div>
        <nd-rate v-model="rate" allow-half show-text />
      </div>

      <div class="stack">
        <div class="field-label">Tree / show-checkbox</div>
        <div class="panel" style="padding: 8px">
          <nd-tree v-model="treeChecked" :data="treeData" show-checkbox default-expand-all />
        </div>

        <div class="field-label">Carousel / autoplay</div>
        <nd-carousel v-model="slide" height="220px" indicator-position="outside">
          <nd-carousel-item v-for="(s, i) in slides" :key="i">
            <img :src="s" alt="" style="width: 100%; height: 100%; object-fit: cover; display: block" />
          </nd-carousel-item>
        </nd-carousel>

        <div class="field-label">Image / click to preview</div>
        <div class="row">
          <nd-image
            v-for="(s, i) in slides"
            :key="i"
            :src="s"
            alt="slide"
            :width="120"
            :height="90"
            :preview-src-list="slides"
          />
          <nd-image src="/broken-image.png" alt="broken" :width="120" :height="90" />
        </div>
      </div>
    </div>
  </section>
  </template>

  <Docs v-else />

  <footer class="footer">
    <span>NEON DECK UI // BUILD 0.1.2 // VUE 3 + VITE</span>
    <span>NPM INSTALL NEON-DECK-UI</span>
  </footer>

  <!-- 浮层 -->
  <nd-modal
    v-model="modalOpen"
    title="确认执行指令"
    :width="460"
    show-footer
    @ok="onModalOk"
  >
    <p style="margin: 0">
      即将向 <span style="color: var(--nd-cyan)">NODE-02 / 数据中继</span>
      推送新的路由配置。此操作将短暂中断现有连接，确认继续吗？
    </p>
    <nd-alert
      type="warning"
      description="操作记录将写入审计日志，无法撤销。"
      style="margin-top: 14px"
    />
  </nd-modal>

  <nd-drawer
    v-model="drawerOpen"
    title="节点详情"
    :placement="drawerPlacement"
    show-footer
    @ok="drawerOpen = false"
  >
    <div class="stack">
      <nd-alert type="info" description="DRAWER / 支持 right · left · top · bottom 四个方向" />
      <div class="panel">
        <div class="field-label">NODE-02 / 数据中继</div>
        <p class="text-dim" style="margin: 0">
          状态：ONLINE · 区域：华东-2 · 负载：67% · 延迟：12ms<br />
          上行带宽：2.4 Gbps · 下行带宽：3.1 Gbps
        </p>
      </div>
      <nd-progress :percentage="67" />
    </div>
  </nd-drawer>

  <nd-loading :visible="fullscreenLoading" fullscreen text="ESTABLISHING LINK..." />
</template>
