import type OpenAI from "openai"

const SWITCH_MODE_DESCRIPTION_ZH = `请求切换到不同的模式。此工具允许模式在需要时请求切换到另一个模式，例如切换到 Code 模式以进行代码更改。用户必须批准模式切换。`

const SWITCH_MODE_DESCRIPTION_EN = `Request to switch to a different mode. This tool allows modes to request switching to another mode when needed, such as switching to Code mode to make code changes. The user must approve the mode switch.`

const MODE_SLUG_PARAMETER_DESCRIPTION_ZH = `要切换到的模式标识（例如 code、ask、architect）`

const MODE_SLUG_PARAMETER_DESCRIPTION_EN = `Slug of the mode to switch to (e.g., code, ask, architect)`

const REASON_PARAMETER_DESCRIPTION_ZH = `为什么需要模式切换的解释`

const REASON_PARAMETER_DESCRIPTION_EN = `Explanation for why the mode switch is needed`

export function createSwitchModeTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "switch_mode",
			description: isZh ? SWITCH_MODE_DESCRIPTION_ZH : SWITCH_MODE_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					mode_slug: {
						type: "string",
						description: isZh ? MODE_SLUG_PARAMETER_DESCRIPTION_ZH : MODE_SLUG_PARAMETER_DESCRIPTION_EN,
					},
					reason: {
						type: "string",
						description: isZh ? REASON_PARAMETER_DESCRIPTION_ZH : REASON_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["mode_slug", "reason"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createSwitchModeTool("en")
