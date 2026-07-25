import type OpenAI from "openai"

const ATTEMPT_COMPLETION_DESCRIPTION_ZH = `## Purpose
向用户正式交付已完成的任务结果。这是任务生命周期的终结动作，表示你确认所有工作均已成功执行，成果已就绪。

## When to Use
- 所有必需的工具调用均已执行且返回了成功结果
- 你已亲自验证（通过读取文件、运行测试、检查结果等方式）产出物符合预期
- 任务的所有验收标准均已满足，无遗留的子任务

## When NOT to Use (关键约束)
- ❌ 任何先前的工具调用尚未收到成功确认时 —— 绝对禁止使用
- ❌ 你只是在"推测"工具调用成功了，但没有看到实际的成功返回结果
- ❌ 任务仅部分完成，还有未执行的步骤
- ❌ 你想用此工具来"试探性"地交付（不确定结果是否正确时）

> ⚠️ **强制前置检查**：调用此工具前，你必须在内部完成以下验证清单：
> 1. 逐一回溯所有先前的工具调用，确认每一条均返回了成功状态
> 2. 对于任何失败的调用，确认已进行修复并重新验证成功
> 3. 如果任务涉及代码变更，确认已通过读取/测试验证变更正确
> 4. 如果存在任何不确定性，应继续使用其他工具进行验证，而非调用此工具
>
> **违反此规则将导致代码损坏和系统故障。**

## Parameters
- result: (required) 任务的最终交付结果。必须遵循以下规则：
  - **最终性**：表述为一个确定性的、完整的结论，不依赖用户进一步输入
  - **自包含**：用户仅凭此消息即可理解你做了什么、结果是什么
  - **具体性**：包含关键的变更细节（如修改了哪些文件、做了什么改动），而非泛泛而谈
  - **无后续动作**：严禁以提问（"你觉得怎么样？"）、提供进一步协助（"如果你还需要..."）或待办事项结尾
  - **简洁专业**：使用清晰、简洁的语言，避免冗余的客套话

  ## Anti-patterns (禁止)
  - ❌ "我已经修改了代码，你要看看吗？" —— 以提问结尾
  - ❌ "我更新了部分文件" —— 过于模糊，缺乏具体性
  - ❌ "CSS 已更新。如果你还想优化移动端，我可以继续帮你。" —— 提供了进一步协助
  - ❌ 在未确认工具调用结果的情况下调用此工具 —— 违反核心安全约束

## Good Example: CSS 更新完成
{ "result": "已将 .container 的布局从 float 改为 flexbox，并添加了响应式断点（768px/1024px）。修改文件：src/styles/layout.css" }

## Good Example: 多步骤任务完成
{ "result": "已完成用户认证模块的实现：\n1. 创建了 /api/auth/login 和 /api/auth/register 端点（src/routes/auth.ts）\n2. 添加了 JWT 中间件（src/middleware/auth.ts）\n3. 所有 12 个单元测试通过" }`

const ATTEMPT_COMPLETION_DESCRIPTION_EN = `After each tool use, the user will respond with the result of that tool use, i.e. if it succeeded or failed, along with any reasons for failure. Once you've received the results of tool uses and can confirm that the task is complete, use this tool to present the result of your work to the user. The user may respond with feedback if they are not satisfied with the result, which you can use to make improvements and try again.

IMPORTANT NOTE: This tool CANNOT be used until you've confirmed from the user that any previous tool uses were successful. Failure to do so will result in code corruption and system failure. Before using this tool, you must confirm that you've received successful results from the user for any previous tool uses. If not, then DO NOT use this tool.

Parameters:
- result: (required) The result of the task. Formulate this result in a way that is final and does not require further input from the user. Don't end your result with questions or offers for further assistance.

Example: Completing after updating CSS
{ "result": "I've updated the CSS to use flexbox layout for better responsiveness" }`

const RESULT_PARAMETER_DESCRIPTION_ZH = `任务完成后交付给用户的最终结果消息。此消息是任务的终结性陈述，必须完整概括所有已完成的工作及其结果，使用户无需翻阅历史即可了解全貌，且包含具体的变更内容（文件名、修改点、测试结果等），避免模糊概述。如果涉及多项变更，使用编号列表清晰呈现。`

const RESULT_PARAMETER_DESCRIPTION_EN = `Final result message to deliver to the user once the task is complete`

export function createAttemptCompletionTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "attempt_completion",
			description: isZh ? ATTEMPT_COMPLETION_DESCRIPTION_ZH : ATTEMPT_COMPLETION_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					result: {
						type: "string",
						description: isZh ? RESULT_PARAMETER_DESCRIPTION_ZH : RESULT_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["result"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createAttemptCompletionTool("en")
