# 身份证测试图片生成器（idCardGenerator）

> **仅供测试演示 · 非真实证件。** 本项目生成的图片仅用于软件测试、演示与排版验证：姓名、住址、身份证号等均为按规则随机生成的虚构数据，不涉及任何真实个人信息，不得用于真实证件或任何违法违规用途。

一个**纯前端**的测试用身份证正反面图片生成器：无需后端，所有数据生成、校验与 Canvas 绘制逻辑都在浏览器本地完成，不采集、不上传任何数据；构建产物为纯静态文件，可直接部署到 GitHub Pages。

技术栈：**pnpm + Vue 3 + Naive UI + Vite + Canvas 2D**（批量打包使用 JSZip）。

项目仓库：<https://github.com/cunyu1943/idCardGenerator> · 开源协议：[MIT License](LICENSE)（Copyright © 2026 村雨遥）

---

## 功能一览

- **默认自动生成测试数据**：打开页面即载入一条符合规则的随机数据（姓名、性别、民族、出生日期、住址、身份证号、签发机关、有效期限）。
- **随机年龄区间**：可自定义随机生成的最小 / 最大年龄（默认 18~60 岁，范围 0~120 岁），单条随机与批量随机共享同一设置；最小年龄大于最大年龄时自动交换，「信息」页与「批量」页均可修改。
- **信息输入与联动校验**：姓名、性别、民族、出生日期、住址、身份证号、签发机关、签发日期、有效期截止日期均可编辑。
- **身份证编码规则**：校验地址码、出生日期码、顺序码（奇男偶女）与第 18 位校验码（ISO 7064:1983 MOD 11-2），不合法时禁止导出并给出具体原因。修改性别 / 出生日期会自动重建身份证号；粘贴合法身份证号会自动同步性别、出生日期、签发机关与有效期。
- **正反面配套**：反面「签发机关 + 有效期限」由地区码与出生日期 / 签发日期自动推导，并保证自动生成的卡片在当前日期仍处于有效期内；支持 5 年 / 10 年 / 20 年 / 长期四种规则及手动覆盖（偏离规则时给出警告）。
- **正反面独立预览与导出**：正反面同屏实时预览；支持分别下载或一键下载正反两面。
- **反面参考样式**：使用给定参考图作为底图（已抹除原「签发机关 / 有效期限」文字），仅按参考位置重绘签发机关与有效期限，文字过长时自动缩小字号适配。
- **默认头像区分男 / 女**：内置男士、女士两张默认头像；支持「跟随性别 / 固定男 / 固定女 / 自定义上传」四种模式，自定义照片仅在本机内存中处理。
- **自定义样式**：5 套卡片主题 + 自定义背景渐变 / 底纹色 / 标签色、底纹强度、圆角、字体（黑体 / 雅黑 / 宋体 / 楷体 / 圆体 / 等线 / 系统默认，均为系统字体、无需联网）、水印开关。
- **自定义尺寸与格式**：导出清晰度 1x（856×540）～ 4x（3424×2160），PNG / JPEG。
- **一键随机批量数据**：一次生成 6 / 12 / 24 条不重复的随机记录，卡片缩略图预览，可单条「载入编辑」、单独导出正面 / 反面，或打包为 ZIP 批量导出全部正反面图片。
- **主题模式**：单个按钮循环切换明亮 / 黑暗 / 跟随系统三种模式（按钮上显示当前模式图标与文字），偏好保存在 `localStorage`，刷新后保持；跟随系统时实时响应系统深浅色变化；首屏由内联脚本提前设定主题，避免闪白。
- **GitHub 入口与可配置链接**：主页右上角固定显示主题切换按钮与 GitHub 图标按钮（指向 `https://github.com/cunyu1943/idCardGenerator`），链接地址、提示文字、是否新窗口打开，以及页脚附加链接均在 `src/config/site.js` 中配置。
- **界面简洁、响应式**：桌面端左表单（460px）右预览，左右面板顶部与底部边缘对齐，预览卡片尺寸适中（约 692×437）；平板与移动端预览置顶限宽居中、正反面以分段控件切换；多断点（1240 / 768 / 480 / 380 / 340 px）适配，触控目标 ≥ 40~44 px，输入框 16 px 字号避免 iOS 自动缩放，支持安全区 `env(safe-area-inset-*)`，任何宽度下均无横向溢出。

---

## 快速开始

环境要求：Node.js ≥ 18（推荐 22）、pnpm（本地开发使用 12.4.2，仓库内 `pnpm-workspace.yaml` 已声明允许 esbuild 构建脚本）。

```bash
# 安装依赖
pnpm install

# 本地开发（默认 http://localhost:5173）
pnpm dev

# 构建静态产物到 dist/
pnpm build

# 本地预览构建产物（默认 http://localhost:4173）
pnpm preview
```

> 仓库内已包含一份构建好的 `dist/`，可直接用于部署；修改源码后请重新执行 `pnpm build`。

---

## 项目结构

```text
idCardGenerator/
├─ .github/
│  └─ workflows/deploy.yml      # GitHub Actions：自动构建并把 dist/ 推送到 gh-pages 分支
├─ public/
│  ├─ .nojekyll                 # 让 GitHub Pages 跳过 Jekyll 处理
│  └─ favicon.svg
├─ src/
│  ├─ assets/
│  │  ├─ avatar-male.png        # 默认男士头像
│  │  ├─ avatar-female.png      # 默认女士头像
│  │  └─ idcard-back-base.png   # 反面底图（参考图去除原文字后裁剪）
│  ├─ components/
│  │  ├─ GeneratorApp.vue       # 主界面：状态编排、导出 / 批量逻辑
│  │  ├─ InfoForm.vue           # 信息表单与联动校验
│  │  ├─ StylePanel.vue         # 样式设置（主题 / 底纹 / 字体 / 头像 / 导出）
│  │  ├─ BatchPanel.vue         # 批量数据列表与导出入口
│  │  ├─ ThemeToggle.vue        # 主题模式切换按钮（单按钮循环：明亮 / 黑暗 / 跟随系统）
│  │  └─ CardPreview.vue        # Canvas 实时预览组件（正 / 反两面复用）
│  ├─ composables/
│  │  ├─ useAssets.js           # 预加载默认头像与反面底图
│  │  ├─ useMediaQuery.js       # 响应式断点
│  │  └─ useThemeMode.js        # 主题模式状态、系统主题监听、持久化与 DOM 同步
│  ├─ config/
│  │  └─ site.js                # 站点配置：GitHub 仓库链接、页脚附加链接
│  ├─ constants/
│  │  ├─ regions.js             # 行政区划代码数据集（31 个省级单位 / 498 个区县）
│  │  └─ options.js             # 民族、姓氏用字、主题、字体、导出选项
│  ├─ styles/main.css           # 全局样式与响应式布局
│  ├─ utils/
│  │  ├─ date.js                # 日期计算与身份证有效期规则
│  │  ├─ idcard.js              # 身份证号校验码 / 解析 / 组建
│  │  ├─ generator.js           # 随机测试数据生成与表单校验
│  │  ├─ render.js              # 正面底纹绘制、反面文字重绘、离屏导出渲染
│  │  └─ exporter.js            # 图片下载与批量 ZIP 导出
│  ├─ App.vue                   # Naive UI 主题 / 消息 Provider（随明暗模式切换）
│  └─ main.js
├─ dist/                        # 静态构建产物（可直接部署）
├─ index.html                   # 含首屏内联主题脚本与 theme-color / color-scheme
├─ LICENSE                      # MIT 许可证原文（与仓库 main 分支 LICENSE 一致）
├─ package.json
├─ pnpm-lock.yaml
├─ pnpm-workspace.yaml
└─ vite.config.js               # base: './'，适配任意 GitHub Pages 子路径
```

---

## 站点配置（GitHub 链接 / 页脚链接）

主页右上角的 GitHub 图标与页脚附加链接都由 `src/config/site.js` 控制，当前默认指向本项目的 GitHub 仓库：

```js
// src/config/site.js
export const siteConfig = {
  github: {
    enabled: true, // 设为 false 可隐藏 GitHub 图标
    url: 'https://github.com/cunyu1943/idCardGenerator', // 项目仓库地址，可改成自己的地址
    label: '在 GitHub 查看项目源码', // 按钮 title / aria-label 提示文字
    openInNewTab: true, // 是否新窗口打开（自动附带 rel="noopener noreferrer"）
  },
  // 页脚附加链接，留空数组则不显示；每项为 { label, url, enabled? }
  links: [
    // { label: '部署说明', url: 'https://github.com/cunyu1943/idCardGenerator#部署到-github-pages' },
  ],
}
```

- 将 `github.url` 改为实际仓库地址后重新执行 `pnpm build`（或推送后由 Actions 自动构建）即可生效。
- GitHub 图标通过普通 `<a>` 链接跳转，不依赖任何第三方脚本或接口。

---

## 主题模式与移动端适配

### 主题模式

- 右上角只有一个主题切换按钮，点击按 **自动 → 明亮 → 黑暗 → 自动** 循环切换；按钮上同时显示当前模式的图标与文字（`自动` / `明亮` / `黑暗`），悬停与读屏提示会说明当前模式与下一次切换的目标模式。
- 三种模式：**明亮**（太阳图标）/ **黑暗**（月亮图标）/ **跟随系统**（半圆图标，默认）。
- 偏好保存在 `localStorage` 的 `idcardgen-theme-mode` 键（取值 `light` / `dark` / `auto`），非法值自动回退到 `auto`。
- `auto` 模式通过 `matchMedia('(prefers-color-scheme: dark)')` 实时跟随设备系统的深浅色切换。
- 主题通过 `<html data-theme="light|dark">` 驱动整套 CSS 变量（背景、卡片、文字、边框、阴影等），同时切换 Naive UI 的 `darkTheme` 与 `themeOverrides`、`color-scheme` 以及 `<meta name="theme-color">`。
- `index.html` 内联了一小段首屏脚本，在应用挂载前读取偏好并设置 `data-theme`，避免深色用户刷新时出现白色闪屏。

### 移动端适配

- **断点**：`≤ 1240px` 单列布局，预览置顶并限制最大宽度 640px 居中；`≤ 768px` 移动端布局（头部纵向排列、控件加高、正反面切换为分段按钮）；`≤ 480px` / `≤ 380px` 进一步精简间距与字号，操作按钮整行显示；`≤ 340px` 表单双列字段改为单列。桌面端（> 1240px）为「左表单 460px + 右预览自适应」，两列高度自动拉伸一致，上下边缘对齐。
- **触控友好**：主题切换按钮高 42 px（宽约 78 px）、GitHub 图标 42×42 px、分段按钮与表单控件高 44 px、批量操作按钮 40 px；输入框与下拉框字号 16 px，避免 iOS Safari 聚焦时自动放大页面；全局 `touch-action: manipulation` 消除双击缩放延迟。
- **视口与安全区**：`viewport-fit=cover` 配合 `env(safe-area-inset-*)` 适配刘海屏与圆角屏；`-webkit-text-size-adjust: 100%` 防止横竖屏切换时字号异常。
- 偏好 `prefers-reduced-motion` 时关闭过渡动画；键盘导航提供可见的 `:focus-visible` 轮廓。

---

## 身份证信息规则说明

### 1. 18 位号码结构（GB 11643-1999）

```text
[1-6] 地址码  +  [7-14] 出生日期码  +  [15-17] 顺序码  +  [18] 校验码
示例：1 1 0 1 0 5 | 1 9 4 9 1 2 3 1 | 0 0 2 | X
```

- **地址码**：取自内置的 GB/T 2260 行政区划代码（`src/constants/regions.js`，涵盖 31 个省级行政区、498 个区县）。不在内置数据中的地址码会被判定为无效。
- **出生日期码**：必须为真实存在的日期，且不晚于今天、不早于 1900 年。
- **顺序码**：第 17 位（顺序码第 3 位）**奇数为男、偶数为女**；`000` 非法。随机生成时自动保证奇偶与性别一致；切换性别时自动调整顺序码末位并重算校验码。
- **校验码**：ISO 7064:1983 MOD 11-2
  - 权重：`7 9 10 5 8 4 2 1 6 3 7 9 10 5 8 4 2`
  - 前 17 位加权和 `mod 11`，余数 `0~10` 依次映射为 `1 0 X 9 8 7 6 5 4 3 2`

### 2. 有效期限规则（按签发时年龄）

| 签发时周岁年龄 | 有效期限 |
| --- | --- |
| 未满 16 周岁 | 5 年 |
| 16 ~ 25 周岁 | 10 年 |
| 26 ~ 45 周岁 | 20 年 |
| 46 周岁及以上 | 长期 |

- 签发日期不得早于出生日期（日期选择器同时禁用非法日期）。
- 自动生成时，在当前仍有效的日期区间内随机选取签发日期，因此生成的卡片一定处于有效期内，且常见 5 年 / 10 年 / 20 年 / 长期各种情形。
- 随机生成（单条与批量）支持自定义年龄区间：在「信息 → 随机生成设置」（位于出生日期上方）或「批量」页设置最小 / 最大年龄（默认 18~60，0~120 岁），出生日期会在该区间内均匀随机；若最小年龄大于最大年龄，生成时自动交换并回写输入框。例如设为 6~14 岁会生成 5 年有效期，设为 46~60 岁会生成长期有效。
- **正反面配套联动**：
  - 修改性别 → 自动同步身份证号顺序码与校验码；
  - 修改出生日期 → 自动重建身份证号出生日期码，并按规则重算有效期限；
  - 修改签发日期 → 按签发时年龄重算有效期限；
  - 粘贴合法身份证号 → 自动同步性别、出生日期；地区码变化时同步签发机关（若住址仍为旧地区自动生成的虚构住址，也一并更换）；
  - 手动修改截止日期 / 长期开关 → 允许，但偏离规则时在表单内提示警告；
  - 仅当存在**阻断性错误**（身份证号无效、姓名为空、日期非法等）时禁用导出。

### 3. 反面「签发机关」生成规则

- 直辖市（北京 / 天津 / 上海 / 重庆）：`{市}公安局{区}分局`，如 `上海市公安局徐汇分局`（与参考图一致，区名去掉“区”字）。
- 其他城市：`{市}公安局{区}分局`，如 `杭州市公安局西湖区分局`。
- 签发机关可手动修改；同一地区内输入新的合法身份证号不会覆盖手动值，点击「按地区重置」可恢复自动值。

### 4. 反面底图处理

- 以需求提供的反面参考图为底图：先对原「签发机关」与「有效期限」两行文字区域做修补抹除，再裁剪卡片主体作为 `src/assets/idcard-back-base.png`。
- 绘制反面时按参考图中两行文字的位置、字号、颜色重绘标签与动态值（`src/utils/render.js` 中 `BACK_LAYOUT` 由原图像素坐标换算），因此**只替换签发机关与有效期限**，其余元素保持不变。
- 签发机关过长时自动缩小字号以落在参考行宽内；有效期限格式为 `YYYY.MM.DD-YYYY.MM.DD` 或 `YYYY.MM.DD-长期`。

---

## 样式与导出

- **主题**：经典蓝、青瓷绿、暖米白、丁香紫、樱粉，以及自定义渐变背景（起始色 / 结束色 / 底纹主色 / 标签文字色）。
- **底纹**：正弦波纹、团花同心椭圆、放射弧线、细斜线与远山剪影均由 Canvas 程序化绘制，可调强度；正面为程序化背景，反面固定使用参考底图。
- **水印**：默认开启「仅供测试 / 非真实证件 · 仅用于测试演示」斜向水印，可关闭。
- **字体**：黑体（默认） / 微软雅黑 / 宋体 / 楷体 / 圆体 / 等线 / 系统默认，使用系统字体栈，正反面同步生效。
- **头像**：「跟随性别」（默认，男 → 男士头像，女 → 女士头像）/ 固定男 / 固定女 / 自定义上传；建议 3:4 竖版证件照。
- **导出**：清晰度 1x~4x（856×540 ~ 3424×2160），格式 PNG（圆角外透明）或 JPEG（质量 92%，圆角外白色）；文件名为 `身份证测试_正面|反面_姓名_号码.png|jpg`。
- **批量导出 ZIP**：打包为 `身份证测试图片_N人_YYYYMMDD.zip`，内含每人正面、反面各一张，命名带序号（如 `01_身份证测试_正面_张三_110101....png`）。
- **提示**：浏览器可能会对“连续下载多个文件”弹出权限提示，请选择“允许”；若「下载正反两面」的第二次下载被拦截，可分别点击「下载正面」「下载反面」。

---

## 部署到 GitHub Pages

页面使用相对路径构建（`vite.config.js` 中 `base: './'`），因此无论仓库叫 `idCardGenerator` 还是其他名字，部署在 `https://<用户名>.github.io/<仓库名>/` 下都可直接访问。

### 方式一：GitHub Actions 自动部署到 `gh-pages` 分支（推荐）

`.github/workflows/deploy.yml` 已配置为在每次推送到 `main` 分支时自动构建，并把 `dist/` 内容推送到 `gh-pages` 分支，也支持在 Actions 页面手动触发：

1. 将本项目推送到 GitHub 仓库（默认分支 `main`）。
2. 首次运行工作流后，仓库会自动创建（或更新）`gh-pages` 分支；打开 **Settings → Pages**，把 **Build and deployment → Source** 设为 **Deploy from a branch**，分支选 **`gh-pages`**、目录选 **`/ (root)`** 并保存。
3. 之后每次推送到 `main`，工作流自动执行：检出代码 → 安装 pnpm 12.4.2 与 Node 22 → `pnpm install --frozen-lockfile` → `pnpm build` → 用 `JamesIves/github-pages-deploy-action@v4` 将 `dist/` 覆盖推送到 `gh-pages` 分支（`clean: true` 会清理旧文件）；也可以在 **Actions** 页手动触发 `workflow_dispatch`。
4. 部署完成后访问 `https://<用户名>.github.io/<仓库名>/`（本项目为 `https://cunyu1943.github.io/idCardGenerator/`），或在 **Settings → Pages** 查看访问地址。

工作流关键配置：

```yaml
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: write # 推送 gh-pages 分支需要写权限
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build-and-deploy:
    steps:
      # checkout → pnpm 12.4.2 / Node 22 → pnpm install --frozen-lockfile → pnpm build
      - uses: JamesIves/github-pages-deploy-action@v4
        with:
          branch: gh-pages
          folder: dist
          clean: true
```

- `dist/` 中已包含 `public/.nojekyll`，推送到 `gh-pages` 后可跳过 Jekyll 处理，静态资源正常访问。
- **指定部署到其他平台**：构建步骤之后产物就是 `dist/` 目录。若要部署到 Cloudflare Pages / Vercel / Netlify / 自有服务器，可保留前面的 build 步骤，将最后一步替换为对应平台的上传动作或命令（例如 `wrangler pages deploy dist`、`rsync dist/ user@host:/var/www/`），也可直接在平台侧关联仓库，设置构建命令 `pnpm build`、输出目录 `dist`。

> workflow 中固定使用 pnpm 12.4.2（与本地生成 `pnpm-lock.yaml` 的版本一致）；`pnpm-workspace.yaml` 同时声明了 `allowBuilds` 与 `onlyBuiltDependencies` 以允许 esbuild 的构建脚本。如更换 pnpm 大版本，请确认该文件被正确识别。

### 方式二：直接使用仓库内的 `dist/`

仓库已包含构建好的 `dist/`，无需再安装依赖即可部署：

- **任意静态托管**：把 `dist/` 目录内容上传到 Pages / 对象存储 / Nginx 即可（纯静态，无后端、无环境变量）。
- **gh-pages 分支**：将 `dist/` 内容发布到 `gh-pages` 分支，并在 **Settings → Pages** 选择 `Deploy from a branch` → `gh-pages` / `root`。例如：

  ```bash
  pnpm build
  # 使用 git subtree 等方式把 dist 推送到 gh-pages 分支（按需选择工具）
  ```

- **docs 目录**：将 `dist/` 重命名为 `docs/` 推送到默认分支，并在 **Settings → Pages** 选择 `main` 分支的 `/docs` 目录。

> 请保持 `dist/.nojekyll` 文件存在，避免 GitHub Pages 的 Jekyll 处理流程干扰静态资源。

---

## 浏览器兼容性

面向现代浏览器（Chrome / Edge / Firefox / Safari 近两年版本）：依赖 Canvas 2D、`canvas.toBlob`、ES Module、`ResizeObserver` 等标准能力；不依赖任何后端接口或第三方在线字体。

## 隐私与安全

- 页面为纯静态资源，**没有任何接口请求**；生成的测试数据只存在于浏览器内存中，刷新即重置。
- 上传的自定义头像通过 `FileReader` 在本地读取并绘制到 Canvas，不会离开浏览器。
- 所有姓名、住址、身份证号均由随机算法按规则虚构组合，如有雷同纯属巧合。
- 再次声明：本项目仅用于测试与演示，严禁将生成结果用于伪造证件或任何违法用途。

---

## 贡献指南

欢迎通过 Issue 与 Pull Request 参与改进：

- **问题反馈**：在 [Issues](https://github.com/cunyu1943/idCardGenerator/issues) 中描述复现步骤、预期结果与实际结果（可附浏览器版本与截图）。
- **功能建议 / Bug 修复**：Fork 仓库后从 `main` 创建特性分支（如 `feat/xxx`、`fix/xxx`），完成修改后向 `main` 提交 Pull Request，并说明改动点与验证方式。
- **代码约定**：保持纯前端实现，不引入后端接口与在线字体；新增逻辑请遵循现有的组件 / composables / utils 分层；不要提交任何真实个人信息或可用于真实证件的素材。
- **提交前自测**：执行 `pnpm install`、`pnpm build`、`pnpm preview`，确认构建通过且正反面预览、导出、批量 ZIP、主题切换与移动端布局正常；如果改动会影响构建产物，请同时更新 `dist/`。
- **协议约定**：贡献的代码默认以与本项目相同的 MIT 许可证提交与分发，提交 PR 即表示你同意相关代码按该协议发布，并保证你拥有相应内容的合法权利。

---

## 开源协议（License）

本项目采用 **MIT License** 开源，完整协议原文见仓库根目录的 [`LICENSE`](https://github.com/cunyu1943/idCardGenerator/blob/main/LICENSE) 文件。
