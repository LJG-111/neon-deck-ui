<script setup>
import {
  computed,
  inject,
  onBeforeUnmount,
  reactive,
  ref,
  watch,
} from 'vue'

defineOptions({ name: 'NdTabPane' })

const props = defineProps({
  name: { type: [String, Number], required: true },
  label: { type: String, default: '' },
  disabled: Boolean,
})

const tabs = inject('ndTabs', null)
const active = computed(() => tabs?.current.value === props.name)
const rendered = ref(false)

watch(
  active,
  (v) => {
    if (v) rendered.value = true
  },
  { immediate: true },
)

const pane = reactive({
  name: props.name,
  label: props.label,
  disabled: props.disabled,
})

watch(
  () => props.label,
  (v) => {
    pane.label = v
  },
)
watch(
  () => props.disabled,
  (v) => {
    pane.disabled = v
  },
)
watch(
  () => props.name,
  (v) => {
    pane.name = v
  },
)

tabs?.addPane(pane)
onBeforeUnmount(() => tabs?.removePane(props.name))
</script>

<template>
  <div
    v-if="rendered"
    v-show="active"
    class="nd-tab-pane"
    role="tabpanel"
  >
    <slot />
  </div>
</template>

<style scoped>
.nd-tab-pane {
  color: var(--nd-text-2);
  font-family: var(--nd-font);
  font-size: 13px;
  line-height: 1.75;
  animation: nd-tab-pane-in 0.22s ease;
}

@keyframes nd-tab-pane-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
</style>
