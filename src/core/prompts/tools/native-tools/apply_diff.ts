import type OpenAI from "openai"

/**
 * 中文版工具描述。
 */
const APPLY_DIFF_DESCRIPTION_ZH = `使用一个或多个 SEARCH/REPLACE 块，对现有文件进行精确、定向的修改。此工具仅用于精细编辑；'SEARCH' 块必须精确匹配原始内容（包括空白和缩进）。如需进行多处定向修改，请在 'diff' 参数中提供多个 SEARCH/REPLACE 块。如果不确定要搜索的确切内容，请先使用 'read_file' 工具。`

const DIFF_PARAMETER_DESCRIPTION_ZH = `包含一个或多个 SEARCH/REPLACE 块的字符串，用于定义修改。':start_line:' 为必填项，表示原始内容中搜索块的起始行号。替换内容中不得添加起始行号。每个块必须遵循以下格式：
<<<<<<< SEARCH
:start_line:[行号]
-------
[要搜索的精确内容]
=======
[替换后的新内容]
>>>>>>> REPLACE`

/**
 * 英文版工具描述。
 */
const APPLY_DIFF_DESCRIPTION_EN = `Apply precise, targeted modifications to an existing file using one or more search/replace blocks. This tool is for surgical edits only; the 'SEARCH' block must exactly match the existing content, including whitespace and indentation. To make multiple targeted changes, provide multiple SEARCH/REPLACE blocks in the 'diff' parameter. Use the 'read_file' tool first if you are not confident in the exact content to search for.`

const DIFF_PARAMETER_DESCRIPTION_EN = `A string containing one or more search/replace blocks defining the changes. The ':start_line:' is required and indicates the starting line number of the original content. You must not add a start line for the replacement content. Each block must follow this format:
<<<<<<< SEARCH
:start_line:[line_number]
-------
[exact content to find]
=======
[new content to replace with]
>>>>>>>> REPLACE`

/**
 * 根据语言创建 apply_diff 工具定义。
 * @param language - 语言代码，如 "zh-CN" 或 "en"
 */
export function createApplyDiffTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "apply_diff",
			description: isZh ? APPLY_DIFF_DESCRIPTION_ZH : APPLY_DIFF_DESCRIPTION_EN,
			parameters: {
				type: "object",
				properties: {
					path: {
						type: "string",
						description: isZh
							? "要修改的文件路径，相对于当前工作区目录。"
							: "The path of the file to modify, relative to the current workspace directory.",
					},
					diff: {
						type: "string",
						description: isZh ? DIFF_PARAMETER_DESCRIPTION_ZH : DIFF_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["path", "diff"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}
