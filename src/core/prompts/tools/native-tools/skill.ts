import type OpenAI from "openai"

const SKILL_DESCRIPTION_ZH = `按名称加载并执行技能。技能为常见任务（如创建 MCP 服务器或自定义模式）提供专门的指令。

当你需要遵循技能中记录的特定流程时使用此工具。可用技能列在系统提示的 AVAILABLE SKILLS 部分中。`

const SKILL_DESCRIPTION_EN = `Load and execute a skill by name. Skills provide specialized instructions for common tasks like creating MCP servers or custom modes.

Use this tool when you need to follow specific procedures documented in a skill. Available skills are listed in the AVAILABLE SKILLS section of the system prompt.`

const SKILL_PARAMETER_DESCRIPTION_ZH = `要加载的技能名称（例如 create-mcp-server、create-mode）。必须与可用技能列表中的技能名称匹配。`

const SKILL_PARAMETER_DESCRIPTION_EN = `Name of the skill to load (e.g., create-mcp-server, create-mode). Must match a skill name from the available skills list.`

const ARGS_PARAMETER_DESCRIPTION_ZH = `传递给技能的可选上下文或参数`

const ARGS_PARAMETER_DESCRIPTION_EN = `Optional context or arguments to pass to the skill`

export function createSkillTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "skill",
			description: isZh ? SKILL_DESCRIPTION_ZH : SKILL_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					skill: {
						type: "string",
						description: isZh ? SKILL_PARAMETER_DESCRIPTION_ZH : SKILL_PARAMETER_DESCRIPTION_EN,
					},
					args: {
						type: ["string", "null"],
						description: isZh ? ARGS_PARAMETER_DESCRIPTION_ZH : ARGS_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["skill", "args"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createSkillTool("en")
