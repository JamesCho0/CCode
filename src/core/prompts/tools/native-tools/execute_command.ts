import type OpenAI from "openai"

import { getShell } from "../../../../utils/shell"
import { getCommandChainOperator } from "../../sections/rules"

/**
 * 将 shell 路径映射为用户可读的友好名称，用于在提示文本中指明当前实际使用的 shell。
 * 判断逻辑与 getCommandChainOperator() 保持一致，确保名称与连接符对应。
 */
function getShellDisplayName(shell: string): string {
	const s = shell.toLowerCase()

	if (s.includes("powershell") || s.includes("pwsh")) {
		return "PowerShell"
	}

	if (s.includes("cmd.exe")) {
		return "cmd.exe"
	}

	if (s.includes("zsh")) {
		return "zsh"
	}

	if (s.includes("bash")) {
		return "bash"
	}

	// 其他 Unix shell（sh/dash/ash/ksh/csh 等）统一以 sh 指代
	return "sh"
}

const EXECUTE_COMMAND_DESCRIPTION_ZH = (shellName: string, chainOperator: string): string => `## Purpose
请求在用户系统上执行 CLI 命令。用于执行系统操作或运行特定命令以完成用户任务中的任意步骤。

## When to Use
- 需要运行构建、测试、安装依赖等项目操作时
- 需要执行文件系统操作（创建/移动/删除文件）且没有更合适的专用工具时
- 需要启动开发服务器、后台进程或长时间运行的任务时
- 需要查询系统信息、检查环境配置时

## When NOT to Use
- ❌ 可以通过读取文件/搜索工具获取信息时，不要用类似 cat/grep/find 等命令替代
- ❌ 有专用工具可用时（如文件编辑工具），不要用类似 sed/awk 等命令绕行
- ❌ 不要用此工具执行破坏性系统级操作（如删除系统文件、格式化磁盘等）

## Core Principles
### 1. command 与 cwd 职责分离（重要）
- **cwd 负责"在哪里执行"**：当需要在特定目录下执行命令时，优先通过 cwd 参数指定目标目录
- **command 负责"执行什么"**：command 中应只包含纯粹的操作命令
- **禁止重复指定**：如果已通过 cwd 指定了工作目录，command 中不要再使用 cd 跳转到同一路径
- **仅在多目录链式操作时例外**：当一条命令链需要在多个不同目录间切换时，才允许在 command 中使用 cd

### 2. 路径规范
- 优先使用相对路径（./src/index.ts）而非绝对路径，确保终端一致性
- 路径中的空格和特殊字符必须正确转义或加引号
- 跨平台敏感路径使用正斜杠（/）而非反斜杠（\\）

### 3. 命令安全
- 当前 shell 为 '${shellName}'，命令必须符合 '${shellName}' 语法，命令连接符使用 '${chainOperator}'
- 禁止包含有害指令（删除系统文件、格式化、恶意网络请求等）
- 优先执行 CLI 命令而非创建可执行脚本文件——更灵活、更易运行

### 4. 超时策略
- 对于可能无限期运行的命令（dev server、file watcher、数据库连接等），**必须**设置 timeout
- 超时后命令在后台继续运行，你会收到已收集的输出，可据此继续后续操作
- 对于预期快速完成的命令（build、test、lint），设置合理超时以防卡死
- 超时值应基于命令预期耗时设定，推荐：build=60s，test=120s，dev server=15s

## Parameters
- command: (required) 要执行的 CLI 命令。必须是符合 '${shellName}' 语法的有效命令，格式正确，不包含有害指令。命令本身不应包含工作目录切换逻辑（除非涉及多目录链式操作）。
- cwd: (optional) 执行命令的工作目录。当需要在特定目录下执行命令时，使用此参数而非在 command 中 cd。可以是相对路径或绝对路径。
- timeout: (optional) 超时时间（秒）。超时后命令在后台继续运行，已收集的输出会返回给你。

## Anti-patterns (禁止)
- ❌ { "command": "cd /home/user/projects && ls -la" }
     → 应改为 { "command": "ls -la", "cwd": "/home/user/projects" }
- ❌ { "command": "cd ./src && npm run dev", "cwd": "./src" }
     → cwd 和 command 中的 cd 重复指定了同一路径
- ❌ { "command": "npm run dev" } （无 timeout）
     → dev server 可能永不退出，必须设置 timeout
- ❌ { "command": "rm -rf /tmp/*" } （未确认用户意图的破坏性操作）

## Good Example: 在特定目录执行命令
{ "command": "ls -la", "cwd": "/home/user/projects", "timeout": null }

## Good Example: 启动开发服务器（必须设置 timeout）
{ "command": "npm run dev", "cwd": "./frontend", "timeout": 15 }

## Good Example: 使用相对路径创建文件
{ "command": "touch ./testdata/example.file", "cwd": null, "timeout": null }

## Good Example: 带超时的构建任务
{ "command": "npm run build", "cwd": null, "timeout": 60 }

## Good Example: 多目录链式操作（唯一允许在 command 中使用 cd 的场景）
{ "command": "cd ../backend && npm run build && cd ../frontend && npm run build", "cwd": "/home/user/monorepo/packages/shared", "timeout": 120 }`

const EXECUTE_COMMAND_DESCRIPTION_EN = `Request to execute a CLI command on the system. Use this when you need to perform system operations or run specific commands to accomplish any step in the user's task. You must tailor your command to the user's system and provide a clear explanation of what the command does. For command chaining, use the appropriate chaining syntax for the user's shell. Prefer to execute complex CLI commands over creating executable scripts, as they are more flexible and easier to run. Prefer relative commands and paths that avoid location sensitivity for terminal consistency.

Parameters:
- command: (required) The CLI command to execute. This should be valid for the current operating system. Ensure the command is properly formatted and does not contain any harmful instructions.
- cwd: (optional) The working directory to execute the command in
- timeout: (optional) Timeout in seconds. When exceeded, the command keeps running in the background and you receive the output so far. Set this for commands that may run indefinitely, such as dev servers or file watchers, so you can proceed without waiting for them to exit.

Example: Executing npm run dev
{ "command": "npm run dev", "cwd": null, "timeout": null }

Example: Executing ls in a specific directory if directed
{ "command": "ls -la", "cwd": "/home/user/projects", "timeout": null }

Example: Using relative paths
{ "command": "touch ./testdata/example.file", "cwd": null, "timeout": null }

Example: Running a build with a timeout
{ "command": "npm run build", "cwd": null, "timeout": 30 }`

const COMMAND_PARAMETER_DESCRIPTION_ZH = (shellName: string): string =>
	`要执行的 Shell 命令。必须是符合 '${shellName}' 语法的有效命令。`

const COMMAND_PARAMETER_DESCRIPTION_EN = `Shell command to execute`

const CWD_PARAMETER_DESCRIPTION_ZH = `命令的工作目录（相对路径或绝对路径）。当需要在特定目录下执行命令时，优先使用此参数指定目标目录，而非在 command 中嵌入 cd 命令。如果 command 中已经通过 cd 指定了路径（多目录链式操作场景），则不要在此重复指定相同路径。设为 null 表示使用默认工作目录。`

const CWD_PARAMETER_DESCRIPTION_EN = `Optional working directory for the command, relative or absolute`

const TIMEOUT_PARAMETER_DESCRIPTION_ZH = `超时时间（秒）。超时后，命令会在后台继续运行，已收集到的输出会立即返回给你。对于不会自行退出的进程（dev server、file watcher、数据库连接等），必须设置此参数，否则你将永远等待；对于预期快速完成的命令（build、test、lint），建议设置合理超时（30-120s）以防卡死；设为 null 表示无超时限制（仅用于确定会快速退出的命令）。`

const TIMEOUT_PARAMETER_DESCRIPTION_EN = `Timeout in seconds. When exceeded, the command continues running in the background and output collected so far is returned. Use this for long-running processes like dev servers, file watchers, or any command that may not exit on its own`

export function createExecuteCommandTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	// 中文描述需根据当前实际 shell 动态生成命令安全提示（shell 名称与命令连接符）
	const shellPath = getShell()
	const shellName = getShellDisplayName(shellPath)
	const chainOperator = getCommandChainOperator()
	const execDesc = isZh ? EXECUTE_COMMAND_DESCRIPTION_ZH(shellName, chainOperator) : EXECUTE_COMMAND_DESCRIPTION_EN
	const cmdParamDesc = isZh ? COMMAND_PARAMETER_DESCRIPTION_ZH(shellName) : COMMAND_PARAMETER_DESCRIPTION_EN

	return {
		type: "function",
		function: {
			name: "execute_command",
			description: execDesc,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					command: {
						type: "string",
						description: cmdParamDesc,
					},
					cwd: {
						type: ["string", "null"],
						description: isZh ? CWD_PARAMETER_DESCRIPTION_ZH : CWD_PARAMETER_DESCRIPTION_EN,
					},
					timeout: {
						type: ["number", "null"],
						description: isZh ? TIMEOUT_PARAMETER_DESCRIPTION_ZH : TIMEOUT_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["command", "cwd", "timeout"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createExecuteCommandTool("zh-CN")
