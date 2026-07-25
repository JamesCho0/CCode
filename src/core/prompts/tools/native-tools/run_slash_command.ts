import type OpenAI from "openai"

const RUN_SLASH_COMMAND_DESCRIPTION_ZH = `执行斜杠命令以获取特定指令或内容。斜杠命令是预定义的模板，为常见任务提供详细指导。`

const RUN_SLASH_COMMAND_DESCRIPTION_EN = `Execute a slash command to get specific instructions or content. Slash commands are predefined templates that provide detailed guidance for common tasks.`

const COMMAND_PARAMETER_DESCRIPTION_ZH = `要运行的斜杠命令名称（例如 init、test、deploy）`

const COMMAND_PARAMETER_DESCRIPTION_EN = `Name of the slash command to run (e.g., init, test, deploy)`

const ARGS_PARAMETER_DESCRIPTION_ZH = `命令的可选附加上下文或参数`

const ARGS_PARAMETER_DESCRIPTION_EN = `Optional additional context or arguments for the command`

export function createRunSlashCommandTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "run_slash_command",
			description: isZh ? RUN_SLASH_COMMAND_DESCRIPTION_ZH : RUN_SLASH_COMMAND_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					command: {
						type: "string",
						description: isZh ? COMMAND_PARAMETER_DESCRIPTION_ZH : COMMAND_PARAMETER_DESCRIPTION_EN,
					},
					args: {
						type: ["string", "null"],
						description: isZh ? ARGS_PARAMETER_DESCRIPTION_ZH : ARGS_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["command", "args"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createRunSlashCommandTool("en")
