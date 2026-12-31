/* ==========================================================================
   站点个性化配置（顶部 GitHub 图标与页脚相关链接）
   修改本文件后重新执行 `pnpm build`（或等待 GitHub Actions 自动构建）即可生效。
   ========================================================================== */
export const siteConfig = {
  /**
   * 顶部右上角 GitHub 图标
   * - enabled: 是否显示（设为 false 可隐藏）
   * - url: 点击后跳转的项目仓库地址
   * - label: 图标的无障碍说明与悬停提示文字
   * - openInNewTab: 是否在新标签页打开
   */
  github: {
    enabled: true,
    url: 'https://github.com/cunyu1943/idCardGenerator',
    label: '在 GitHub 查看项目源码',
    openInNewTab: true,
  },

  /**
   * 额外相关链接（可选）：统一显示在页面底部，按需增删
   * 示例：
   * links: [
   *   { label: '问题反馈', url: 'https://github.com/cunyu1943/idCardGenerator/issues' },
   *   { label: '部署说明', url: 'https://github.com/cunyu1943/idCardGenerator#部署到-github-pages' },
   * ],
   */
  links: [],
}
