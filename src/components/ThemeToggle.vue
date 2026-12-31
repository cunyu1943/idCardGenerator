<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-label="`切换主题模式，当前：${current.label}`"
    :title="`当前：${current.label}，点击切换为${next.label}`"
    @click="cycleThemeMode"
  >
    <svg v-if="mode === 'light'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.4v2.2M12 19.4v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.4 12h2.2M19.4 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    </svg>
    <svg v-else-if="mode === 'dark'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" />
    </svg>
    <span class="theme-toggle-label">{{ current.shortLabel }}</span>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useThemeMode } from '../composables/useThemeMode.js'

const { mode, modes, cycleThemeMode } = useThemeMode()

const current = computed(() => modes.find((m) => m.value === mode.value) || modes[2])
const next = computed(() => modes[(modes.indexOf(current.value) + 1) % modes.length])
</script>
