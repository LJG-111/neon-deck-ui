import {
  onBeforeUnmount,
  onMounted,
  unref,
  watch,
} from 'vue'

let zSeed = 2000
export function nextZIndex() {
  zSeed += 1
  return zSeed
}

export function isClient() {
  return typeof window !== 'undefined'
}

/** 点击目标区域之外时触发（支持传入 ref 或 ref 数组） */
export function useClickOutside(targetRefs, handler, active) {
  const targets = Array.isArray(targetRefs) ? targetRefs : [targetRefs]
  const listener = (e) => {
    if (active && !unref(active)) return
    const inside = targets.some((t) => {
      const el = unref(t)
      return el && (el === e.target || (e.target instanceof Node && el.contains(e.target)))
    })
    if (!inside) handler(e)
  }
  onMounted(() => document.addEventListener('pointerdown', listener, true))
  onBeforeUnmount(() => document.removeEventListener('pointerdown', listener, true))
}

/** ESC 键监听 */
export function useEscape(handler, active) {
  const listener = (e) => {
    if (e.key !== 'Escape') return
    if (active && !unref(active)) return
    handler(e)
  }
  onMounted(() => document.addEventListener('keydown', listener))
  onBeforeUnmount(() => document.removeEventListener('keydown', listener))
}

/** 锁定 body 滚动（可嵌套） */
let lockCount = 0
export function useBodyLock(activeRef) {
  let locked = false
  const apply = (v) => {
    if (v && !locked) {
      locked = true
      if (lockCount === 0) document.body.style.overflow = 'hidden'
      lockCount += 1
    } else if (!v && locked) {
      locked = false
      lockCount = Math.max(0, lockCount - 1)
      if (lockCount === 0) document.body.style.overflow = ''
    }
  }
  watch(activeRef, apply, { immediate: true })
  onBeforeUnmount(() => apply(false))
}

/** 计算浮层固定定位坐标（含简单翻转与边界收敛） */
export function computePosition(trigger, float, placement = 'bottom', offset = 8) {
  if (!trigger || !float) return { left: 0, top: 0 }
  const r = trigger.getBoundingClientRect()
  const fw = float.offsetWidth
  const fh = float.offsetHeight
  const vw = window.innerWidth
  const vh = window.innerHeight
  const [side, align = 'center'] = placement.split('-')
  let left = 0
  let top = 0

  if (side === 'top' || side === 'bottom') {
    left =
      align === 'start'
        ? r.left
        : align === 'end'
          ? r.right - fw
          : r.left + r.width / 2 - fw / 2
    top = side === 'top' ? r.top - fh - offset : r.bottom + offset
    if (side === 'bottom' && top + fh > vh - 4 && r.top - fh - offset >= 4) {
      top = r.top - fh - offset
    } else if (side === 'top' && top < 4 && r.bottom + offset + fh <= vh - 4) {
      top = r.bottom + offset
    }
  } else {
    top =
      align === 'start'
        ? r.top
        : align === 'end'
          ? r.bottom - fh
          : r.top + r.height / 2 - fh / 2
    left = side === 'left' ? r.left - fw - offset : r.right + offset
    if (side === 'right' && left + fw > vw - 4) left = r.left - fw - offset
    else if (side === 'left' && left < 4) left = r.right + offset
  }

  left = Math.max(4, Math.min(left, Math.max(4, vw - fw - 4)))
  top = Math.max(4, Math.min(top, Math.max(4, vh - fh - 4)))
  return { left, top }
}

/** 规则校验工具 */
export function isEmptyValue(v) {
  return (
    v === undefined ||
    v === null ||
    v === '' ||
    (Array.isArray(v) && v.length === 0)
  )
}

export function runBuiltinRule(rule, value) {
  if (rule.required && isEmptyValue(value)) {
    return rule.message || '该字段为必填项'
  }
  if (isEmptyValue(value)) return null
  if (rule.type === 'email') {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))
    if (!ok) return rule.message || '邮箱格式不正确'
  }
  if (rule.type === 'number' && Number.isNaN(Number(value))) {
    return rule.message || '请输入数字'
  }
  if (rule.type === 'url') {
    const ok = /^https?:\/\/.+/i.test(String(value))
    if (!ok) return rule.message || '链接格式不正确'
  }
  const isNumberRule = rule.type === 'number' || typeof value === 'number'
  const size = isNumberRule
    ? Number(value)
    : Array.isArray(value) || typeof value === 'string'
      ? value.length
      : NaN
  if (rule.min !== undefined && !Number.isNaN(size) && size < rule.min) {
    return (
      rule.message ||
      (isNumberRule ? `不能小于 ${rule.min}` : `长度不能少于 ${rule.min}`)
    )
  }
  if (rule.max !== undefined && !Number.isNaN(size) && size > rule.max) {
    return (
      rule.message ||
      (isNumberRule ? `不能大于 ${rule.max}` : `长度不能超过 ${rule.max}`)
    )
  }
  if (rule.pattern && !rule.pattern.test(String(value))) {
    return rule.message || '格式不正确'
  }
  return null
}

export function validateRule(rule, value, model) {
  return new Promise((resolve) => {
    if (typeof rule.validator === 'function') {
      let settled = false
      const done = (err) => {
        if (settled) return
        settled = true
        if (!err) return resolve(null)
        resolve(
          typeof err === 'string'
            ? err
            : err.message || rule.message || '校验失败',
        )
      }
      try {
        const res = rule.validator(rule, value, done, model)
        if (res && typeof res.then === 'function') {
          res.then(
            (r) => {
              if (!settled) done(r === false ? rule.message || '校验失败' : null)
            },
            (e) => done(e || '校验失败'),
          )
        } else if (res !== undefined) {
          done(res === false ? rule.message || '校验失败' : null)
        }
      } catch (e) {
        done(e || '校验失败')
      }
      return
    }
    resolve(runBuiltinRule(rule, value))
  })
}
