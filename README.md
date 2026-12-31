# 身份证测试图片生成器（idCardGenerator）

> **仅供测试演示 · 非真实证件。** 生成的图片只用于软件测试、演示和排版验证：姓名、住址、身份证号等都是按规则虚构的随机数据，不涉及真实个人信息，也不要用来冒充真实证件或做任何违法违规的事。

这是一个纯前端的身份证正反面测试图片生成器。数据生成、规则校验和 Canvas 绘制全部在浏览器本地完成，没有后端，也不会上传任何数据；构建出来就是一组静态文件，放到 GitHub Pages 就能直接用。

-   技术栈：pnpm + Vue 3 + Naive UI + Vite + Canvas 2D，批量打包用 JSZip。

-   项目仓库：<https://github.com/cunyu1943/idCardGenerator>，

-   协议：[MIT License](LICENSE)

---

![](assets/preview.png)

## 一、功能一览

打开页面时会自动载入一条符合规则的测试数据。姓名、性别、民族、出生日期、住址、身份证号、签发机关、签发日期和有效期截止日期都能手动改，特性如下：

-   🌟 号码校验按 GB 11643-1999 走：地址码查内置行政区划数据，出生日期得是真实日期，不早于 1900 年、不晚于当前日期，顺序码第三位奇男偶女，第 18 位校验码按 ISO 7064:1983 MOD 11-2 计算。号码不合法时会说明原因并禁止导出。改性别或出生日期时，顺序码、出生日期码和校验码会跟着重建；粘贴一个合法的 18 位号码，页面会同步识别性别、出生日期、地区和签发机关，并按地区补全地址和有效期。

-   🌟 反面沿用提供的参考图作底图。签发机关由地区码推导，有效期限按签发时年龄推导（5 年 / 10 年 / 20 年 / 长期），自动生成的卡片一定在当前有效期内；也可以手动改截止日期或切换长期，偏离规则时表单会给警告。

-   🌟 随机生成支持设置年龄区间：默认 18~60 岁，可调范围 0~120 岁，单条随机和批量随机共用这个设置，「信息」和「批量」两个页签里都能改。最小值填得比最大值大时，生成时会自动交换。

-   🌟 正反面同屏实时预览，可以分别下载，也能一键下载两面。导出清晰度 1x（856×540）到 4x（3424×2160），格式有 PNG 和 JPEG。

-   🌟 批量生成一次可出自定义条数（单次峰值 50）互不重复的随机记录，带卡片缩略图，支持单条载入编辑、单独导出正面或反面，或者打包成 ZIP 一次导出全部图片。

-   🌟 样式方面内置 5 套卡片主题，也支持自定义背景渐变、底纹色和标签色；底纹强度、圆角和水印开关都可调；
-   🌟 字体有黑体、雅黑、宋体、楷体、圆体、等线和系统默认，全部走系统字体，不联网加载。
-   🌟 默认头像区分男女，支持跟随性别、固定男、固定女和自定义上传四种模式，上传的照片只在本机内存里处理。

-   🌟 界面按响应式做了适配：桌面端左边表单（460px）、右边预览，两栏上下边缘对齐，预览卡片约 692×437；平板和手机上预览置顶并限制最大宽度居中，正反面用分段按钮切换。断点覆盖 1240 / 768 / 480 / 380 / 340 px，触控目标不小于 40~44 px，输入框字号 16 px 避免 iOS 聚焦时放大，适配了刘海屏安全区，各个宽度下都不会横向溢出。

-   🌟 主题切换支持点击明亮、黑暗、跟随系统循环切换，按钮上直接显示当前模式的图标和文字。

-   🌟  右上角还有一个 GitHub 图标，指向项目地址，链接地址、提示文字、是否在新窗口打开，以及页脚的附加链接，支持在 `src/config/site.js` 里配置。

---

## 二、快速开始

需要 Node.js 18 及以上（建议 22）和 pnpm。本地开发用的是 pnpm 12.4.2，仓库里的 `pnpm-workspace.yaml` 已经放行了 esbuild 的构建脚本。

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

仓库里已经带了一份构建好的 `dist/`，不重新构建也能直接部署；改过源码后记得再跑一次 `pnpm build`。

---

## 三、项目结构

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

## 四、站点配置（GitHub 链接 / 页脚链接）

主页右上角的 GitHub 图标和页脚附加链接都由 `src/config/site.js` 控制，默认指向本项目的 GitHub 仓库：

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

把 `github.url` 改成实际仓库地址后，重新执行 `pnpm build`（或推送后等 Actions 自动构建）就会生效。这个图标就是个普通的 `<a>` 链接，不依赖第三方脚本或接口。

---

## 五、主题模式与移动端适配

### 5.1 主题模式

右上角只有一个切换按钮，点击按 **自动 → 明亮 → 黑暗 → 自动** 循环，按钮上直接显示当前模式的图标和文字（`自动` / `明亮` / `黑暗`），悬停提示和读屏文案会说明当前模式以及下一次要切到的模式。默认是跟随系统。

偏好保存在 `localStorage` 的 `idcardgen-theme-mode` 键里，取值只有 `light`、`dark`、`auto` 三种，读到非法值会退回 `auto`。`auto` 模式下用 `matchMedia('(prefers-color-scheme: dark)')` 实时跟随系统的深浅色切换。

实际生效的主题挂在 `<html data-theme="light|dark">` 上，整个页面的 CSS 变量（背景、面板、文字、边框、阴影等）都跟着它走，同时切换 Naive UI 的 `darkTheme` 与 `themeOverrides`、`color-scheme` 以及 `<meta name="theme-color">`。`index.html` 里有一小段内联脚本，在应用挂载前先读偏好、设好 `data-theme`，深色用户刷新时不会出现白屏闪一下。

主题色是 Vue 官方绿 `#42b883`（对应 `src/styles/main.css` 的 `--primary` 和 `src/App.vue` 的 `primaryColor`）。浅色模式下 `#42b883` 配白字的对比度只有 2.5:1，所以文字、按钮和焦点改用加深衍生色 `--primary-strong: #217653`，悬停 `#258257`、按下 `#1a5f42`、禁用 `#a6d8c1`；深色模式主色保持 `#42b883`，激活和悬停用 `#5fd3a0`，主按钮文字换成深绿黑 `#06231a`，悬停 `#5fd3a0`、按下 `#33a06f`。浅色模式的页面底色和光晕带一点淡绿；深色模式参考 Vue 官方文档的深色配色，页面底色用中性炭灰 `#1b1b1f`、面板 `#202127`、分隔线 `#2e2e32`、正文 `#dfdfd6`，绿色只留给主色、链接和激活态这些点缀，不再把整块背景染绿。

### 5.2 移动端适配

布局断点分五档：`≤ 1240px` 改成单列，预览置顶并限制最大宽度 640px 居中；`≤ 768px` 按移动端处理，头部改为纵向排列、控件加高，正反面切换改用分段按钮；`≤ 480px` 和 `≤ 380px` 继续收紧间距和字号，操作按钮整行显示；`≤ 340px` 时双列表单字段变成单列。大于 1240px 时是左边 460px 的表单加右边自适应预览，两列高度自动拉齐。

触控方面，主题切换按钮高 42 px（宽约 78 px），GitHub 图标 42×42 px，分段按钮和表单控件高 44 px，批量操作按钮 40 px；输入框和下拉框字号 16 px，iOS Safari 聚焦时不会自动放大页面；全局加了 `touch-action: manipulation`，去掉双击缩放的延迟。视口用了 `viewport-fit=cover`，配合 `env(safe-area-inset-*)` 适配刘海和圆角屏，`-webkit-text-size-adjust: 100%` 用来防止横竖屏切换时字号突变。系统开启 `prefers-reduced-motion` 时会关掉过渡动画，键盘导航有可见的 `:focus-visible` 轮廓。

---

## 六、身份证信息规则说明

### 6.1 18 位号码结构（GB 11643-1999）

```text
[1-6] 地址码  +  [7-14] 出生日期码  +  [15-17] 顺序码  +  [18] 校验码
示例：1 1 0 1 0 5 | 1 9 4 9 1 2 3 1 | 0 0 2 | X
```

地址码取自 `src/constants/regions.js` 里内置的 GB/T 2260 行政区划数据，涵盖 31 个省级行政区、498 个区县，不在数据里的地址码直接判为无效。出生日期码必须是真实存在的日期，不晚于今天，也不早于 1900 年。顺序码第 3 位（号码第 17 位）奇数为男、偶数为女，`000` 不合法；随机生成时奇偶会自动跟性别对齐，切换性别则调整顺序码末位并重算校验码。

校验码用 ISO 7064:1983 MOD 11-2：前 17 位按权重 `7 9 10 5 8 4 2 1 6 3 7 9 10 5 8 4 2` 加权求和，对 11 取余，余数 `0~10` 依次对应 `1 0 X 9 8 7 6 5 4 3 2`。

### 6.2 有效期限规则（按签发时年龄）

| 签发时周岁年龄 | 有效期限 |
| --- | --- |
| 未满 16 周岁 | 5 年 |
| 16 ~ 25 周岁 | 10 年 |
| 26 ~ 45 周岁 | 20 年 |
| 46 周岁及以上 | 长期 |

签发日期不能早于出生日期，日期选择器里也把非法日期禁掉了。自动生成时会在当前仍然有效的日期区间里随机挑一个签发日期，所以生成出来的卡片一定在有效期内，5 年、10 年、20 年和长期这几种情况都会出现。

随机生成（单条和批量）支持自定义年龄区间：在「信息」页的随机生成设置（就在出生日期上方）或「批量」页填最小、最大年龄，默认 18~60 岁，可填 0~120 岁，出生日期会在区间内均匀随机；最小值比最大值大时，生成时会自动交换并写回输入框。比如填 6~14 岁得到的是 5 年有效期，填 46~60 岁得到长期。

正反面配套联动有这么几条：

- 改性别，身份证号的顺序码和校验码跟着更新；
- 改出生日期，号码里的出生日期码重建，有效期按规则重算；
- 改签发日期，按新的签发时年龄重算有效期；
- 粘贴合法身份证号，性别和出生日期自动同步；地区码变了会同步签发机关，住址如果还是旧地区自动生成的虚构地址，也会一并换掉；
- 手动改截止日期或切换长期开关是允许的，只是偏离规则时表单里会出警告；
- 只有出现阻断性错误（号码无效、姓名空着、日期非法之类）时才会禁用导出。

### 6.3 反面「签发机关」生成规则

直辖市（北京、天津、上海、重庆）用 `{市}公安局{区}分局`，例如 `上海市公安局徐汇分局`，区名去掉「区」字，和参考图一致；其他城市用 `{市}公安局{区}分局`，例如 `杭州市公安局西湖区分局`。签发机关可以手改，同一地区内再输入新的合法号码不会覆盖手改的值，点「按地区重置」可以恢复成自动生成的结果。

### 6.4 反面底图处理

底图来自需求提供的反面参考图：先把原「签发机关」「有效期限」两行文字所在区域修补抹掉，再裁出卡片主体存成 `src/assets/idcard-back-base.png`。绘制反面时按原图中两行文字的位置、字号和颜色重绘标签和动态值（`src/utils/render.js` 里的 `BACK_LAYOUT` 由原图像素坐标换算），所以除了签发机关和有效期限，其他元素都没动。签发机关太长会自动缩小字号，塞进原来的行宽；有效期限写成 `YYYY.MM.DD-YYYY.MM.DD` 或 `YYYY.MM.DD-长期`。

---

## 七、样式与导出

卡片主题有经典蓝、青瓷绿、暖米白、丁香紫、樱粉五套，也可以自己调渐变背景（起始色、结束色、底纹主色、标签文字色）。正面的正弦波纹、团花同心椭圆、放射弧线、细斜线和远山剪影都是 Canvas 画的，强度可调；反面固定用参考底图，不参与程序化底纹。

水印默认打开，斜向写着「仅供测试 / 非真实证件 · 仅用于测试演示」，不需要可以关掉。字体有黑体（默认）、微软雅黑、宋体、楷体、圆体、等线和系统默认，取系统字体栈，正反面一起生效。头像可以选跟随性别（默认，男用男士头像、女用女士头像）、固定男、固定女或自定义上传，建议用 3:4 的竖版证件照。

导出清晰度支持 1x 到 4x（856×540 到 3424×2160），格式可选 PNG（圆角外透明）或 JPEG（质量 92%，圆角外白色），文件名是 `身份证测试_正面|反面_姓名_号码.png|jpg` 这种形式。批量导出会打包成 `身份证测试图片_N人_YYYYMMDD.zip`，里面是每个人的正面和反面，命名带序号，比如 `01_身份证测试_正面_张三_110101....png`。

连续下载多个文件时浏览器可能会弹权限提示，选「允许」就行；如果「下载正反两面」的第二次下载被拦了，分别点「下载正面」「下载反面」也能下。

---

## 八、部署到 GitHub Pages

页面按相对路径构建（`vite.config.js` 里 `base: './'`），仓库叫 `idCardGenerator` 还是别的名字都能直接访问，地址是 `https://<用户名>.github.io/<仓库名>/`。

### 8.1 方式一：GitHub Actions 自动部署到 `gh-pages` 分支（推荐）

`.github/workflows/deploy.yml` 已经配好：推到 `main` 就自动构建并把 `dist/` 推到 `gh-pages` 分支，也可以在 Actions 页面手动触发。第一次用按下面几步走：

1. 把项目推到 GitHub 仓库，默认分支为 `main`。
2. 等工作流跑完，仓库里会出现（或更新）`gh-pages` 分支。打开 **Settings → Pages**，把 **Build and deployment → Source** 选成 **Deploy from a branch**，分支选 **`gh-pages`**、目录选 **`/ (root)`**，保存。
3. 之后每次推 `main`，工作流会依次检出代码、装 pnpm 12.4.2 和 Node 22、执行 `pnpm install --frozen-lockfile` 和 `pnpm build`，再用 `JamesIves/github-pages-deploy-action@v4` 把 `dist/` 覆盖推到 `gh-pages`（`clean: true` 会顺手清掉旧文件）。想手动跑一次，到 **Actions** 页触发 `workflow_dispatch` 即可。
4. 部署完成后访问 `https://<用户名>.github.io/<仓库名>/`（本项目是 `https://cunyu1943.github.io/idCardGenerator/`），地址也能在 **Settings → Pages** 里看到。

工作流的关键配置：

```yaml
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: write # 推 gh-pages 分支需要写权限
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

`dist/` 里带着 `public/.nojekyll`，推到 `gh-pages` 后 GitHub Pages 会跳过 Jekyll 处理，静态资源不会被搅乱。

想换成别的平台（Cloudflare Pages、Vercel、Netlify 或自己的服务器）也行：构建之后的产物就是 `dist/`，保留前面的 build 步骤，把最后一步换成对应平台的上传方式或命令即可，比如 `wrangler pages deploy dist`、`rsync dist/ user@host:/var/www/`；也可以直接在平台侧关联仓库，构建命令填 `pnpm build`，输出目录填 `dist`。

> workflow 里把 pnpm 固定在了 12.4.2，和本地生成 `pnpm-lock.yaml` 的版本一致；`pnpm-workspace.yaml` 同时写了 `allowBuilds` 和 `onlyBuiltDependencies`，用来放行 esbuild 的构建脚本。以后如果升级 pnpm 大版本，留意这个文件是否还被正确识别。

### 8.2 方式二：直接使用仓库内的 `dist/`

仓库里自带构建好的 `dist/`，不装依赖也能直接部署：

- 任意静态托管都可以，把 `dist/` 里的文件传到 Pages、对象存储或 Nginx 即可，纯静态，不需要后端和环境变量；
- 想走 `gh-pages` 分支的话，自己把 `dist/` 推到 `gh-pages`，再在 **Settings → Pages** 选 `Deploy from a branch` → `gh-pages` / `root`，例如：

  ```bash
  pnpm build
  # 用 git subtree 之类的工具把 dist 推到 gh-pages 分支，工具按需选
  ```

- 也可以把 `dist/` 改名成 `docs/` 推到默认分支，再在 **Settings → Pages** 里选 `main` 分支的 `/docs` 目录。

> `dist/.nojekyll` 别删，少了它 GitHub Pages 的 Jekyll 流程可能会干扰静态资源。

---

## 九、浏览器兼容性

面向近两年的 Chrome、Edge、Firefox 和 Safari。用到了 Canvas 2D、`canvas.toBlob`、ES Module 和 `ResizeObserver` 等标准能力，不依赖后端接口，也不加载第三方在线字体。

---

## 十、隐私与安全

页面是纯静态资源，没有任何接口请求，生成的测试数据只放在浏览器内存里，刷新就重置。自定义头像用 `FileReader` 在本地读取后画到 Canvas，不会离开浏览器。姓名、住址、身份证号都是随机算法按规则拼出来的，如有雷同纯属巧合。再说明一次，这个项目只用于测试和演示，别拿生成结果去伪造证件或做任何违法的事。

---

## 十一、贡献指南

Issue 和 Pull Request 都欢迎。提问题时尽量写清复现步骤、预期结果和实际结果，附上浏览器版本或截图更好。想改代码的话，先 Fork 仓库，从 `main` 切一个特性分支（比如 `feat/xxx`、`fix/xxx`），改完向 `main` 发 PR，说明改了什么、怎么验证的。

写代码时有几点约定：保持纯前端，别引入后端接口和在线字体；新增逻辑按现有的组件、composables、utils 分层放；不要提交真实个人信息，也不要放可能被用于真实证件的素材。提交前跑一遍 `pnpm install`、`pnpm build`、`pnpm preview`，确认构建通过，正反面预览、导出、批量 ZIP、主题切换和移动端布局都正常；改动影响到构建产物的话，顺手把 `dist/` 也更新了。PR 里的代码默认按本项目的 MIT 许可证提交和分发，提交即表示你同意按这个协议发布，并确认自己对这部分内容有合法权利。

---

## 十二、开源协议（License）

本项目用 **MIT License** 开源，协议原文在仓库根目录的 [`LICENSE`](https://github.com/cunyu1943/idCardGenerator/blob/main/LICENSE) 里。
