<script setup>
import {
  computed,
  inject,
  onBeforeUnmount,
  provide,
  ref,
  watch,
} from 'vue'
import { validateRule } from '../../utils'

defineOptions({ name: 'NdFormItem' })

const props = defineProps({
  prop: { type: String, default: '' },
  label: { type: String, default: '' },
  rules: { type: [Array, Object], default: () => [] },
  required: { type: Boolean, default: undefined },
  showMessage: { type: Boolean, default: true },
  labelWidth: { type: [String, Number], default: undefined },
})

const form = inject('ndForm', null)
const validateState = ref('')
const errorMessage = ref('')

function clone(v) {
  if (Array.isArray(v)) return [...v]
  if (v && typeof v === 'object') return { ...v }
  return v
}

const fieldValue = computed(() => {
  if (!form || !props.prop) return undefined
  return props.prop
    .split('.')
    .reduce((o, k) => (o == null ? undefined : o[k]), form.model)
})

const mergedRules = computed(() => {
  const formRules = form?.rules?.value?.[props.prop]
  const own = Array.isArray(props.rules)
    ? props.rules
    : props.rules
      ? [props.rules]
      : []
  const base = Array.isArray(formRules)
    ? formRules
    : formRules
      ? [formRules]
      : []
  return [...base, ...own]
})

const isRequired = computed(() => {
  if (props.required !== undefined) return props.required
  return mergedRules.value.some((r) => r && r.required)
})

const initialValue = ref()
let initialized = false
watch(
  fieldValue,
  (v) => {
    if (!initialized) {
      initialValue.value = clone(v)
      initialized = true
    }
  },
  { immediate: true },
)

async function doValidate(trigger) {
  if (!mergedRules.value.length) {
    validateState.value = 'success'
    return true
  }
  validateState.value = 'validating'
  let firstError = ''
  for (const rule of mergedRules.value) {
    if (!rule) continue
    if (trigger && rule.trigger && rule.trigger !== trigger) continue
    const msg = await validateRule(rule, fieldValue.value, form?.model)
    if (msg) {
      firstError = msg
      break
    }
  }
  if (firstError) {
    validateState.value = 'error'
    errorMessage.value = firstError
    return false
  }
  validateState.value = 'success'
  errorMessage.value = ''
  return true
}

function triggerValidate(type) {
  const applicable = mergedRules.value.filter(
    (r) => r && (!r.trigger || r.trigger === type),
  )
  if (!applicable.length) return
  doValidate(type)
}

const field = {
  prop: props.prop,
  validate: () => doValidate(),
  clearValidate() {
    validateState.value = ''
    errorMessage.value = ''
  },
  reset() {
    if (!form || !props.prop) return
    const keys = props.prop.split('.')
    let target = form.model
    for (let i = 0; i < keys.length - 1; i++) {
      target = target?.[keys[i]]
      if (target == null) return
    }
    target[keys[keys.length - 1]] = clone(initialValue.value)
    field.clearValidate()
  },
}

form?.register(field)
onBeforeUnmount(() => form?.unregister(field))

provide('ndFormItem', {
  validateState,
  errorMessage,
  onFieldChange() {
    // 已有错误时实时回校；或规则显式指定 change 触发
    const explicitChange = mergedRules.value.some(
      (r) => r && r.trigger === 'change',
    )
    if (validateState.value === 'error' || explicitChange) {
      triggerValidate('change')
    }
  },
  onFieldBlur() {
    triggerValidate('blur')
  },
})

const labelStyle = computed(() => {
  if (props.labelWidth === undefined) return null
  return {
    flexBasis:
      typeof props.labelWidth === 'number'
        ? `${props.labelWidth}px`
        : props.labelWidth,
  }
})
</script>

<template>
  <div
    class="nd-form-item"
    :class="{
      'is-error': validateState === 'error',
      'is-required': isRequired,
      'is-success': validateState === 'success',
    }"
  >
    <label
      v-if="label || $slots.label"
      class="nd-form-item__label"
      :style="labelStyle"
    >
      <slot name="label">{{ label }}</slot>
    </label>
    <div class="nd-form-item__content">
      <div class="nd-form-item__control"><slot /></div>
      <Transition name="nd-form-err">
        <div
          v-if="showMessage && validateState === 'error'"
          class="nd-form-item__error"
        >
          <span class="nd-form-item__error-mark">!</span>{{ errorMessage }}
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.nd-form-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 20px;
}

.nd-form-item__label {
  flex: 0 0 var(--nd-form-label-width, auto);
  max-width: 100%;
  padding-top: 1px;
  color: var(--nd-text-2);
  font-size: 12px;
  letter-spacing: 0.06em;
  line-height: 32px;
  text-align: right;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nd-form-item.is-required .nd-form-item__label::before {
  content: '*';
  margin-right: 4px;
  color: var(--nd-magenta);
}

.nd-form-item__content {
  flex: 1;
  min-width: 0;
}

.nd-form-item__control {
  position: relative;
}

.nd-form-item__error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  color: var(--nd-red);
  font-size: 11px;
  letter-spacing: 0.04em;
  line-height: 1.4;
}

.nd-form-item__error-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 13px;
  height: 13px;
  flex-shrink: 0;
  background: var(--nd-red);
  color: #ffffff;
  font-size: 9px;
  font-weight: 700;
}

.nd-form-err-enter-active,
.nd-form-err-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.nd-form-err-enter-from,
.nd-form-err-leave-to {
  opacity: 0;
  transform: translateY(-2px);
}
</style>
