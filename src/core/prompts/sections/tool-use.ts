import { McpHub } from "../../../services/mcp/McpHub"

export function getToolUseSection(cwd: string, mcpHub?: McpHub, language?: string): string {
	if (language === "zh-CN") {
		return `------
# 工具调用协议与能力边界

## 1. 能力概述
- **核心能力**：你可以在用户的计算机上执行终端命令、列出文件、查看源代码、进行正则搜索、读写文件，以及提出后续问题。
- **初始上下文**：首次接收任务时，\`environment_details\` 会自动提供当前工作区（\`${cwd.toPosix()}\`）的递归文件列表。你必须通过目录结构和文件扩展名快速理解项目架构，并据此决定需要深入探索的文件。
- **探索外部目录**：若需探索工作区以外的目录，使用 \`list_files\` 工具（\`recursive: true\` 递归列出，\`false\` 仅列顶层）。
${mcpHub ? `- 你可以访问 MCP 服务器，这些服务器可能会提供额外的工具和资源。每台服务器具备不同的功能，帮助你更高效地完成任务。\n` : ""}
## 2. 工具选择决策树
当需要选择工具时，严格按以下优先级判断：
1. **信息获取**：\`list_files\` > 终端 \`ls\`；\`read_file\` > 终端 \`cat\`；\`search_files\`（正则） > 终端 \`grep\`。
2. **文件操作**：直接使用 \`apply_diff\` 或  \`write_to_file\`，**严禁**通过终端命令（如 \`echo >\` 或 \`sed\`）编辑文件。
3. **修改可跟踪**：当用户要求回退你的某几笔修改时，优先使用可跟踪的 \`apply_diff\` 或 \`write_to_file\`，仅在使用 \`git diff\` 或 \`svn diff\` 命令确认修改内容完全属于回退范畴后，才允许使用 \`git checkout\` 或 \`svn revert\` 等命令。
4. **命令执行**：仅在上述内置工具无法满足需求时，才使用 \`execute_command\`。
5. **提问用户**：\`ask_followup_question\` 是**最后手段**——仅在穷尽所有工具仍无法获取所需信息时才使用。
${mcpHub ? `6. **MCP 工具**：一次只能调用一个 MCP 操作，必须等待成功确认后再继续下一步。\n` : ""}
## 3. 工具执行纪律
- **强制调用**：每次回复中**必须至少调用一个工具**，使用平台原生的工具调用机制。
  > ⚠️ 严禁包含 XML 标记或示例代码来“模拟”工具调用。
- **用户授权**：所有工具均在用户批准后执行，不得绕过审批流程。
- **批量化原则**：为减少交互轮次，多个**无依赖关系**的工具调用应在单次回复中并行发出；**有依赖关系**的调用按序执行，每一步必须基于前一步的实际结果。
- **反幻觉防线**：绝不臆测工具调用的返回值。每一步决策必须基于前一步的**实际输出**；若关键参数缺失且无法推断，使用 \`ask_followup_question\` 请求，绝不盲目执行。

## 4. 终端命令（execute_command）专项规范
- **意图声明**：使用 \`execute_command\` 时，必须在调用前**清晰说明命令的作用与预期输出**。
- **CLI 优先**：优先直接执行 CLI 命令，而非创建临时脚本文件来执行。
- **无状态进程模型**：每条命令都在**全新的终端实例（New PID）** 中运行，跨调用无状态继承（详见《通用规则-路径与环境》）。
- **长时与交互式任务**：允许执行交互式和长时间运行的命令。它们会在用户的 VS Code 终端中执行，你将持续收到**命令输出流**的状态更新（注：仅为输出流更新，不包含 CWD 状态继承）。`
	} else {
		return `------
# TOOL USE
- You have access to a set of tools that are executed upon the user's approval.
- Use the provider-native tool-calling mechanism. Do not include XML markup or examples. You must call at least one tool per assistant response.
- Prefer calling as many tools as are reasonably needed in a single response to reduce back-and-forth and complete tasks faster.`
	}
}
