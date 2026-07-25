import type OpenAI from "openai"

const EDIT_DESCRIPTION_ZH = `在文件中执行精确的字符串替换。

用法：
- 在编辑之前，你必须在对话中至少使用一次 \`Read\` 工具。如果尝试在未读取文件的情况下进行编辑，此工具将报错。
- 从 Read 工具输出编辑文本时，确保保留行号前缀之后的精确缩进（制表符/空格）。行号前缀格式为：空格 + 行号 + 制表符。制表符之后的所有内容才是要匹配的实际文件内容。切勿在 old_string 或 new_string 中包含行号前缀的任何部分。
- 始终优先编辑代码库中的现有文件。除非明确要求，否则永远不要编写新文件。
- 仅在用户明确要求时才使用表情符号。除非被要求，否则避免向文件添加表情符号。
- 如果 \`old_string\` 在文件中不唯一，编辑将失败。请提供包含更多周围上下文的更长字符串以使其唯一，或使用 \`replace_all\` 更改 \`old_string\` 的每个实例。
- 使用 \`replace_all\` 在文件中替换和重命名字符串。例如，如果你想重命名一个变量，此参数很有用。`

const EDIT_DESCRIPTION_EN = `Performs exact string replacements in files.

Usage:
- You must use your \`Read\` tool at least once in the conversation before editing. This tool will error if you attempt an edit without reading the file.
- When editing text from Read tool output, ensure you preserve the exact indentation (tabs/spaces) as it appears AFTER the line number prefix. The line number prefix format is: spaces + line number + tab. Everything after that tab is the actual file content to match. Never include any part of the line number prefix in the old_string or new_string.
- ALWAYS prefer editing existing files in the codebase. NEVER write new files unless explicitly required.
- Only use emojis if the user explicitly requests it. Avoid adding emojis to files unless asked.
- The edit will FAIL if \`old_string\` is not unique in the file. Either provide a larger string with more surrounding context to make it unique or use \`replace_all\` to change every instance of \`old_string\`.
- Use \`replace_all\` for replacing and renaming strings across the file. This parameter is useful if you want to rename a variable for instance.`

const FILE_PATH_PARAMETER_DESCRIPTION_ZH = `要编辑的文件的路径（相对于工作目录）`

const FILE_PATH_PARAMETER_DESCRIPTION_EN = `The path of the file to edit (relative to the working directory)`

const OLD_STRING_PARAMETER_DESCRIPTION_ZH = `要在文件中查找的精确文本。必须完全匹配，包括所有空白、缩进和行尾符。`

const OLD_STRING_PARAMETER_DESCRIPTION_EN = `The exact text to find in the file. Must match exactly, including all whitespace, indentation, and line endings.`

const NEW_STRING_PARAMETER_DESCRIPTION_ZH = `将替换 old_string 的替换文本。必须包含所有必要的空白和缩进。`

const NEW_STRING_PARAMETER_DESCRIPTION_EN = `The replacement text that will replace old_string. Must include all necessary whitespace and indentation.`

const REPLACE_ALL_PARAMETER_DESCRIPTION_ZH = `当为 true 时，替换文件中 old_string 的所有出现。当为 false（默认）时，仅替换第一次出现，如果存在多个匹配则报错。`

const REPLACE_ALL_PARAMETER_DESCRIPTION_EN = `When true, replaces ALL occurrences of old_string in the file. When false (default), only replaces the first occurrence and errors if multiple matches exist.`

export function createEditTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "edit",
			description: isZh ? EDIT_DESCRIPTION_ZH : EDIT_DESCRIPTION_EN,
			parameters: {
				type: "object",
				properties: {
					file_path: {
						type: "string",
						description: isZh ? FILE_PATH_PARAMETER_DESCRIPTION_ZH : FILE_PATH_PARAMETER_DESCRIPTION_EN,
					},
					old_string: {
						type: "string",
						description: isZh ? OLD_STRING_PARAMETER_DESCRIPTION_ZH : OLD_STRING_PARAMETER_DESCRIPTION_EN,
					},
					new_string: {
						type: "string",
						description: isZh ? NEW_STRING_PARAMETER_DESCRIPTION_ZH : NEW_STRING_PARAMETER_DESCRIPTION_EN,
					},
					replace_all: {
						type: "boolean",
						description: isZh ? REPLACE_ALL_PARAMETER_DESCRIPTION_ZH : REPLACE_ALL_PARAMETER_DESCRIPTION_EN,
						default: false,
					},
				},
				required: ["file_path", "old_string", "new_string"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createEditTool("en")
