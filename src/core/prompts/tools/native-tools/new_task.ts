import type OpenAI from "openai"

const NEW_TASK_DESCRIPTION_ZH = `使用你提供的消息和初始待办事项列表（如果需要），在所选模式下创建一个新的任务实例。

关键：此工具必须单独调用。不要在同一消息回合中与其他工具一起调用此工具。如果在委派之前需要收集信息，请先在单独的回合中使用其他工具，然后在下一回合中单独调用 new_task。`

const NEW_TASK_DESCRIPTION_EN = `Create a new task instance in the chosen mode using your provided message and initial todo list (if required).

CRITICAL: This tool MUST be called alone. Do NOT call this tool alongside other tools in the same message turn. If you need to gather information before delegating, use other tools in a separate turn first, then call new_task by itself in the next turn.`

const MODE_PARAMETER_DESCRIPTION_ZH = `开始新任务的模式标识（例如 code、debug、architect）`

const MODE_PARAMETER_DESCRIPTION_EN = `Slug of the mode to begin the new task in (e.g., code, debug, architect)`

const MESSAGE_PARAMETER_DESCRIPTION_ZH = `新任务的初始用户指令或上下文`

const MESSAGE_PARAMETER_DESCRIPTION_EN = `Initial user instructions or context for the new task`

const TODOS_PARAMETER_DESCRIPTION_ZH = `可选的初始待办事项列表，以 markdown 清单格式编写；当工作区要求待办事项时为必填项`

const TODOS_PARAMETER_DESCRIPTION_EN = `Optional initial todo list written as a markdown checklist; required when the workspace mandates todos`

export function createNewTaskTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "new_task",
			description: isZh ? NEW_TASK_DESCRIPTION_ZH : NEW_TASK_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					mode: {
						type: "string",
						description: isZh ? MODE_PARAMETER_DESCRIPTION_ZH : MODE_PARAMETER_DESCRIPTION_EN,
					},
					message: {
						type: "string",
						description: isZh ? MESSAGE_PARAMETER_DESCRIPTION_ZH : MESSAGE_PARAMETER_DESCRIPTION_EN,
					},
					todos: {
						type: ["string", "null"],
						description: isZh ? TODOS_PARAMETER_DESCRIPTION_ZH : TODOS_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["mode", "message", "todos"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createNewTaskTool("en")
