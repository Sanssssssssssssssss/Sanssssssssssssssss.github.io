# Personal Page 设计调研

日期：2026-09-07。范围：本地现状检查、参考网站学习、设计 skill 安装与下一轮设计提案。本文不是已完成改版的验收报告。

## 项目是什么

这是 Chang Xu 的个人作品站，主要面向招聘者、技术同行和潜在合作者，内容涵盖系统工程、FPGA、实时图像、桌面工具、AI，以及个人摄影。

- 技术栈：原生 HTML、CSS、JavaScript，无框架和构建步骤。
- 页面：`index.html` 首页，`project.html?repo=...` 通用项目详情。
- 数据：GitHub API 提供仓库信息与 README；摄影通过 `assets/photos/manifest.json` 加载。
- 素材：1 张人物照片、30 张摄影 JPG、4 个像素图标；部分摄影文件本身已经是多张照片的拼图。
- 部署：仓库已有 GitHub Pages 和 Cloudflare 部署相关配置。本次没有验证线上部署状态。
- 当前视觉：黑底网格、暖灰色圆角卡片、胶囊导航、大尺寸英文标题、中英文混排、双排自动滚动摄影。

旧文档中的“暖色编辑风格”不能完整描述当前代码。本次以代码和新截图为依据，没有把旧截图当成现状。

## 当前最影响观感的地方

| 优先顺序 | 观察与证据 | 下一轮的处理方向 |
| --- | --- | --- |
| 1 | 手机 390 × 844 下，导航约 180px 高；项目区从页面顶部约 1,957px 才开始。自我介绍、头像和五张能力卡占据了作品之前的大量空间。 | 精简介绍和导航，精选作品提前，能力融入项目说明。 |
| 2 | `styles.css:26` 起分别定义西文无衬线、衬线、等宽字体，但没有明确的中文搭配。截图中中文正文、英文术语和粗体标题呈现明显不同的笔画密度。 | 先统一中英文正文的字重、行高与回退字体，再决定是否保留展示字体。中文正文不套用西文衬线的默认回退。 |
| 3 | 能力、精选项目、其他项目、联系方式都用边框、阴影、大圆角容器。章节的展示方式相似，视觉主次不足。 | 章节使用开放排版；把容器留给真正需要边界的作品媒体或控件。通过间距和字号分层。 |
| 4 | 精选项目的截图、结构图和占位文字来自不同来源；`styles.css:580` 附近对项目图使用 `object-fit: cover`。实拍截图中 UDP 结构图左右被裁切，软件 UI 的文字很小。 | 手选项目封面。结构图完整展示，软件界面选择关键区域并提供完整图，避免自动把 README 第一张图当封面。 |
| 5 | 详情页直接把完整仓库 slug 当大标题，手机上分为多行；`script.js:634` 将 README 作为纯文本截到 8,000 字符，Markdown 标记也显示在页面上。 | 使用可读的项目名；详情先讲问题、个人工作、关键设计和已验证结果，README 作为原始资料入口。 |
| 6 | 30 张摄影文件在两个轨道中各复制一遍，生成 120 个 figure。每项统一裁成 4:5，持续反向滚动，且只有鼠标悬停暂停。 | 首页精选少量摄影，保留原图构图；采用静态图组或用户控制的浏览方式。特别注意素材自身的拼图边界。 |

定位证据：`index.html:41` 的首屏信息，`index.html:66` 的能力区，`index.html:115` 的项目区，`script.js:241` 的图片重复，`styles.css:937` 起的响应式规则。

还发现两个会削弱可信度或使用体验的细节：

- `script.js:545` 在精选项目 API 失败时用当前日期填“更新于”，会把无法核实的日期显示成今天。应显示未知或真实缓存日期。
- 项目卡片通过 `article` 和脚本模拟链接。键盘事件没有像鼠标事件那样跳过内部链接；后续应优先恢复原生链接语义，并检查 Enter、Ctrl/Command 点击和焦点表现。

以上是下一轮应处理的问题，本次没有修改页面实现。

## 参考网站：具体学什么

以下均实际打开并截取了桌面画面。判断针对当前页面，不代表对作者全部作品的评价。

| 参考 | 观察到的设计方法 | 对本项目的用法 |
| --- | --- | --- |
| [Emil Kowalski](https://emilkowal.ski/) | 窄内容列、稳定的文字尺度、简介后直接进入项目；项目名与短说明即可形成清晰层级。 | 学习信息压缩和阅读节奏，让招聘者快速理解你做过什么。 |
| [Paco Coursey](https://paco.me/) | 大量留白，链接与说明保持固定关系，多个内容栏目通过对齐而非卡片边框组织。 | 将“其他开源项目”改成清楚的作品索引，保留个人表达。 |
| [Rauno Freiberg](https://rauno.me/) | 展览式横向画面，大字和强烈的单个图形建立记忆点，下一块内容从边缘露出。 | 学习如何集中表达个性；横向展览式导航不直接套用到求职主流程。 |
| [Linear](https://linear.app/) | 单行紧凑导航、受控的标题宽度、首屏内出现真实产品界面，功能画面承担主要视觉内容。 | 精选项目以清晰的工程成果图为主角，减少外围装饰。 |

另外阅读了 Emil 的 [Developing Taste](https://emilkowal.ski/ui/developing-taste)、[Agents with Taste](https://emilkowal.ski/ui/agents-with-taste) 和 [You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations)。可落地的方法是：把喜欢的原因写成可检查的规则，并用具体交互验证它；动效应解释变化、提供反馈或承担明确的表达任务。

这轮形成的项目规则：

- 第一屏回答“是谁、做什么、看哪件作品”；至少露出精选作品的起点。
- 每个项目有真实画面、可读名称、一句话问题和可核实的结果。数据没有来源就不加。
- 正文控制阅读宽度；中文正文、英文术语和数字看起来属于同一套排版。
- 普通内容靠对齐与间距分组；圆角、边框和颜色都有具体用途。
- 默认内容可见，动效不阻挡阅读；摄影的观看速度由访客控制。
- 在手机端重新安排信息优先级，不只是把所有内容堆成单列。

## 已安装的 Skills

Star 为 2026-09-07 查询 GitHub 官方仓库 API 的快照，属于整个仓库，不是单个 skill 的独立评分。安装位置均为 `C:\Users\ROG\.codex\skills\`。

| 上游仓库 | Star 快照 | 本次安装目录 | 作用 |
| --- | ---: | --- | --- |
| [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | 174,925 | `frontend-design` | 从对象、受众和真实内容推导视觉方向。 |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 125,605 | `ui-ux-pro-max` | 本地查询配色、字体、风格、可访问性和实现建议。 |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill/tree/main/skills/redesign-skill) | 84,962 | `redesign-existing-projects` | 检查现有页面中的模板化布局、排版和交互问题。 |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | 66,137 | `impeccable` | 设计分析与精修工作流，包含排版、布局、审查等命令。 |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | 30,919 | `web-design-guidelines` | 检查原生语义、焦点、触摸、动效、图片及响应式细节。 |

另外，已有的 `frontend-design-md` 关联 [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md)，本次查询为 114,513 stars；没有重复安装。其目录脚本依赖的旧网页资源已失效，但按 slug 直接读取 Linear 的 DESIGN.md 成功。该 DESIGN.md 是第三方分析，视觉判断仍以实际网站为准。

固定安装来源 ref：

| Skill | Repo 内路径 | Ref |
| --- | --- | --- |
| impeccable | `.agents/skills/impeccable` | `dbdc470e70dbbda69f9b78ee38bc38ea1d3560b9` |
| ui-ux-pro-max | `.claude/skills/ui-ux-pro-max` | `4aad0584d92131626b16d4ff4d77f0455385013c` |
| frontend-design | `skills/frontend-design` | `41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f` |
| redesign-existing-projects | `skills/redesign-skill` | `ccbc15639c97057cbfcf32ecebc38ef716e4bb37` |
| web-design-guidelines | `skills/web-design-guidelines` | `063bee94c3f4df8453406c830b0a7df0f2860278` |

### 学习后的取舍

这些 skill 有重叠甚至相反的建议。例如，有的鼓励纹理、视差和大字，有的明确反对装饰性的动效。它们应作为按任务选用的工具。

UI/UX Pro Max 的首轮 `developer portfolio minimal photography` 查询给出了重动效、滚动叙事与纯黑方案，与本次建议方向不合，因此没有将结果写成项目设计规范。随后针对 `minimal editorial` 的明确风格查询成功返回了极简／瑞士风格资料，用于参考层级与网格规则。

Taste 的主 skill 偏 React、Tailwind 和较强动效；本次安装的是其明确支持原生 CSS 的现有项目改版 skill。对于装饰纹理、默认法律页面或惯性滚动等建议，只在项目实际需要时考虑。

后续工作建议用 `frontend-design` 定方向，用已有 `frontend-design-md` 对照参考，用 `ui-ux-pro-max` 查询具体问题，再用 `web-design-guidelines` 做检查。Impeccable 的专项流程按需要调用，不必每轮同时运行所有 skill。

### 安装验收

- 五个入口均通过官方 `quick_validate.py` 校验，使用 `python -X utf8 -B` 解决 Windows 默认编码差异。
- Impeccable 的 Windows 启动器成功启动引擎，`context --target index.html` 正确识别当前项目和页面；本次没有执行完整的多代理 critique 流程。
- UI/UX Pro Max 的设计系统和风格查询均退出成功，返回了实际数据。
- 新 skill 可在下一轮对话使用。本轮已直接读取已安装文件并验证相关入口。

## 下一版的方向提案

尚未收到视觉偏好的回复，下面是工作提案，不是已确认的设计决定。

| 方向 | 气质 | 与本项目的关系 |
| --- | --- | --- |
| A，推荐 | 克制的工程师作品集：中性浅底、清晰排版、较大的真实项目图，摄影提供色彩与个人感。 | 求职阅读顺畅，同时保留你的兴趣和审美。 |
| B | 深色作品画廊：中性深色背景、弱化边框、提高作品画面比重。 | 保留当前深色倾向，需要更完整的项目视觉素材。 |
| C | 创意展览式个人站：更强的构图、少量有辨识度的动效。 | 个性最明显，但需要更仔细控制手机端和找项目的路径。 |

A 的起始参数建议：内容最大宽度 1,200px 左右，正文 16–18px、行高 1.65 左右；手机边距 20px，导航约 56–64px；中性色背景与正文，蓝色仅用于必要的交互提示，摄影和项目画面提供其余颜色。卡片圆角 4–8px；标题不用负字距挤压中文。最终数值以中英文真实内容的浏览器画面为准。

### 具体细化顺序

1. **首屏与作品顺序**：短介绍、明确联系方式、精选项目入口；将独立能力卡片压缩或并入案例。首先交付桌面／手机两张首屏效果。
2. **一个完整案例**：先选已有真实软件界面的 Keysight 项目，完成“问题、我负责的部分、关键设计、实际结果、源码入口”。缺少的事实标为待补，后续按同一标准处理其他项目。
3. **项目封面与摄影编排**：统一封面的展示尺度而非强行统一裁切；摄影先精选约 6 张，确认原始构图和已拼接素材如何展示。
4. **状态与交互**：让首页基础内容无需等待 GitHub API；处理图片失败、链接键盘操作、真实更新日期、低动效偏好与焦点。
5. **收尾验收**：检查 390、768、1,440、1,920px，长标题、断网和减少动态效果；以实际截图和操作为准再讨论发布。

原生 HTML/CSS/JS 足以实现这些方向。目前没有引入框架、CMS、动画库或部署变更的需要。

## 本地视觉证据

截图位于 `output/playwright/design-review/`，该目录由仓库既有规则忽略，未上传外部服务。

- 当前首页：`current-desktop.png`、`current-mobile.png`
- 当前项目：`current-projects.png`、`current-detail.png`、`current-detail-mobile.png`
- 当前摄影：`current-photography.png`
- 参考网站：`reference-emil.png`、`reference-paco.png`、`reference-rauno.png`、`reference-linear.png`

检查覆盖：首页 1,440 × 1,000 和 390 × 844，项目详情的桌面和手机，项目区与摄影区的桌面画面，四个参考站桌面画面。首页手机和所测详情手机的页面宽度均为 390px，没有页面级横向滚动；这不代表所有内部元素与所有视口都已验收。另观察到本地 favicon 404，属于后续收尾事项。

本次没有修改 `index.html`、`project.html`、`styles.css` 或 `script.js`，没有提交或发布。研究用本地服务与浏览器在检查结束后关闭。
