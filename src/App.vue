<template>
  <n-config-provider
    :theme="isDark ? darkTheme : null"
    :theme-overrides="themeOverrides"
    :locale="zhCN"
    :date-locale="dateZhCN"
  >
    <n-message-provider :max="3" :duration="2400" placement="top">
      <GeneratorApp />
    </n-message-provider>
  </n-config-provider>
</template>

<script setup>
import { computed } from 'vue'
import { NConfigProvider, NMessageProvider, darkTheme, dateZhCN, zhCN } from 'naive-ui'
import GeneratorApp from './components/GeneratorApp.vue'
import { useThemeMode } from './composables/useThemeMode.js'

const { isDark } = useThemeMode()

const themeOverrides = computed(() => {
  const dark = isDark.value
  return {
    common: {
      primaryColor: dark ? '#5b8ff8' : '#2f6fed',
      primaryColorHover: dark ? '#7aa6fb' : '#4a84f3',
      primaryColorPressed: dark ? '#4478e0' : '#255bd0',
      primaryColorSuppl: dark ? '#7aa6fb' : '#4a84f3',
      infoColor: dark ? '#5b8ff8' : '#2f6fed',
      successColor: dark ? '#3fbf7f' : '#18a058',
      warningColor: dark ? '#f0a93b' : '#e08a16',
      errorColor: dark ? '#f26d85' : '#d03050',
      borderRadius: '10px',
      borderRadiusSmall: '8px',
      fontFamily:
        '"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, -apple-system, sans-serif',
    },
    Button: {
      fontWeight: '600',
    },
    Tabs: {
      tabFontWeightActive: '700',
      tabFontWeight: '500',
    },
  }
})
</script>
