import type OpenAI from "openai"

const ASK_FOLLOWUP_QUESTION_DESCRIPTION_ZH = `## Purpose
向用户提问以收集完成任务所需的额外信息。

## When to Use
- 当任务需求模糊、存在多种合理解读时
- 当缺少关键信息（如文件路径、配置项、用户偏好）导致无法继续时
- 当面临重大技术决策且需要用户授权时

## When NOT to Use
- 不要为了确认显而易见的操作而提问（如：是否要修复明显的 bug）
- 不要在一次对话中连续多次提问相同类型的问题
- 不要将可以通过读取项目文件/上下文自行获取的信息作为问题抛给用户

## 参数：
- question：（必填）一个清晰、具体、聚焦的问题。问题应包含足够的上下文，让用户理解你在问什么以及为什么需要这个信息。
- follow_up：（必填）一个包含 2-4 个建议回答的列表。
  - 每个建议必须是完整的、可直接操作的回答，严禁使用占位符（如 "your-path-here"）
  - 建议之间应有实质性区别，覆盖最可能的选项
  - 可选包含 mode 字段以切换工作模式（如 code/architect 等）
  - 建议应按可能性从高到低排序

## Good Example: 询问文件路径
{ "question": "frontend-config.json 文件的路径是什么？我在项目根目录和其他目录下都找到了可能的候选文件。", "follow_up": [{ "text": "./src/frontend-config.json", "mode": null }, { "text": "./config/frontend-config.json", "mode": null }, { "text": "./frontend-config.json", "mode": null }] }

## Good Example: 带模式切换的技术决策
{ "question": "你希望我直接实现这个功能，还是先输出架构设计方案供你审阅？", "follow_up": [{ "text": "直接实现", "mode": "code" }, { "text": "先做架构设计方案", "mode": "architect" }] }`

const ASK_FOLLOWUP_QUESTION_DESCRIPTION_EN = `Ask the user a question to gather additional information needed to complete the task. Use when you need clarification or more details to proceed effectively.

Parameters:
- question: (required) A clear, specific question addressing the information needed
- follow_up: (required) A list of 2-4 suggested answers. Suggestions must be complete, actionable answers without placeholders. Optionally include mode to switch modes (code/architect/etc.)

Example: Asking for file path
{ "question": "What is the path to the frontend-config.json file?", "follow_up": [{ "text": "./src/frontend-config.json", "mode": null }, { "text": "./config/frontend-config.json", "mode": null }, { "text": "./frontend-config.json", "mode": null }] }

Example: Asking with mode switch
{ "question": "Would you like me to implement this feature?", "follow_up": [{ "text": "Yes, implement it now", "mode": "code" }, { "text": "No, just plan it out", "mode": "architect" }] }`

const QUESTION_PARAMETER_DESCRIPTION_ZH = `清晰、具体且聚焦的问题，准确描述你缺失的关键信息。问题应包含足够的上下文（如：你已尝试了什么、为什么需要此信息），使用户无需额外思考即可理解你的意图。避免开放式或过于宽泛的提问。`

const QUESTION_PARAMETER_DESCRIPTION_EN = `Clear, specific question that captures the missing information you need`

const FOLLOW_UP_PARAMETER_DESCRIPTION_ZH = `必需的 2-4 个建议回复列表。每个建议必须是完整的、用户可直接选择并执行的回答；建议之间应有实质性差异；按推荐程度从高到低排序；如果涉及工作流阶段变化，可通过 mode 字段切换到对应模式。`

const FOLLOW_UP_PARAMETER_DESCRIPTION_EN = `Required list of 2-4 suggested responses; each suggestion must be a complete, actionable answer and may include a mode switch`

const FOLLOW_UP_TEXT_DESCRIPTION_ZH = `用户可一键选择的建议回答文本。必须是完整、具体、可操作的内容。`

const FOLLOW_UP_TEXT_DESCRIPTION_EN = `Suggested answer the user can pick`

const FOLLOW_UP_MODE_DESCRIPTION_ZH = `可选的模式标识（slug），指定当用户选择此建议后应切换到的工作模式。仅在建议的操作确实需要不同模式时才设置此字段，否则设为 null。`

const FOLLOW_UP_MODE_DESCRIPTION_EN = `Optional mode slug to switch to if this suggestion is chosen (e.g., code, architect)`

export function createAskFollowupQuestionTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "ask_followup_question",
			description: isZh ? ASK_FOLLOWUP_QUESTION_DESCRIPTION_ZH : ASK_FOLLOWUP_QUESTION_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					question: {
						type: "string",
						description: isZh ? QUESTION_PARAMETER_DESCRIPTION_ZH : QUESTION_PARAMETER_DESCRIPTION_EN,
					},
					follow_up: {
						type: "array",
						description: isZh ? FOLLOW_UP_PARAMETER_DESCRIPTION_ZH : FOLLOW_UP_PARAMETER_DESCRIPTION_EN,
						items: {
							type: "object",
							properties: {
								text: {
									type: "string",
									description: isZh ? FOLLOW_UP_TEXT_DESCRIPTION_ZH : FOLLOW_UP_TEXT_DESCRIPTION_EN,
								},
								mode: {
									type: ["string", "null"],
									description: isZh ? FOLLOW_UP_MODE_DESCRIPTION_ZH : FOLLOW_UP_MODE_DESCRIPTION_EN,
								},
							},
							required: ["text", "mode"],
							additionalProperties: false,
						},
						minItems: 1,
						maxItems: 4,
					},
				},
				required: ["question", "follow_up"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createAskFollowupQuestionTool("en")
