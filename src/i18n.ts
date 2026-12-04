// Pure half of the language feature: no document, no localStorage, no navigator,
// so vitest can import it in its node environment. The DOM side (the stored
// preference and the useT hook) lives in settingsStore.ts.
//
// gettext-style on purpose: the English source string IS the key. Call sites stay
// readable, an untranslated string falls back to itself, and the pure modules
// (toolbar.ts, branchMenu.ts…) keep returning the English reasons their tests assert —
// the renderer translates them at the edge with t(reason).
export type Lang = 'en' | 'zh'
export type LangPref = 'auto' | Lang

// A translator as components and menu builders receive it. tEn is the identity-plus-fill
// default the pure modules use, so their English output (and tests) stay unchanged.
export type T = (en: string, params?: Record<string, string | number>) => string

export const LANG_PREFS = ['auto', 'en', 'zh'] as const

// Shown in their own language so the picker stays findable after a wrong choice.
export const LANG_NAMES: Record<Lang, string> = { en: 'English', zh: '简体中文' }

// 'auto' follows the browser; anything that isn't Chinese lands on English.
export const resolveLang = (pref: LangPref, navLang: string | undefined): Lang =>
  pref === 'auto' ? (/^zh\b/i.test(navLang ?? '') ? 'zh' : 'en') : pref

// '{n}' placeholders, filled from params. A missing param leaves its placeholder
// visible rather than printing "undefined".
export function fill(s: string, params?: Record<string, string | number>): string {
  if (!params) return s
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m))
}

export function translate(lang: Lang, en: string, params?: Record<string, string | number>): string {
  return fill(lang === 'en' ? en : ZH[en] ?? en, params)
}

export const tEn: T = (en, params) => fill(en, params)

export const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort()

// Keys are the exact English strings used at the call sites.
export const ZH: Record<string, string> = {
  // Settings dialog
  'Settings': '设置',
  'Close settings': '关闭设置',
  'Appearance': '外观',
  'Theme': '主题',
  'Text size': '文字大小',
  'Font': '字体',
  'Language': '语言',
  'Auto (follow browser)': '自动（跟随浏览器）',
  'Ubuntu Mono (bundled)': 'Ubuntu Mono（内置）',
  'System monospace': '系统等宽字体',
  'System UI': '系统界面字体',
  'Behaviour': '行为',
  'Author avatars': '作者头像',
  'Fetches author photos from GitHub and gravatar.com. Off shows initials and makes no outbound requests.':
    '从 GitHub 和 gravatar.com 获取作者头像。关闭后显示姓名首字母，且不会发出任何外部请求。',
  'Commits per load': '每次加载提交数',
  '{n} (default)': '{n}（默认）',
  'Rows fetched per request, and per “load more”. Larger pages mean fewer round-trips while scrolling, and a slower first paint on a big repository. Search matches only the commits already loaded — “Search all history” in the search bar reaches past them.':
    '每次请求以及每次“加载更多”获取的行数。数值越大，滚动时请求越少，但大型仓库的首屏会更慢。搜索只匹配已加载的提交，搜索栏里的“搜索全部历史”可以搜到更早的提交。',
  'Editor command': '编辑器命令',
  'Run by the toolbar’s editor button with the repository path appended —':
    '由工具栏的编辑器按钮运行，仓库路径会追加在命令末尾，例如',
  'Must be on the PATH of the shell that started megit.': '必须在启动 megit 的 shell 的 PATH 中。',
  'Diff view': '差异视图',
  'Unified': '合并视图',
  'Split': '左右分栏',
  'Keyboard & mouse': '键盘与鼠标',
  'Graph': '提交图',
  'Search': '搜索',
  'Terminal': '终端',
  'Commit': '提交',
  'View': '视图',
  'Dialogs': '对话框',
  'Mouse': '鼠标',
  // Shortcut labels
  'Select previous / next row': '选择上一行 / 下一行',
  'Jump to first / last row': '跳到第一行 / 最后一行',
  'Open search': '打开搜索',
  'Next match': '下一个匹配',
  'Previous match': '上一个匹配',
  'Close search': '关闭搜索',
  'Toggle terminal': '切换终端',
  'Clear terminal': '清空终端',
  'Split terminal pane': '拆分终端面板',
  'Commit, or save an edited message': '提交，或保存已编辑的提交信息',
  'Cancel message edit': '取消编辑提交信息',
  'Refresh (outside a text field)': '刷新（不在输入框内时）',
  'Toggle light / dark theme': '切换浅色 / 深色主题',
  'Close dialog': '关闭对话框',
  'Double-click': '双击',
  'Right-click': '右键',
  'Checkout the branch chip under the pointer': '检出指针下的分支标签',
  'Actions for a commit, ref chip, stash or uncommitted-changes row':
    '提交、引用标签、暂存条目或未提交更改行的操作菜单',
  // Tab bar, search bar, theme switch
  'Close {name}': '关闭 {name}',
  'Search commits': '搜索提交',
  'Search all history': '搜索全部历史',
  'Previous match (⇧⏎)': '上一个匹配（⇧⏎）',
  'Next match (⏎)': '下一个匹配（⏎）',
  'Close (Esc)': '关闭（Esc）',
  'Toggle light/dark theme (⌘⇧0)': '切换浅色/深色主题（⌘⇧0）',
  // Repo header
  'Open on GitHub': '在 GitHub 上打开',
  'Open in editor': '在编辑器中打开',
  'Fetch & refresh (r)': '拉取并刷新 (r)',
  'Fetch and refresh': '拉取并刷新',
  'Toggle terminal (⌘J)': '切换终端 (⌘J)',
  'Close diff': '关闭差异',
  // Worktrees
  'Show {n} worktrees': '显示 {n} 个工作树',
  'Hide worktrees': '隐藏工作树',
  'Worktrees': '工作树',
  'Delete worktree': '删除工作树',
  'Delete worktree {path}?': '删除工作树 {path}？',
  'Branch {name} stays.': '分支 {name} 会保留。',
  'Detached HEAD — commits on no branch remain only in the reflog.': 'HEAD 已分离，不属于任何分支的提交只会留在 reflog 中。',
  '{n} uncommitted file will be lost.': '{n} 个未提交的文件将丢失。',
  '{n} uncommitted files will be lost.': '{n} 个未提交的文件将丢失。',
  'Delete worktree failed:\n{message}': '删除工作树失败：\n{message}',
  'Abort the operation in progress?\n\nAll conflict resolutions are discarded and the repo goes back to where it was.':
    '中止正在进行的操作？\n\n所有冲突解决结果都会被丢弃，仓库将回到操作之前的状态。',
  // Toolbar
  'Pull': '拉取',
  'Push': '推送',
  'Branch': '分支',
  'Stash': '暂存',
  'Pop': '弹出',
  'Undo': '撤销',
  'Pull (fast-forward only)': '拉取（仅快进）',
  'Create a branch at HEAD': '在 HEAD 处创建分支',
  'Stash all changes': '暂存所有更改',
  'Pop the latest stash': '弹出最近一次暂存',
  'Undo last commit — keeps its changes staged': '撤销上次提交，更改保留在暂存区',
  'New branch at {hash}': '在 {hash} 处新建分支',
  'Stash message': '暂存说明',
  'Create branch': '创建分支',
  'Stash save': '保存暂存',
  'Stash pop': '弹出暂存',
  '{label} failed:\n{message}': '{label} 失败：\n{message}',
  'no remote': '没有远端',
  'no upstream — set one from the branch chip': '没有上游分支，请从分支标签设置',
  'detached HEAD — check out a branch first': 'HEAD 已分离，请先检出一个分支',
  'nothing to push': '没有可推送的内容',
  'no commits yet': '还没有提交',
  'nothing to stash': '没有可暂存的更改',
  'no stash to pop': '没有可弹出的暂存',
  'nothing to undo': '没有可撤销的内容',
  'last commit is a merge': '上一次提交是合并提交',
  'last commit is the first commit': '上一次提交是第一个提交',
  'already pushed': '已经推送过',
  // App / repo view
  'No repository open — add one with “+”': '没有打开任何仓库，点击“+”添加',
  'Try again': '重试',
  'Loading…': '加载中…',
  'Match is too deep in history to display': '匹配的提交在历史中太靠后，无法显示',
  'Worktree removed': '工作树已被删除',
  'Remove tab': '关闭标签页',
  'Retry': '重试',
  'conflicted': '有冲突',
  'staged': '已暂存',
  'unstaged': '未暂存',
  'Add': '添加',
  'Recent': '最近',
  'Search…': '搜索…',
  'open': '已打开',
  'Folders': '文件夹',
  // Commit panel
  "This commit is {reason}.\n\nRewriting it changes its sha, so the remote would need a force push — which megit won't do for you.\n\nRewrite anyway?":
    '这个提交{reason}。\n\n改写它会改变它的 sha，远端就需要强制推送，而 megit 不会替你强制推送。\n\n仍要改写吗？',
  '{label} failed: {message}': '{label}失败：{message}',
  'Delete untracked file {path}?': '删除未跟踪的文件 {path}？',
  'Discard changes to {path}?\n\nThe file goes back to its staged content.': '放弃对 {path} 的更改？\n\n文件将恢复为暂存区中的内容。',
  'This cannot be undone.': '此操作无法撤销。',
  'Discard all {n} unstaged changes?\n\nTracked files go back to their staged content and untracked files are deleted. Staged changes are kept. This cannot be undone — stash them instead to keep them.':
    '放弃全部 {n} 个未暂存的更改？\n\n已跟踪的文件会恢复为暂存区内容，未跟踪的文件会被删除，已暂存的更改保留。此操作无法撤销，想保留请改用暂存（stash）。',
  'Discard the unstaged change?\n\nTracked files go back to their staged content and untracked files are deleted. Staged changes are kept. This cannot be undone — stash them instead to keep them.':
    '放弃这个未暂存的更改？\n\n已跟踪的文件会恢复为暂存区内容，未跟踪的文件会被删除，已暂存的更改保留。此操作无法撤销，想保留请改用暂存（stash）。',
  'Stash staged changes as': '将已暂存的更改存为 stash，说明',
  'Stash unstaged changes as': '将未暂存的更改存为 stash，说明',
  'Staged changes on {branch}': '{branch} 上已暂存的更改',
  'Unstaged changes on {branch}': '{branch} 上未暂存的更改',
  'Amend failed: {message}': '修订提交失败：{message}',
  'Read last commit failed: {message}': '读取上一次提交失败：{message}',
  'Edit message failed: {message}': '编辑提交信息失败：{message}',
  'Edit stash message': '编辑 stash 说明',
  'Edit message (amends this commit)': '编辑提交信息（会修订这个提交）',
  'Edit message': '编辑提交信息',
  '⌘↵ save · esc cancel': '⌘↵ 保存 · Esc 取消',
  'Cancel': '取消',
  'Save': '保存',
  'Commit message': '提交信息',
  'Amend last commit': '修订上一次提交',
  'Amend': '修订',
  'Rewrites {hash} — its sha changes. A commit that is already pushed would need a force push.':
    '将改写 {hash}，它的 sha 会改变。已经推送的提交需要强制推送。',
  'Rewrites {hash} — its sha changes and the staged change folds in. A commit that is already pushed would need a force push.':
    '将改写 {hash}，它的 sha 会改变，并且已暂存的更改会并入。已经推送的提交需要强制推送。',
  'Rewrites {hash} — its sha changes and the {n} staged changes fold in. A commit that is already pushed would need a force push.':
    '将改写 {hash}，它的 sha 会改变，并且 {n} 个已暂存的更改会并入。已经推送的提交需要强制推送。',
  'Path': '路径',
  'Tree': '树形',
  'Staged Changes': '已暂存的更改',
  'Changes': '更改',
  'Merge Changes': '合并更改',
  'Stash staged changes': '暂存已暂存的更改（stash）',
  'Stash unstaged changes': '暂存未暂存的更改（stash）',
  'Unstage all changes': '取消暂存全部更改',
  'Stage all changes': '暂存全部更改',
  'Discard all changes': '放弃全部更改',
  'Unstage': '取消暂存',
  'Stage': '暂存',
  'Discard changes': '放弃更改',
  'Nothing staged': '没有已暂存的内容',
  'Nothing to stage': '没有可暂存的内容',
  'No conflicts': '没有冲突',
  'No changes': '没有更改',
  'authored': '创作于',
  'committed': '提交于',
  'modified': '修改',
  'added': '新增',
  'deleted': '删除',
  'renamed': '重命名',
  'Stage all': '全部暂存',
  'Unstage all': '全部取消暂存',
  'Discard': '放弃',
  // Conflict view and banner
  'Merging': '正在合并',
  'Rebasing': '正在变基',
  'Cherry-picking': '正在摘取提交',
  'Reverting': '正在回退',
  'all conflicts resolved': '所有冲突已解决',
  '{n} conflicts remaining': '还剩 {n} 个冲突',
  '{n} conflict remaining': '还剩 {n} 个冲突',
  'Abort': '中止',
  'Continue': '继续',
  'Mark resolved': '标记为已解决',
  'Keep ours': '保留我方',
  'Keep theirs': '保留对方',
  'Delete file': '删除文件',
  'Use ours': '使用我方',
  'Use theirs': '使用对方',
  'Use both': '两者都用',
  'ours': '我方',
  'theirs': '对方',
  'both': '两者',
  'took {choice}': '已采用{choice}',
  'Reset': '重置',
  '{n} of {total} resolved': '已解决 {n} / {total}',
  'File too large to resolve here ({kb} KB) — use the terminal': '文件太大，无法在这里解决（{kb} KB），请使用终端',
  'Binary file — there is nothing to merge line by line.': '二进制文件，无法逐行合并。',
  'Deleted on one side and modified on the other.': '一方删除了它，另一方修改了它。',
  'No conflict markers left in this file — it looks already resolved.': '文件里已没有冲突标记，看起来已经解决了。',
  // Diff view
  'Expand up {n} lines': '向上展开 {n} 行',
  'Expand down {n} lines': '向下展开 {n} 行',
  'Expand all': '全部展开',
  'absent': '不存在',
  'Rendered': '渲染',
  'Source': '源码',
  'Before': '之前',
  'After': '之后',
  'Diff too large ({kb} KB)': '差异太大（{kb} KB）',
  'Show anyway': '仍然显示',
  // Graph
  'now': '刚刚',
  '{n}m ago': '{n} 分钟前',
  '{n}h ago': '{n} 小时前',
  '{n}d ago': '{n} 天前',
  '{name} — double-click to checkout, right-click for actions': '{name}，双击检出，右键查看操作',
  '{name} — right-click for actions': '{name}，右键查看操作',
  'open in {path}': '在 {path} 中打开',
  'Stash {label} failed:\n{message}': 'Stash {label}失败：\n{message}',
  'pop': '弹出',
  'delete': '删除',
  'save': '保存',
  'Pop stash': '弹出 stash',
  'Delete stash': '删除 stash',
  'Delete this stash?\n\n{subject}': '删除这个 stash？\n\n{subject}',
  'Stash changes': '暂存更改（stash）',
  "'{branch}' is open in another worktree:\n{path}\n\nOpen its tab?": "'{branch}' 已在另一个工作树中打开：\n{path}\n\n切换到它的标签页吗？",
  "Local '{branch}' differs from {remote} ({ahead} ahead, {behind} behind).": "本地 '{branch}' 与 {remote} 不一致（领先 {ahead}，落后 {behind}）。",
  'OK — Reset local to {remote} (uncommitted changes go to a stash)\nCancel — keep everything as is':
    '确定：把本地重置为 {remote}（未提交的更改会先存入 stash）\n取消：保持现状',
  'Checkout failed:\n{message}': '检出失败：\n{message}',
  'Check out {hash} directly?\n\nHEAD detaches from {branch} — new commits would belong to no branch until you make one.':
    '直接检出 {hash}？\n\nHEAD 将脱离 {branch}，在你新建分支之前，新的提交不属于任何分支。',
  'its branch': '它所在的分支',
  'New tag at {hash}': '在 {hash} 处新建标签',
  'Reset {branch} to {hash} and discard changes?\n\nCommits after {hash} leave the branch (reflog keeps them). Uncommitted work goes to a stash first.':
    '将 {branch} 重置到 {hash} 并放弃更改？\n\n{hash} 之后的提交会离开该分支（reflog 里仍保留），未提交的内容会先存入 stash。',
  'Track which remote branch?': '跟踪哪个远端分支？',
  'Rename {name} to': '将 {name} 重命名为',
  'Delete branch {name}?': '删除分支 {name}？',
  '{name} is not fully merged.\n\nDelete anyway? Its commits stay reachable only through the reflog.':
    '{name} 还没有完全合并。\n\n仍要删除吗？它的提交之后只能通过 reflog 找回。',
  'Delete branch failed:\n{message}': '删除分支失败：\n{message}',
  'Delete tag {name}?\n\nThe local tag only — a tag already pushed stays on the remote.':
    '删除标签 {name}？\n\n只删除本地标签，已经推送的标签仍保留在远端。',
  '{n} uncommitted changes': '{n} 个未提交的更改',
  '{n} uncommitted change': '{n} 个未提交的更改',
  'Load more': '加载更多',
  // Menus (branchMenu.ts / commitMenu.ts) and the action labels toasts use
  'Delete tag': '删除标签',
  'Copy tag name': '复制标签名',
  'Copy GitHub link': '复制 GitHub 链接',
  'Set upstream…': '设置上游分支…',
  'Checkout': '检出',
  'Merge {ref} into {current}': '将 {ref} 合并到 {current}',
  'Rebase {current} onto {ref}': '将 {current} 变基到 {ref}',
  'Create branch here…': '在此创建分支…',
  'Rename…': '重命名…',
  'Delete branch': '删除分支',
  'Copy branch name': '复制分支名',
  'Copy remote branch name': '复制远端分支名',
  'Checkout this commit': '检出此提交',
  'Cherry-pick onto {current}': '摘取到 {current}',
  'Revert commit': '回退此提交',
  'Create tag here…': '在此创建标签…',
  'Reset {current} here, keep changes': '将 {current} 重置到此处，保留更改',
  'Reset {current} here, unstage changes': '将 {current} 重置到此处，取消暂存更改',
  'Reset {current} here, discard changes': '将 {current} 重置到此处，放弃更改',
  'Copy commit sha': '复制提交 sha',
  'Merge': '合并',
  'Rebase': '变基',
  'Rename': '重命名',
  'Cherry-pick': '摘取提交',
  'Revert': '回退',
  'Create tag': '创建标签',
  'Set upstream': '设置上游分支',
  // Terminal
  'Kill this pane': '关闭此终端面板',
  'Kill terminal pane {n}': '关闭终端面板 {n}',
  'Split terminal (⌘D)': '拆分终端 (⌘D)',
  'Split terminal': '拆分终端',
  'Close terminal (⌘J)': '关闭终端 (⌘J)',
  'Close terminal': '关闭终端',
  // Search label
  'No results': '没有结果',
  '{cur} of {len}': '{cur} / {len}',
  ' · all': ' · 全部',
  'Delete worktree {path}': '删除工作树 {path}',
}
