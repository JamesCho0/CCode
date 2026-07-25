# 存档点机制与数据存储指南

> 本文档整理了 Roo Code 中存档点（Checkpoint）机制的设计原理、触发条件、存储路径及自定义配置，帮助理解对话历史与工作区文件两个独立维度的操作差异。

---

## 一、"恢复存档点"与"仅编辑/删除消息"的区别

### 核心概念

Roo Code 的对话框（[`CheckpointRestoreDialog.tsx`](webview-ui/src/components/chat/CheckpointRestoreDialog.tsx)）在编辑或删除消息时，如果检测到该消息之后存在存档点，会弹出三选项对话框，对应 [`common.json`](webview-ui/src/i18n/locales/zh-CN/common.json) 第75-79行的文案：

| 按钮文案            | 翻译键                    | 传入值                      | 含义                                |
| ------------------- | ------------------------- | --------------------------- | ----------------------------------- |
| 否，仅编辑/删除消息 | `editOnly` / `deleteOnly` | `restoreCheckpoint = false` | 只修改对话历史，不触碰工作区文件    |
| 是，恢复存档点      | `restoreToCheckpoint`     | `restoreCheckpoint = true`  | 用 Git 硬回滚工作区文件到存档点状态 |

### 两条路径的分叉

前端通过 [`vscode.postMessage`](webview-ui/src/App.tsx:232) 将 `restoreCheckpoint` 布尔值发送到后端，后端 [`handleDeleteMessageConfirm()`](src/core/webview/webviewMessageHandler.ts:257) 和 [`handleEditMessageConfirm()`](src/core/webview/webviewMessageHandler.ts:381) 根据该标志走不同路径：

```mermaid
flowchart TD
    A[用户点击对话框按钮] --> B{restoreCheckpoint?}
    B -->|true: 恢复存档点| C[handleCheckpointRestoreOperation]
    C --> D[checkpointRestore → git reset --hard]
    D --> E[工作区文件回滚到存档点状态]
    E --> F[删除该消息及后续所有消息]
    F --> G[重新初始化任务]
    B -->|false: 仅编辑/删除| H[messageManager.rewindToTimestamp]
    H --> I[仅删除对话历史中的消息]
    I --> J[工作区文件保持不变]
    J --> K[保存消息并更新UI]
```

### "恢复存档点"路径

调用 [`handleCheckpointRestoreOperation()`](src/core/webview/checkpointRestoreHandler.ts:26)，最终执行 Git 回滚：

```typescript
// checkpointRestoreHandler.ts:57-62
await currentCline.checkpointRestore({
	ts: messageTs,
	commitHash: checkpoint.hash,
	mode: "restore",
	operation,
})
```

核心 Git 命令在 [`ShadowCheckpointService.restoreCheckpoint()`](src/services/checkpoints/ShadowCheckpointService.ts:344)：

```typescript
// ShadowCheckpointService.ts:353-354
await this.git.clean("f", ["-d", "-f"]) // 删除未跟踪的文件和目录
await this.git.reset(["--hard", commitHash]) // 硬回滚到存档点的 commit
```

**"撤销到此存档点"就是"恢复到此存档点"**：把工作区里所有被 AI 修改过的文件强制回退到该存档点保存时的状态。

### "仅编辑/删除消息"路径

走 [`handleDeleteMessageConfirm()`](src/core/webview/webviewMessageHandler.ts:303) 的 `else` 分支：

```typescript
// webviewMessageHandler.ts:314-315
await currentCline.messageManager.rewindToTimestamp(targetMessage.ts!, { includeTargetMessage: false })
```

只操作 `clineMessages` 数组（对话历史记录），**工作区文件原封不动**。

### 场景对比

假设对话流程：存档点 A（`app.js` = `v1`）→ AI 改成 `v2`（存档点 B）→ AI 改成 `v3`，用户想删除中间那条 AI 消息：

| 操作       | 对话历史             | `app.js` 文件                  |
| ---------- | -------------------- | ------------------------------ |
| 仅删除消息 | 中间及后续消息被移除 | 仍然是 `v3`（文件不变）        |
| 恢复存档点 | 中间及后续消息被移除 | 回滚到 `v1`（存档点 A 的状态） |

---

## 二、存档点的 Git Commit 机制与降级处理

### 每次 AI 修改文件都会触发 git commit

在 [`presentAssistantMessage.ts`](src/core/assistant-message/presentAssistant.ts:679) 中，每个文件操作工具执行前都会调用 [`checkpointSaveAndMark()`](src/core/assistant-message/presentAssistant.ts:984)：

```typescript
// presentAssistant.ts:679-729（节选）
case "write_to_file":
    await checkpointSaveAndMark(cline)    // 先保存存档点
    await writeToFileTool.handle(...)      // 再执行文件写入
    break
case "apply_diff":
case "search_and_replace":
case "edit_file":
case "apply_patch":
    await checkpointSaveAndMark(cline)    // 所有文件操作工具都如此
    ...
```

调用链：`checkpointSaveAndMark` → [`task.checkpointSave()`](src/core/task/Task.ts:4907) → [`checkpointSave()`](src/core/checkpoints/index.ts:212) → [`service.saveCheckpoint()`](src/services/checkpoints/ShadowCheckpointService.ts:295)

核心执行：

```typescript
// ShadowCheckpointService.ts:309-311
await this.stageAll(this.git) // git add -A
const result = await this.git.commit(message, commitArgs) // git commit
```

### 关键优化：无变更时不创建空 commit

当 `allowEmpty = false`（默认）且无文件变化时，`git commit` 返回空结果，函数返回 `undefined`，不产生存档点。

### 没有 Git 工具时的降级处理

启动时 [`getCheckpointService()`](src/core/checkpoints/index.ts:28) 调用 [`checkGitInstallation()`](src/core/checkpoints/index.ts:132)，其中 [`checkGitInstalled()`](src/utils/git.ts:212) 执行 `git --version` 检测：

```typescript
// utils/git.ts:212-219
export async function checkGitInstalled(): Promise<boolean> {
	try {
		await execAsync("git --version")
		return true
	} catch (error) {
		return false
	}
}
```

Git 不可用时的处理：

```mermaid
flowchart TD
    A[任务启动，需要存档点服务] --> B[getCheckpointService]
    B --> C[checkGitInstallation]
    C --> D[checkGitInstalled: 执行 git --version]
    D --> E{git 可用?}
    E -->|是| F[initShadowGit 创建影子仓库]
    F --> G[存档点功能正常启用]
    E -->|否| H[enableCheckpoints = false]
    H --> I[弹出警告: Git 未安装]
    I --> J[提供"了解更多"按钮链接到 git-scm.com]
    J --> K[存档点功能完全禁用]
    K --> L[对话和文件操作正常进行]
```

禁用后所有 `checkpointSave` 调用短路返回，AI 仍可读写文件，但无法创建存档点，"恢复存档点"按钮也不会出现。

### 影子 Git 仓库机制

系统不会污染用户工作区的 Git 仓库，而是在扩展全局存储目录下创建独立的"影子仓库"：

```typescript
// ShadowCheckpointService.ts:176-180
await git.init({ "--template": "" }) // 初始化影子仓库
await git.addConfig("core.worktree", this.workspaceDir) // 指向用户工作区
await git.addConfig("commit.gpgSign", "false") // 禁用 GPG 签名
await git.addConfig("user.name", "Roo Code") // 独立的提交者身份
await git.addConfig("user.email", "noreply@example.com")
```

[`createSanitizedGit()`](src/services/checkpoints/ShadowCheckpointService.ts:27) 会清除 `GIT_DIR`、`GIT_WORK_TREE` 等环境变量，防止用户环境中已有的 Git 配置干扰影子仓库操作。

---

## 三、存档点初始化超时警告

### 两个警告的触发条件

| 翻译键                                      | 触发条件                                     | 严重程度            | 后果                     |
| ------------------------------------------- | -------------------------------------------- | ------------------- | ------------------------ |
| `wait_checkpoint_long_time`（第100行）      | 等待存档点初始化**超过 5 秒**                | ⚠️ 警告（仍在等待） | 存档点功能仍在尝试初始化 |
| `init_checkpoint_fail_long_time`（第101行） | 等待**超过用户配置的超时时间**（默认 15 秒） | ❌ 失败             | 本任务**禁用存档点**功能 |

### 触发场景：并发任务的初始化竞争

在 [`getCheckpointService()`](src/core/checkpoints/index.ts:78) 中，当 `task.checkpointServiceInitializing` 为 `true`（另一个任务正在初始化），当前任务进入等待循环：

```typescript
// checkpoints/index.ts:82-106
await pWaitFor(
	() => {
		const elapsed = Date.now() - checkpointInitStartTime

		// ⚠️ 超过 5 秒 → 显示 wait_checkpoint_long_time
		if (!warningShown && elapsed >= WARNING_THRESHOLD_MS) {
			warningShown = true
			sendCheckpointInitWarn(task, "WAIT_TIMEOUT", WARNING_THRESHOLD_MS / 1000)
		}

		return !!task.checkpointService && !!task?.checkpointService?.isInitialized
	},
	{ interval, timeout: checkpointTimeoutMs },
)

// ❌ 超时后仍未完成 → 显示 init_checkpoint_fail_long_time
if (!task?.checkpointService) {
	sendCheckpointInitWarn(task, "INIT_TIMEOUT", task.checkpointTimeout)
	task.enableCheckpoints = false
	return undefined
}
```

### 超时时间配置

| 常量                                 | 值         | 说明               |
| ------------------------------------ | ---------- | ------------------ |
| `WARNING_THRESHOLD_MS`               | 5000 (5秒) | 触发等待警告的阈值 |
| `DEFAULT_CHECKPOINT_TIMEOUT_SECONDS` | 15 秒      | 默认超时上限       |
| `MAX_CHECKPOINT_TIMEOUT_SECONDS`     | 60 秒      | 用户可配置的最大值 |

定义在 [`packages/types/src/global-settings.ts`](packages/types/src/global-settings.ts:75)。

### 警告渲染

[`CheckpointWarning.tsx`](webview-ui/src/components/chat/CheckpointWarning.tsx:31) 根据 `warning.type` 映射到不同翻译键，渲染为带旋转加载图标的黄色警告条，内含指向"存档点设置"的链接。

### 初始化慢的常见原因

1. 工作区文件数量庞大——首次 `git add -A` 耗时
2. 网络驱动器或慢速磁盘
3. 并发任务竞争——多任务同时初始化
4. Git 进程启动慢（Dev Container、WSL 等环境）

---

## 四、数据存储路径与自定义配置

### 存储路径总览

根路径由 [`getStorageBasePath()`](src/utils/storage.ts:14) 决定：

- **默认**：VS Code 扩展全局存储目录（`globalStorageUri.fsPath`）
- **自定义**：用户通过 `roo-code.customStoragePath` 配置项指定

```typescript
// storage.ts:14-48
export async function getStorageBasePath(defaultPath: string): Promise<string> {
	const config = vscode.workspace.getConfiguration(Package.name)
	customStoragePath = config.get<string>("customStoragePath", "")

	if (!customStoragePath) return defaultPath // 未配置则用默认

	// 验证自定义路径可读写
	await fs.mkdir(customStoragePath, { recursive: true })
	await fs.access(customStoragePath, fsConstants.R_OK | fsConstants.W_OK | fsConstants.X_OK)
	return customStoragePath
}
```

### 目录结构

```mermaid
graph TD
    ROOT[存储根路径<br/>globalStoragePath 或 customStoragePath] --> TASKS[tasks/]
    ROOT --> SETTINGS[settings/]
    ROOT --> CACHE[cache/]

    TASKS --> TASK_DIR["tasks/{taskId}/"]
    TASK_DIR --> UI_MSG["ui_messages.json<br/>UI 消息记录"]
    TASK_DIR --> API_MSG["api_conversation_history.json<br/>API 对话历史"]
    TASK_DIR --> META["task_metadata.json<br/>任务元数据"]
    TASK_DIR --> HIST["history_item.json<br/>历史记录项"]
    TASK_DIR --> CKPT["checkpoints/<br/>存档点影子 Git 仓库"]
    TASK_DIR --> CMD_OUT["command-output/<br/>命令输出工件"]

    SETTINGS --> MODES["custom_modes.yaml<br/>自定义模式"]
    SETTINGS --> MCP["mcp_settings.json<br/>MCP 设置"]

    CACHE --> MODEL_CACHE["模型缓存"]
    CACHE --> ENDPOINT_CACHE["端点缓存"]
```

### 各路径的代码来源

| 路径              | 生成函数                                                | 文件名定义                                           |
| ----------------- | ------------------------------------------------------- | ---------------------------------------------------- |
| `tasks/{taskId}/` | [`getTaskDirectoryPath()`](src/utils/storage.ts:53)     | —                                                    |
| `settings/`       | [`getSettingsDirectoryPath()`](src/utils/storage.ts:63) | —                                                    |
| `cache/`          | [`getCacheDirectoryPath()`](src/utils/storage.ts:73)    | —                                                    |
| 任务内文件        | —                                                       | [`GlobalFileNames`](src/shared/globalFileNames.ts:1) |

[`GlobalFileNames`](src/shared/globalFileNames.ts:1) 定义：

```typescript
export const GlobalFileNames = {
	apiConversationHistory: "api_conversation_history.json",
	uiMessages: "ui_messages.json",
	mcpSettings: "mcp_settings.json",
	customModes: "custom_modes.yaml",
	taskMetadata: "task_metadata.json",
	historyItem: "history_item.json",
	historyIndex: "_index.json",
}
```

### 存档点影子仓库路径

存档点的影子 Git 仓库存放在任务目录下的 `checkpoints/` 子目录：

```typescript
// RepoPerTaskCheckpointService.ts:7-14
public static create({ taskId, workspaceDir, shadowDir, log = console.log }: CheckpointServiceOptions) {
    return new RepoPerTaskCheckpointService(
        taskId,
        path.join(shadowDir, "tasks", taskId, "checkpoints"),  // 影子仓库路径
        workspaceDir,
        log,
    )
}
```

完整路径：`{存储根路径}/tasks/{taskId}/checkpoints/.git/`

### 如何修改存储位置

#### 方法一：通过命令面板（全局生效）

1. 打开 VS Code 命令面板（`Ctrl+Shift+P` / `Cmd+Shift+P`）
2. 搜索并执行 `Roo Code: Set Custom Storage Path`
3. 在弹出的输入框中输入自定义路径（必须是绝对路径）
4. 路径验证通过后，配置即生效

由 [`promptForCustomStoragePath()`](src/utils/storage.ts:84) 实现，写入时使用 `vscode.ConfigurationTarget.Global`：

```typescript
// storage.ts:127-128
const currentConfig = vscode.workspace.getConfiguration(Package.name)
await currentConfig.update("customStoragePath", result, vscode.ConfigurationTarget.Global)
```

**通过命令面板设置的自定义存储路径是全局的（用户级），对所有工作区生效。**

#### 方法二：直接修改 VS Code 设置

在 `settings.json` 中添加：

```json
{
	"roo-code.customStoragePath": "D:/MyRooCodeStorage"
}
```

#### 配置优先级

VS Code 配置读取遵循优先级合并机制：

| 优先级    | 配置来源                           | 说明                               |
| --------- | ---------------------------------- | ---------------------------------- |
| 1（最高） | 工作区配置 `.vscode/settings.json` | 该工作区使用自己的路径             |
| 2         | 用户配置 `User/settings.json`      | 即命令面板设置的值，所有工作区共用 |
| 3（最低） | 默认值（空字符串）                 | 回退到 `globalStoragePath`         |

如果希望某个工作区使用不同的存储路径，可手动在该工作区的 `.vscode/settings.json` 中添加配置，会覆盖全局设置。

#### 路径验证

[`promptForCustomStoragePath()`](src/utils/storage.ts:103) 验证逻辑：

- 允许空值（恢复默认路径）
- 必须是绝对路径
- 设置后验证可读写，不可用则回退到默认路径并提示错误

### 注意事项

1. **修改路径不会自动迁移数据**——已有任务和存档点不会自动转移到新路径，切换后历史任务不可见（数据仍在旧路径）
2. **存档点路径与任务路径绑定**——影子仓库在 `tasks/{taskId}/checkpoints/` 下，自定义存储路径后两者一起存放
3. **路径不可用时降级**——[`getStorageBasePath()`](src/utils/storage.ts:40) 回退到默认路径并提示用户

---

## 关键文件索引

| 文件                                                                                                                       | 职责                                                                       |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [`webview-ui/src/components/chat/CheckpointRestoreDialog.tsx`](webview-ui/src/components/chat/CheckpointRestoreDialog.tsx) | 存档点恢复对话框组件                                                       |
| [`src/core/webview/webviewMessageHandler.ts`](src/core/webview/webviewMessageHandler.ts)                                   | 后端消息处理，含 `handleDeleteMessageConfirm` / `handleEditMessageConfirm` |
| [`src/core/webview/checkpointRestoreHandler.ts`](src/core/webview/checkpointRestoreHandler.ts)                             | 存档点恢复操作处理器                                                       |
| [`src/services/checkpoints/ShadowCheckpointService.ts`](src/services/checkpoints/ShadowCheckpointService.ts)               | 影子 Git 仓库服务，含 `saveCheckpoint` / `restoreCheckpoint`               |
| [`src/services/checkpoints/RepoPerTaskCheckpointService.ts`](src/services/checkpoints/RepoPerTaskCheckpointService.ts)     | 每任务一个仓库的存档点服务                                                 |
| [`src/core/checkpoints/index.ts`](src/core/checkpoints/index.ts)                                                           | 存档点服务初始化与超时警告逻辑                                             |
| [`src/core/assistant-message/presentAssistant.ts`](src/core/assistant-message/presentAssistant.ts)                         | 文件操作工具执行前的存档点保存触发                                         |
| [`src/utils/storage.ts`](src/utils/storage.ts)                                                                             | 存储路径管理与自定义路径配置                                               |
| [`src/utils/git.ts`](src/utils/git.ts)                                                                                     | Git 安装检测                                                               |
| [`src/shared/globalFileNames.ts`](src/shared/globalFileNames.ts)                                                           | 任务目录内文件名定义                                                       |
| [`packages/types/src/global-settings.ts`](packages/types/src/global-settings.ts)                                           | 存档点超时常量定义                                                         |
| [`webview-ui/src/components/chat/CheckpointWarning.tsx`](webview-ui/src/components/chat/CheckpointWarning.tsx)             | 存档点初始化警告渲染组件                                                   |
| [`webview-ui/src/i18n/locales/zh-CN/common.json`](webview-ui/src/i18n/locales/zh-CN/common.json)                           | 中文翻译文案                                                               |
