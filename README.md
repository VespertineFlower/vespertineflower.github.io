# Vespertine · 学习札记

使用 **Hugo + PaperMod + GitHub Pages** 的中文个人学术与技术博客。单栏排版、系统字体、星空壁纸与深蓝淡紫配色，支持深浅色切换、全文搜索、标签、归档、RSS、代码高亮与复制、LaTeX 公式。

默认正式地址：**https://vespertineflower.github.io/**。需要完成下方 GitHub 配置后才会上线。

## 本地预览

安装 [Git](https://git-scm.com/) 和 [Hugo Extended 0.172.1](https://github.com/gohugoio/hugo/releases/tag/v0.172.1)，确保 `hugo version` 可运行。CI 固定使用同一版本，不需要 Node.js、npm、Go 或 Sass。

首次克隆时带上主题子模块（把仓库地址换成实际地址）：

```sh
git clone --recurse-submodules https://github.com/VespertineFlower/VespertineFlower.github.io.git
cd VespertineFlower.github.io
hugo server -D
```

如果已经在现有工作目录内：

```sh
git submodule update --init --recursive
hugo server -D
```

打开终端显示的地址，通常为 http://localhost:1313/。`-D` 包含草稿；`Ctrl+C` 停止预览。预览只绑定本机。

生产构建与 CI 相同：

```sh
hugo --gc --minify --panicOnWarning
```

输出位于 `public/`，已被 Git 忽略，不需要手工提交它。

## 创建文章

所有文章放在 `content/posts/` 下；目录即栏目，不必重复添加分类字段：

| 栏目 | 路径 |
| --- | --- |
| 备考日记 | `content/posts/diary/` |
| 数学 | `content/posts/math/` |
| 计算机科学 | `content/posts/cs/` |
| Codeforces | `content/posts/codeforces/` |
| Kaggle | `content/posts/kaggle/` |
| 科研笔记 | `content/posts/research/` |
| 个人随笔 | `content/posts/essays/` |
| 友链 | 编辑 `content/links.md` |

创建普通文章：

```sh
hugo new content posts/math/my-first-note.md
```

创建 Codeforces 题解或 Kaggle 实验笔记：

```sh
hugo new content posts/codeforces/my-solution.md
hugo new content posts/kaggle/my-experiment.md
```

每日备考记录使用 [Markdown 模板](archetypes/diary.md)：

```sh
hugo new content --kind diary posts/diary/2026-12-12.md
```

将日期换为当天。模板按执行时的时间生成日期与标题，包含计划、学习时长、错题、理解、状态及明日安排。

Front matter 示例：

```yaml
---
title: '极限与连续'
date: 2026-12-12T09:00:00-08:00
draft: true
description: '一两句话说明本文的问题与内容。'
summary: '文章列表中展示的简短摘要。'
tags: ['数学分析', '极限']
---
```

确认正文后，将 `draft` 改为 `false` 再提交。正式构建不包含草稿和未来日期的文章；它们也不会出现在搜索、RSS 与归档中。默认时区为 `America/Los_Angeles`，如需调整，保持 `hugo.toml` 的 `timeZone` 与工作流的 `TZ` 一致。

建议填写 `summary` 作为列表摘要，尤其是含有公式或大量代码的文章，可避免自动截取造成的摘要混乱。`description` 用于页面描述和搜索引擎摘要。

建议为文件使用简短英文名、为标题使用中文，保持链接稳定。每篇文章可以用独立目录保存图片：

```text
content/posts/research/my-paper/
├── index.md
└── figure.png
```

在正文写 `![图片说明](figure.png)` 即可。

仓库提供七篇明确标注的示例文章，分别展示日记、公式、代码、Codeforces 题解结构、Kaggle 实验记录、论文阅读与随笔。开始写作后可以删除这些示例文件；保留各栏目 `_index.md`。同时更新 `content/about.md` 中的示例说明。

## Markdown、公式与代码

支持标题、表格、任务列表、引用与脚注。代码块写明语言名即可高亮，例如：

````markdown
```python
print("Hello, research.")
```
````

行内公式使用 `$a_n \to L$` 或 `\(a_n \to L\)`；独立公式使用：

```latex
$$
\int_0^1 x^2\,dx = \frac{1}{3}
$$
```

也支持 `\[ ... \]`。Hugo 内置 KaTeX 在构建时转换为原生 MathML，页面无需数学脚本、CDN 或额外字体。推荐使用支持 MathML 的现代浏览器；不支持完整 TeX 宏包。公式语法错误会使构建失败，以便在发布前发现问题。正文中的货币美元符号建议写为 `&#36;`，或放进代码行内，避免与公式分隔符混淆。

搜索使用 PaperMod 随主题附带的本地 Fuse.js，索引由 Hugo 生成，不连接外部搜索服务。支持中文标题与正文关键词。顶栏可以切换深浅色，偏好保存在当前浏览器中。

全站 RSS：`/index.xml`；单独栏目也有订阅，例如 `/posts/diary/index.xml`。每份 RSS 最多输出最近 30 篇文章，包含全文。

## GitHub Pages 自动部署

推荐使用用户主页仓库 **`VespertineFlower.github.io`**，与当前 `baseURL` 一致。

1. 在 GitHub 创建该名称的公开空仓库，不初始化 README，避免与本地文件冲突。
2. 在本地项目目录提交源码并推送：

   ```sh
   git add .
   git commit -m "Build academic blog with Hugo and PaperMod"
   git branch -M main
   git remote add origin https://github.com/VespertineFlower/VespertineFlower.github.io.git
   git push -u origin main
   ```

   如果已有 `origin`，使用 `git remote -v` 确认地址，不要重复添加。

3. 在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。
4. 打开 **Actions → Build and deploy Hugo**，确认工作流运行成功。必要时在该工作流页面点击 **Run workflow** 手动重跑。
5. 访问 https://vespertineflower.github.io/。首次部署可能需要等待片刻。

配置文件：[`.github/workflows/pages.yml`](.github/workflows/pages.yml)。推送到 `main` 或 `master` 时构建，仅默认分支发布；PR 仅执行构建检查。下载 Hugo 后校验官方 SHA-256 清单，递归检出固定主题版本，构建并上传 Pages artifact，由 GitHub 官方 Actions 发布。无需 PAT、部署密钥、`gh-pages` 分支或本地构建提交。

如果使用名为 `blog` 的项目仓库，将 `hugo.toml` 中 `baseURL` 改为 `https://vespertineflower.github.io/blog/`，同时修改 `content/links.md` 中的站点地址，再部署。菜单、栏目和 RSS 内链均使用 Hugo 生成的路径，支持子路径。

## 壁纸、小图标与音乐

壁纸为站主提供的《星空的记忆》，源文件保存在 `assets/images/starry-memory.png`。Hugo 自动生成桌面与手机使用的 WebP 图片，不需要额外图片处理工具。正文使用半透明阅读底色，深浅模式各自配置对比度，没有闪烁星点或视差动画。

替换壁纸：将图片放入 `assets/images/`，修改 `hugo.toml` 的 `[params.appearance] wallpaper`。设为 `''` 可以恢复无壁纸的素色布局。壁纸样式在 `assets/css/wallpaper.css`。

首页栏目图标与音乐图标是内联 SVG，位于 `layouts/_partials/note_icon.html`；品牌星标在 `params.label.iconSVG`。无需图标库或外部字体。

首页社交链接统一在 `hugo.toml` 的 `[[params.socialIcons]]` 中维护，包含 GitHub 和 RSS，`title` 为显示文字。Codeforces 与 Kaggle 是站内文章栏目，在上方栏目区显示，文章同样参与搜索、归档、标签和 RSS。

音乐角落已接入站主提供的《星空に誓う · 忍》，文件为 `static/audio/starry-sky.mp3`。默认不自动播放、不预加载音频，读者展开后手动播放。替换本地曲目：

1. 将你有权发布的音频放入 `static/audio/`，例如 `evening.mp3`。
2. 修改 `hugo.toml`：

   ```toml
   [params.music]
     enabled = true
     title = '曲目名称'
     src = 'audio/evening.mp3'
   ```

3. 页面左下角的音乐浮窗支持播放、暂停、进度、静音与音量；音频按需加载。进度和音量滑块支持键盘方向键。站内点击文章、栏目、归档、搜索，以及浏览器前进、后退时，音乐持续播放，进度、音量和展开状态保留。

播放器使用本地 `assets/js/music-player.js`，无需第三方依赖；音频元素放在文章阅读区之外，`assets/js/site-navigation.js` 仅替换阅读区，`assets/js/fastsearch.js` 负责搜索页的重新初始化。JavaScript 不可用时回退到浏览器原生控件和普通页面跳转。样式位于 `assets/css/extended/details.css`。

刷新页面、打开新标签页或离开本站会重新加载页面，音乐需要再次手动播放。站内请求失败时会回退到普通页面加载。主题页脚的少量交互由本地 `layouts/_partials/footer.html` 与导航脚本维护；升级主题时检查搜索、代码复制、目录和主题切换。

将 `enabled` 设为 `false` 隐藏音乐角落。配置的音频不存在时构建会报错，避免发布失效的播放器。音乐角落没有添加外部音乐平台、自动播放或跟踪脚本。

## 日常维护

- 站名、简介、导航、主题默认模式：`hugo.toml`。
- 首页排版：`layouts/_partials/home_info.html`。
- 配色、字体、间距：`assets/css/extended/academic.css`。
- 关于、友链、栏目导航：`content/about.md`、`content/links.md`、`content/topics.md`。
- 标签：文章 front matter 的 `tags`，无需单独维护索引。
- 增加栏目：在 `content/posts/` 新建目录和 `_index.md`，设置标题、描述与 `weight`；首页自动列出，再更新栏目页。

PaperMod 以 Git 子模块固定在具体提交，不直接改动主题源码。主题升级是一次主动维护操作：

```sh
git -C themes/PaperMod fetch origin
git -C themes/PaperMod checkout <经过检查的提交或标签>
hugo --gc --minify --panicOnWarning
git add themes/PaperMod
git commit -m "Update PaperMod theme"
```

升级 Hugo 时同时更新本地版本和工作流中的 `HUGO_VERSION`，并重新检查搜索、公式和深浅色样式。

## 常见问题

- **提示找不到 PaperMod**：执行 `git submodule update --init --recursive`。
- **文章未显示**：检查 `draft` 和 `date`；本地用 `hugo server -D` 预览草稿。
- **搜索无结果**：通过 `hugo server` 访问，不要直接打开 HTML 文件；确认已生成 `public/index.json`。
- **页面样式丢失 / 路径 404**：确认 `baseURL` 与实际仓库地址一致，项目站必须包含仓库名子路径和末尾 `/`。
- **部署失败**：检查 Pages 的 Source 是 GitHub Actions，并阅读 Actions 中失败步骤的日志。

## 参考与许可

阅读布局参考 [Umbrella Coffee](https://rubatotree.github.io/blog/)，未复制其文章。主题使用 [PaperMod](https://github.com/adityatelange/hugo-PaperMod)，其 MIT 许可证保留在主题子模块中。公式渲染与发布流程参考 [Hugo ToMath 文档](https://gohugo.io/functions/transform/tomath/)及 [GitHub Pages 部署文档](https://gohugo.io/host-and-deploy/deploy-to-github-pages/)。原创文章的授权方式由站主另行决定。
