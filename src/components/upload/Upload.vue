<script setup>
import { computed, inject, onBeforeUnmount, ref } from 'vue'
import { nextZIndex, useBodyLock, useEscape } from '../../utils'

defineOptions({ name: 'NdUpload', inheritAttrs: false })

const props = defineProps({
  /** 文件列表，配合 v-model 使用 */
  modelValue: { type: Array, default: () => [] },
  /** 上传地址（由使用者提供，组件不内置任何后端地址） */
  action: { type: String, default: '' },
  /** 上传时的字段名 */
  name: { type: String, default: 'file' },
  /** 请求方法 */
  method: { type: String, default: 'POST' },
  /** 额外请求头 */
  headers: { type: Object, default: () => ({}) },
  /** 随文件提交的表单数据 */
  data: { type: Object, default: () => ({}) },
  withCredentials: Boolean,
  /** 自定义上传实现：({ file, onProgress, onSuccess, onError }) => abort 函数 */
  customRequest: { type: Function, default: null },
  /** 选择文件后是否自动上传 */
  autoUpload: { type: Boolean, default: true },
  multiple: Boolean,
  /** 接受的文件类型，同原生 input 的 accept */
  accept: { type: String, default: '' },
  /** 单个文件大小上限（MB） */
  maxSize: { type: Number, default: undefined },
  /** 文件数量上限 */
  limit: { type: Number, default: undefined },
  /** 启用拖拽上传 */
  drag: Boolean,
  disabled: Boolean,
  /** text | picture */
  listType: { type: String, default: 'text' },
  /** 上传前校验，返回 false / Promise<false> / 抛错时取消该文件 */
  beforeUpload: { type: Function, default: null },
  /** 图片缩略图点击预览 */
  preview: { type: Boolean, default: true },
})

const emit = defineEmits([
  'update:modelValue',
  'change',
  'success',
  'error',
  'progress',
  'remove',
  'exceed',
  'preview',
  'clear',
])
const formItem = inject('ndFormItem', null)

const inputRef = ref(null)
const dragover = ref(false)
const previewSrc = ref('')
const previewZ = ref(2000)

const fileList = computed(() => props.modelValue || [])
const limitReached = computed(
  () => props.limit !== undefined && fileList.value.length >= props.limit,
)

/* 内部状态缓存：保证高频进度更新不因 props 延迟而丢失 */
const cache = new Map()
const requests = new Map()
const ownedUrls = new Set()
let seed = 0

function isImage(raw) {
  if (raw.type) return raw.type.indexOf('image/') === 0
  return /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(raw.name || '')
}

function buildItem(raw) {
  const item = {
    uid: `${Date.now()}_${++seed}`,
    name: raw.name,
    size: raw.size,
    type: raw.type,
    status: 'ready',
    percentage: 0,
    url: '',
    raw,
  }
  if (isImage(raw)) {
    item.url = URL.createObjectURL(raw)
    ownedUrls.add(item.url)
  }
  return item
}

function revoke(url) {
  if (url && ownedUrls.has(url)) {
    ownedUrls.delete(url)
    URL.revokeObjectURL(url)
  }
}

function emitList(list, changed) {
  emit('update:modelValue', list)
  emit('change', list, changed)
  formItem?.onFieldChange?.()
}

function sync(item) {
  cache.set(item.uid, item)
  emit(
    'update:modelValue',
    fileList.value.map((f) => cache.get(f.uid) || f),
  )
}

function openPicker() {
  if (props.disabled || limitReached.value) return
  inputRef.value?.click?.()
}

function handleFiles(files) {
  if (props.disabled) return
  const incoming = Array.from(files || [])
  if (!incoming.length) return
  if (props.limit !== undefined && fileList.value.length + incoming.length > props.limit) {
    emit('exceed', incoming)
    return
  }
  const items = incoming.map(buildItem)
  items.forEach((item) => {
    cache.set(item.uid, item)
    if (props.maxSize !== undefined && item.size / 1024 / 1024 > props.maxSize) {
      item.status = 'error'
      item.error = `超过大小限制 ${props.maxSize}MB`
      emit('error', item, new Error(item.error))
    }
  })
  emitList([...fileList.value, ...items], items[items.length - 1])
  if (props.autoUpload) runItems(items.filter((i) => i.status === 'ready'))
}

function onInputChange(e) {
  handleFiles(e.target.files)
  e.target.value = ''
}

function fail(item, err) {
  requests.delete(item.uid)
  item.status = 'error'
  item.error = err?.message || '上传失败'
  sync(item)
  emit('error', item, err)
}

function upload(item) {
  if (props.disabled) return
  if (item.status === 'uploading' || item.status === 'success') return
  if (!cache.has(item.uid)) return
  if (props.maxSize !== undefined && item.size / 1024 / 1024 > props.maxSize) {
    fail(item, new Error(`超过大小限制 ${props.maxSize}MB`))
    return
  }
  item.status = 'uploading'
  item.percentage = 0
  item.error = ''
  sync(item)

  if (props.customRequest) {
    const abort = props.customRequest({
      file: item.raw,
      onProgress: (percent) => {
        item.percentage = Math.min(100, Math.max(0, Math.round(percent)))
        sync(item)
        emit('progress', item, item.percentage)
      },
      onSuccess: (response) => {
        requests.delete(item.uid)
        item.status = 'success'
        item.percentage = 100
        item.response = response
        sync(item)
        emit('success', item, response)
      },
      onError: (err) => fail(item, err),
    })
    if (typeof abort === 'function') requests.set(item.uid, abort)
    return
  }

  if (!props.action) {
    fail(item, new Error('未配置 action 或 customRequest'))
    return
  }

  const xhr = new XMLHttpRequest()
  xhr.open(props.method, props.action)
  if (props.withCredentials) xhr.withCredentials = true
  Object.keys(props.headers).forEach((k) => xhr.setRequestHeader(k, props.headers[k]))
  const form = new FormData()
  Object.keys(props.data).forEach((k) => form.append(k, props.data[k]))
  form.append(props.name, item.raw, item.name)
  xhr.upload.onprogress = (e) => {
    if (!e.lengthComputable) return
    item.percentage = Math.min(100, Math.round((e.loaded / e.total) * 100))
    sync(item)
    emit('progress', item, item.percentage)
  }
  xhr.onload = () => {
    if (xhr.status < 200 || xhr.status >= 300) {
      fail(item, new Error(`请求失败（${xhr.status}）`))
      return
    }
    let response = xhr.response
    try {
      response = JSON.parse(response)
    } catch {
      /* 非 JSON 响应保持原样 */
    }
    requests.delete(item.uid)
    item.status = 'success'
    item.percentage = 100
    item.response = response
    sync(item)
    emit('success', item, response)
  }
  xhr.onerror = () => fail(item, new Error('网络错误'))
  xhr.onabort = () => fail(item, new Error('已取消'))
  requests.set(item.uid, () => xhr.abort())
  xhr.send(form)
}

async function runItems(list) {
  for (const file of list) {
    const target = cache.get(file.uid) || file
    if (target.status === 'uploading' || target.status === 'success') continue
    if (props.beforeUpload) {
      let pass = true
      try {
        pass = (await props.beforeUpload(file.raw)) !== false
      } catch {
        pass = false
      }
      if (!pass) {
        cache.delete(file.uid)
        revoke(file.url)
        emitList(
          fileList.value.filter((f) => f.uid !== file.uid),
          file,
        )
        continue
      }
    }
    upload(cache.get(file.uid) || target)
  }
}

function submit() {
  return runItems(
    fileList.value.filter((f) => f.status === 'ready' || f.status === 'error'),
  )
}

function abort(file) {
  requests.get(file.uid)?.()
  requests.delete(file.uid)
}

function remove(file) {
  if (props.disabled) return
  abort(file)
  cache.delete(file.uid)
  revoke(file.url)
  emitList(
    fileList.value.filter((f) => f.uid !== file.uid),
    file,
  )
  emit('remove', file)
}

function clear() {
  if (props.disabled) return
  requests.forEach((fn) => fn())
  requests.clear()
  cache.clear()
  fileList.value.forEach((f) => revoke(f.url))
  emitList([], undefined)
  emit('clear')
}

function openPreview(file) {
  const src = file.url || file.response?.url
  if (!src) return
  previewZ.value = nextZIndex()
  previewSrc.value = src
  emit('preview', file)
}

const previewing = computed(() => !!previewSrc.value)
function closePreview() {
  previewSrc.value = ''
}

useBodyLock(previewing)
useEscape(closePreview, previewing)
onBeforeUnmount(() => {
  requests.forEach((fn) => fn())
  ownedUrls.forEach((url) => URL.revokeObjectURL(url))
})

function formatSize(size) {
  if (!size) return '0 KB'
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(2)} MB`
}

function extOf(name) {
  const i = name.lastIndexOf('.')
  return i > -1 ? name.slice(i + 1).toUpperCase().slice(0, 5) : 'FILE'
}

function statusText(file) {
  if (file.status === 'uploading') return `UPLOADING ${file.percentage}%`
  if (file.status === 'success') return 'DONE'
  if (file.status === 'error') return file.error || 'FAILED'
  return 'READY'
}

defineExpose({ openPicker, submit, abort, remove, clear, inputRef })
</script>

<template>
  <div
    class="nd-upload"
    :class="[`nd-upload--${listType}`, { 'is-disabled': disabled }]"
    v-bind="$attrs"
  >
    <input
      ref="inputRef"
      type="file"
      hidden
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      @change="onInputChange"
    />
    <div
      v-if="!limitReached"
      class="nd-upload__trigger"
      :class="{ 'is-drag': drag, 'is-dragover': dragover }"
      @click="openPicker"
      @dragover.prevent="dragover = !disabled"
      @dragleave.prevent="dragover = false"
      @drop.prevent="dragover = false; handleFiles($event.dataTransfer.files)"
    >
      <slot>
        <span class="nd-upload__icon">⇧</span>
        <span>{{ drag ? '拖拽文件到此处，或点击选择' : '点击选择文件' }}</span>
      </slot>
    </div>
    <div v-if="$slots.tip" class="nd-upload__tip"><slot name="tip" /></div>

    <ul v-if="fileList.length" class="nd-upload__list">
      <li
        v-for="(file, index) in fileList"
        :key="file.uid"
        class="nd-upload__item"
        :class="`is-${file.status}`"
      >
        <slot name="file" :file="file" :index="index">
          <div v-if="listType === 'picture'" class="nd-upload__thumb" @click="openPreview(file)">
            <img v-if="file.url" :src="file.url" :alt="file.name" />
            <span v-else class="nd-upload__thumb-ext">{{ extOf(file.name) }}</span>
            <span v-if="file.status === 'uploading'" class="nd-upload__thumb-mask">
              {{ file.percentage }}%
            </span>
          </div>
          <div v-else class="nd-upload__row">
            <span class="nd-upload__name" :title="file.name">{{ file.name }}</span>
            <span class="nd-upload__size">{{ formatSize(file.size) }}</span>
            <span class="nd-upload__status">{{ statusText(file) }}</span>
          </div>
          <button
            v-if="listType !== 'picture'"
            type="button"
            class="nd-upload__remove"
            aria-label="remove"
            :disabled="disabled"
            @click="remove(file)"
          >
            <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
              <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.6" fill="none" />
            </svg>
          </button>
          <div v-if="listType !== 'picture'" class="nd-upload__bar">
            <i :style="{ width: file.percentage + '%' }" />
          </div>
          <div v-else class="nd-upload__thumb-ops">
            <button
              type="button"
              class="nd-upload__thumb-op"
              aria-label="remove"
              :disabled="disabled"
              @click="remove(file)"
            >
              ×
            </button>
          </div>
        </slot>
      </li>
    </ul>

    <Teleport to="body">
      <Transition name="nd-fade">
        <div
          v-if="previewing"
          class="nd-upload__preview"
          :style="{ zIndex: previewZ }"
          @click.self="closePreview"
        >
          <img :src="previewSrc" alt="preview" />
          <button type="button" class="nd-upload__preview-close" aria-label="close" @click="closePreview">
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
              <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.6" fill="none" />
            </svg>
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.nd-upload {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  font-family: var(--nd-font);
  font-size: 12px;
  color: var(--nd-text);
}

.nd-upload__trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  align-self: flex-start;
  min-height: var(--nd-control-h);
  padding: 0 14px;
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.08);
  border: 1px dashed rgba(0, 240, 255, 0.45);
  cursor: pointer;
  user-select: none;
  transition: var(--nd-transition);
}
.nd-upload__trigger:hover {
  background: rgba(0, 240, 255, 0.16);
  box-shadow: 0 0 14px rgba(0, 240, 255, 0.25);
}
.nd-upload__trigger.is-drag {
  align-self: stretch;
  flex-direction: column;
  min-height: 120px;
  background: rgba(2, 6, 14, 0.6);
  border-color: rgba(0, 240, 255, 0.35);
}
.nd-upload__trigger.is-dragover {
  color: var(--nd-magenta);
  border-color: var(--nd-magenta);
  background: rgba(255, 43, 214, 0.1);
  box-shadow: inset 0 0 30px rgba(255, 43, 214, 0.2);
}
.nd-upload.is-disabled .nd-upload__trigger {
  opacity: 0.45;
  cursor: not-allowed;
}
.nd-upload__icon {
  font-size: 18px;
  line-height: 1;
}
.nd-upload__tip {
  font-size: 11px;
  color: var(--nd-text-3);
}

.nd-upload__list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* ---- text 列表 ---- */
.nd-upload__item {
  position: relative;
}
.nd-upload--text .nd-upload__item {
  flex: 1 1 100%;
  max-width: 100%;
  padding: 8px 32px 10px 10px;
  background: rgba(2, 6, 14, 0.72);
  border: 1px solid var(--nd-line);
  transition: border-color var(--nd-transition);
}
.nd-upload--text .nd-upload__item:hover {
  border-color: rgba(0, 240, 255, 0.45);
}
.nd-upload__row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.nd-upload__name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.nd-upload__size {
  flex-shrink: 0;
  color: var(--nd-text-3);
  font-size: 11px;
}
.nd-upload__status {
  flex-shrink: 0;
  min-width: 96px;
  text-align: right;
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--nd-text-3);
}
.is-uploading .nd-upload__status {
  color: var(--nd-amber);
}
.is-success .nd-upload__status {
  color: var(--nd-lime);
}
.is-error .nd-upload__status {
  color: var(--nd-red);
}
.is-error {
  border-color: rgba(var(--nd-red-rgb), 0.6);
}
.nd-upload__bar {
  height: 2px;
  margin-top: 6px;
  background: rgba(0, 240, 255, 0.1);
  overflow: hidden;
}
.nd-upload__bar i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, rgba(255, 43, 214, 0.75), var(--nd-cyan));
  box-shadow: 0 0 8px rgba(0, 240, 255, 0.6);
  transition: width 0.2s linear;
}
.is-success .nd-upload__bar i {
  background: var(--nd-lime);
}
.is-error .nd-upload__bar i {
  background: var(--nd-red);
}

.nd-upload__remove,
.nd-upload__thumb-op {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--nd-text-3);
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  transition: var(--nd-transition);
}
.nd-upload__remove {
  position: absolute;
  right: 8px;
  top: 50%;
  width: 18px;
  height: 18px;
  transform: translateY(-50%);
}
.nd-upload__remove:hover,
.nd-upload__thumb-op:hover {
  color: var(--nd-red);
}
.nd-upload__remove:disabled,
.nd-upload__thumb-op:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

/* ---- picture 列表 ---- */
.nd-upload--picture .nd-upload__item {
  width: 88px;
  height: 88px;
  border: 1px solid var(--nd-line);
  background: rgba(2, 6, 14, 0.72);
}
.nd-upload__thumb {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
}
.nd-upload__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.nd-upload__thumb-ext {
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--nd-text-3);
}
.nd-upload__thumb-mask {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: var(--nd-cyan);
  background: rgba(2, 4, 9, 0.7);
}
.is-error .nd-upload__thumb-ext,
.is-error .nd-upload__thumb-mask {
  color: var(--nd-red);
}
.nd-upload__thumb-ops {
  position: absolute;
  right: 2px;
  top: 2px;
}
.nd-upload__thumb-op {
  width: 18px;
  height: 18px;
  background: rgba(2, 4, 9, 0.75);
}

.nd-fade-enter-active,
.nd-fade-leave-active {
  transition: opacity 0.2s ease;
}
.nd-fade-enter-from,
.nd-fade-leave-to {
  opacity: 0;
}

/* ---- 图片预览 ---- */
.nd-upload__preview {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--nd-mask);
  backdrop-filter: blur(4px);
}
.nd-upload__preview img {
  max-width: 92vw;
  max-height: 92vh;
  border: 1px solid rgba(0, 240, 255, 0.45);
  box-shadow: 0 0 40px rgba(0, 240, 255, 0.25);
}
.nd-upload__preview-close {
  position: absolute;
  right: 20px;
  top: 20px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--nd-line);
  background: var(--nd-panel);
  color: var(--nd-text-2);
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-upload__preview-close:hover {
  color: #ffffff;
  border-color: var(--nd-red);
}
</style>
