<div align="center"><a name="readme-top"></a>

<img src="public/logo.svg" width="72" alt="megit logo"/>

<h1>megit</h1>

在浏览器里运行的 Git 仓库查看器。

[English](./README.md) · **简体中文** · [下载][releases-link] · [更新日志](./CHANGELOG.md) · [反馈问题][issues-link]

[![][release-shield]][release-link]
[![][ci-shield]][ci-link]
[![][downloads-shield]][releases-link]
[![][license-shield]][license-link]

</div>

带真实分支泳道的提交图、包含未提交改动的 diff、stash、暂存、搜索，还有一个内置终端。想打开多少个本地仓库都可以，每个仓库一个标签页。

它也能写：暂存 / 取消暂存 / 丢弃、提交与修改上次提交（amend）、创建和删除分支与标签、stash 的 push / pop / drop、checkout（工作区有改动时自动 stash），以及 revert、reset、cherry-pick、merge、rebase、pull 和 push。

![megit — 带分支泳道、stash 行和置顶 WIP 行的提交图](docs/graph-dark.png)

## 快速开始

需要 Node ≥ 22。安装包 1.8 MB，唯一的运行时依赖是 `ws`，没有安装脚本。

megit 不通过 npm 仓库分发，而是以安装包的形式附在每个 [GitHub Release][releases-link] 里。安装一次即可：

```bash
npm i -g https://github.com/KissFeng/megit/releases/latest/download/megit.tgz
megit
```

服务默认监听 3411 端口（用 `PORT` 环境变量修改），并自动在浏览器中打开。按 <kbd>Ctrl</kbd><kbd>C</kbd> 停止。

**关闭终端后也保持运行：**

```bash
megit start
megit stop
```

如果服务已经在运行，`start` 会重启它，让新版本生效。升级时再执行一遍同样的 `npm i -g` 命令即可，这个链接始终指向最新版本。

不安装、直接试用：`npx --package=https://github.com/KissFeng/megit/releases/latest/download/megit.tgz megit`。每个 Release 还附带带版本号的 `megit-app-<版本>.tgz`，需要固定版本时可以用它。

## 功能

### 带泳道的提交图

每个分支有自己的颜色和泳道。当前检出分支的路径画得更粗，一眼就能跟上；合并线会绕开它经过的泳道，而不是直接穿过。提交每次加载 150 条（可在设置里调整），需要时再加载更多，所以打开仓库从不需要等完整历史。

引用标签（本地分支、远程分支和 tag）在左侧单独一列，宽度可调；图形列和提交信息列也都可以拖到适合当前仓库的宽度。

### 亮色与暗色主题

用工具栏里的开关或 <kbd>⌘</kbd><kbd>⇧</kbd><kbd>0</kbd> 切换，选择会被记住。

![亮色主题下的 megit](docs/graph-light.png)

### 未提交的改动也在图里

工作区有改动时，列表顶部会固定一行 WIP，像普通节点一样连到 HEAD。点开它可以逐个文件暂存、取消暂存或丢弃，写好提交信息后直接提交。已暂存和未暂存的改动分成两个可折叠的区域，并显示数量。

![展开的 WIP 行：已暂存、未暂存两个区域和提交输入框](docs/wip-staging.png)

stash 也有自己的行，用虚线连到创建它时所在的提交，可以直接在原地 pop、删除或重命名。

### Worktree

worktree 是同一个仓库在另一个文件夹里的第二份检出，拥有自己的分支。编程智能体（Claude Code、T3 Code、Codex）就是靠它并行工作、不碰你的检出。megit 不创建 worktree，只展示你的工具已经建好的那些。

![提交图旁的 worktree 面板，列出三个 worktree 及各自改动的文件数](docs/worktrees.png)

有关联 worktree 的仓库，会在提交图旁边多出一个面板，列出每个 worktree、它所在的分支，以及实时更新的改动文件数。点击某一行，会在单独的紫色 `⎇` 标签页中打开那个 worktree。在其他 worktree 中已检出的分支，标签上会带一个 `⎇`；检出它时 megit 会提议打开对应的标签页，而不是直接失败。拖动面板边缘可以调整宽度，也可以收起成一条只显示数量的窄栏；点一行上的垃圾桶图标可以删除那个 worktree（分支会保留）。

在任意仓库里试一下：

```bash
git worktree add ../myapp-login -b fix/login   # 新文件夹、新分支
echo "// wip" >> ../myapp-login/src/app.ts     # 面板里的数量变成 1
git worktree remove --force ../myapp-login     # 或者在 megit 里点垃圾桶图标
```

### Diff

点击一个提交查看改动的文件，再点文件查看 diff。支持语法高亮、行内按词高亮、折叠的上下文可以逐段展开，每个文件还有一个“已查看”勾选框。

**统一视图：**

![带可展开折叠段的统一 diff](docs/diff-unified.png)

**分栏视图**，左右对照：

![带按词高亮的分栏 diff](docs/diff-side-by-side.png)

合并提交与它的第一个父提交做对比。图片以可视方式对比，而不是显示成一堆二进制。未跟踪的文件也能看 diff，通过 `git diff --no-index` 实现。

### 提交详情

作者和提交者不同时会分开显示，包括各自的时间——这是大多数工具藏起来的部分。改动文件列表可以在平铺路径和目录树之间切换。

![提交详情面板，显示作者、提交者和改动文件](docs/commit-detail.png)

### 搜索

<kbd>⌘</kbd><kbd>F</kbd> 打开搜索栏，边输入边筛选已经加载的行，可以匹配提交信息、作者名、邮箱、哈希前缀或引用名。这不需要发请求，图在后台刷新时结果也不会过期。<kbd>↵</kbd> 和 <kbd>⇧</kbd><kbd>↵</kbd> 在匹配项之间跳转，到头后循环回去，和你期待的搜索栏行为一致。

![提交图上方的搜索栏，显示匹配计数并选中当前匹配](docs/search.png)

如果要找的提交比已加载的行更早，点地球按钮会用同样的条件在完整历史上执行 `git log` 搜索。因为 git 对多个提交筛选条件取“与”，“信息 或 作者 或 哈希”实际上是三次搜索，合并成一个按日期排序的列表，最多 500 条结果。计数显示为 `12 of 340 · all`，被上限截断时显示 `340+`。如果匹配项在已加载范围之外，图会一直加载到那里。

### 仓库里的真终端

<kbd>⌘</kbd><kbd>J</kbd> 打开一个完整的 PTY，已经 `cd` 到当前仓库——用的是你的 shell、你的提示符、你的别名。隐藏面板或切换标签页都不会关掉它，<kbd>⌘</kbd><kbd>K</kbd> 清屏。xterm.js 是按需加载的，不打开就没有任何开销。

![提交图下方打开的终端面板，正在运行 git log](docs/terminal.png)

### Git 操作

megit 最初只是查看器，但常用操作都有：

- **工具栏**：pull（仅快进）、push、创建分支、stash 全部改动、pop 最近的 stash、撤销上次提交（soft reset，改动保留在暂存区）、在编辑器中打开仓库
- **引用标签**：checkout、在此处创建分支、重命名、删除、设置上游、merge、rebase、删除 tag、复制名称、复制 GitHub 链接
- **提交行**：checkout、cherry-pick、revert、reset（soft / mixed / hard）、复制哈希、复制 GitHub 链接
- **文件**：暂存、取消暂存、丢弃、提交、修改上次提交（提交信息、暂存的改动，或两者都改）

checkout 前会先自动 stash 有改动的工作区。危险操作都有明确标记，在没有意义的地方会被隐藏。

### 自动刷新

服务端会监听每个打开的仓库（`fs.watch`，经过过滤和防抖），通过 SSE 把变化推送到浏览器。在终端里提交后，大约一秒内提交图就会更新。

自动刷新只读取本地 git，所以别人推送的提交在 fetch 之前是看不到的。因此 <kbd>r</kbd> 键和 ⟳ 按钮会先从远程 fetch 再刷新——这是唯一能显示上游新提交、并更新 Pull/Push 角标的途径。fetch 失败（离线、没有远程）会被忽略，本地刷新照常进行。

### 设置

标签栏最右侧的齿轮打开设置：字体（内置 Ubuntu Mono、系统等宽字体或系统界面字体）、80% 到 140% 四档字号、主题、默认 diff 视图、每次加载多少条提交（100–1000，默认 150）、作者头像开关（关闭后 megit 不再为每位提交作者查询 GitHub 和 Gravatar）、工具栏编辑器按钮执行的命令（默认 `code`），以及界面语言（自动、English 或简体中文）。同一个对话框里还列出了下面所有快捷键和两个鼠标操作：双击分支标签检出该分支，右键一行打开它的操作菜单。

### 键盘快捷键

| 按键                                                     | 操作                         |
| -------------------------------------------------------- | ---------------------------- |
| <kbd>↑</kbd> <kbd>↓</kbd> <kbd>Home</kbd> <kbd>End</kbd> | 在行之间移动                 |
| <kbd>⌘</kbd><kbd>F</kbd>                                 | 搜索提交                     |
| <kbd>↵</kbd> / <kbd>⇧</kbd><kbd>↵</kbd>                  | 下一个 / 上一个匹配          |
| <kbd>r</kbd>                                             | 从远程 fetch 后刷新          |
| <kbd>⌘</kbd><kbd>J</kbd>                                 | 打开 / 关闭终端              |
| <kbd>⌘</kbd><kbd>K</kbd>                                 | 清空终端                     |
| <kbd>⌘</kbd><kbd>D</kbd>                                 | 拆分终端窗格                 |
| <kbd>⌘</kbd><kbd>⇧</kbd><kbd>0</kbd>                     | 切换主题                     |
| <kbd>⌘</kbd><kbd>↵</kbd>                                 | 提交                         |
| <kbd>Esc</kbd>                                           | 关闭搜索或菜单 / 取消编辑    |

## 平台支持

| 平台                 | 状态                                       |
| -------------------- | ------------------------------------------ |
| macOS（arm64、x64）  | 完整支持                                   |
| Windows（arm64、x64）| 未在真机上测试；自动刷新未经验证           |
| Linux                | 除内置终端外全部可用                       |

终端依赖 [node-pty](https://github.com/microsoft/node-pty)，它只为 macOS 和 Windows 提供预编译二进制。它是 `optionalDependency`：在 Linux 上安装时要么从源码编译（需要 python3 和 C++ 工具链），要么跳过；跳过时 megit 会隐藏终端按钮，其他功能不受影响。

在 Windows 上，监听器的集成测试会直接让测试进程崩溃，所以这些测试在 Windows 上被跳过，CI 也就没有覆盖自动刷新。测试套件的其他部分都会运行。如果你在 Windows 上使用 megit，欢迎反馈提交后提交图是否会自动更新——这正是我们目前无法验证的部分。

## 配置

打开的仓库列表保存在 `~/.config/megit/config.json`。只有在这里注册过的仓库才能通过 API 访问，所以让 megit 指向某个仓库始终是一个明确的操作。

## 开发

需要 Node ≥ 24 和 pnpm。这只是开发时的要求：服务端直接运行未编译的 TypeScript，而发布的安装包里是编译好的 JS，只需要 Node ≥ 22。

```bash
pnpm install
pnpm dev        # API 在 :4500，Vite 开发服务器在 :4000
```

生产构建：

```bash
pnpm build          # vite → dist/
pnpm build:server   # tsc → dist-server/（仅发布时需要）
pnpm start          # 在 http://127.0.0.1:4500 上提供 dist/ 和 API
```

端口来自 `PORT`（API，默认 3411）和 `UI_PORT`（Vite 开发服务器，默认 5173），dev / start 脚本固定为 4500 / 4000。

开发时服务端通过 Node 原生的类型剥离直接运行 TypeScript，不需要构建。但这对发布的安装包不适用，因为 Node 拒绝剥离 `node_modules` 下文件的类型，所以发布时用 `pnpm build:server` 把 `server/` 编译到 `dist-server/`。

`scripts/make-test-repo.sh` 会生成 `test-repo/`：一个用完即弃的测试仓库，包含交错的分支、合并、stash 和有改动的工作区，用于手动测试，也是上面截图的来源。加上 `--worktrees` 会在 `test-repo.worktrees/` 下额外创建两个带未提交改动的关联 worktree。

[`docs/architecture.md`](docs/architecture.md) 说明了前后端两部分如何配合，以及为什么图形布局放在一个纯函数模块里。[CONTRIBUTING.md](CONTRIBUTING.md) 介绍了开发环境和项目约定，[SECURITY.md](SECURITY.md) 说明了威胁模型。这些文档目前只有英文。

```bash
pnpm test           # vitest：解析器、泳道布局、监听器、菜单
npx tsc --noEmit    # 类型检查
```

## 许可证

[MIT](./LICENSE)

<div align="right">

[回到顶部 ↑](#readme-top)

</div>

[release-shield]: https://img.shields.io/github/v/release/KissFeng/megit?logo=github&color=CB3837
[release-link]: https://github.com/KissFeng/megit/releases/latest
[releases-link]: https://github.com/KissFeng/megit/releases
[ci-shield]: https://img.shields.io/github/actions/workflow/status/KissFeng/megit/ci.yml?branch=main&logo=github&label=CI
[ci-link]: https://github.com/KissFeng/megit/actions/workflows/ci.yml
[downloads-shield]: https://img.shields.io/github/downloads/KissFeng/megit/total?color=0A7EA4
[license-shield]: https://img.shields.io/github/license/KissFeng/megit?color=0A7EA4
[license-link]: ./LICENSE
[issues-link]: https://github.com/KissFeng/megit/issues
