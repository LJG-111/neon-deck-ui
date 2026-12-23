<script setup>
defineOptions({ name: 'NdBreadcrumb' })

defineProps({
  items: { type: Array, default: () => [] },
  separator: { type: String, default: '/' },
})
</script>

<template>
  <nav class="nd-breadcrumb" aria-label="breadcrumb">
    <slot>
      <template v-for="(item, i) in items" :key="i">
        <span v-if="i > 0" class="nd-breadcrumb__sep" aria-hidden="true">{{ separator }}</span>
        <a
          v-if="item.href"
          class="nd-breadcrumb__item is-link"
          :href="item.href"
        >{{ item.label }}</a>
        <span
          v-else
          class="nd-breadcrumb__item"
          :class="{ 'is-current': i === items.length - 1 }"
        >{{ item.label }}</span>
      </template>
    </slot>
  </nav>
</template>

<style scoped>
.nd-breadcrumb {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-family: var(--nd-font);
  font-size: 11.5px;
  letter-spacing: 0.06em;
  line-height: 1.5;
}

.nd-breadcrumb__sep {
  color: var(--nd-text-3);
  font-size: 11px;
}

.nd-breadcrumb__item {
  color: var(--nd-text-2);
  text-decoration: none;
  transition: color var(--nd-transition);
}

.nd-breadcrumb__item.is-link:hover {
  color: var(--nd-cyan);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.nd-breadcrumb__item.is-current {
  color: var(--nd-cyan);
  text-shadow: 0 0 10px rgba(0, 240, 255, 0.35);
}
</style>
