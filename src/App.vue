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

/*
 * 主题色：Vue 官方绿 #42b883
 * - 明亮模式：白底上 #42b883 作为文字 / 按钮底色对比度仅 2.5:1，
 *   因此控件主色取同色系加深衍生色 #217653（白字对比度 5.55:1），悬停 #258257、按下 #1a5f42；
 * - 黑暗模式：#42b883 在深色底上对比度 6.87:1，直接作为主色，按钮文字改用深绿黑 #06231a（6.66:1），
 *   悬停 #5fd3a0、按下 #33a06f 同样保持 ≥ 5:1 的可读性。
 */
const themeOverrides = computed(() => {
  const dark = isDark.value
  return {
    common: {
      primaryColor: dark ? '#42b883' : '#217653',
      primaryColorHover: dark ? '#5fd3a0' : '#258257',
      primaryColorPressed: dark ? '#33a06f' : '#1a5f42',
      primaryColorSuppl: dark ? '#5fd3a0' : '#258257',
      infoColor: dark ? '#42b883' : '#217653',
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
      colorPrimary: dark ? '#42b883' : '#217653',
      colorHoverPrimary: dark ? '#5fd3a0' : '#258257',
      colorPressedPrimary: dark ? '#33a06f' : '#1a5f42',
      colorFocusPrimary: dark ? '#5fd3a0' : '#258257',
      colorDisabledPrimary: dark ? '#2a5643' : '#a6d8c1',
      textColorPrimary: dark ? '#06231a' : '#ffffff',
      textColorHoverPrimary: dark ? '#06231a' : '#ffffff',
      textColorPressedPrimary: dark ? '#06231a' : '#ffffff',
      textColorFocusPrimary: dark ? '#06231a' : '#ffffff',
      textColorDisabledPrimary: dark ? 'rgba(230, 241, 234, 0.65)' : 'rgba(255, 255, 255, 0.9)',
    },
    Tabs: {
      tabFontWeightActive: '700',
      tabFontWeight: '500',
    },
  }
})
</script>
