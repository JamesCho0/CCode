import type OpenAI from "openai"

const SEARCH_REPLACE_DESCRIPTION_ZH = `使用此工具对现有文件提出搜索和替换操作。

该工具将用 new_string 替换指定文件中 old_string 的 ONE（一次）出现。

使用此工具的关键要求：

1. 唯一性：old_string 必须唯一标识你想要更改的特定实例。这意味着：
   - 在更改点之前至少包含 3-5 行上下文
   - 在更改点之后至少包含 3-5 行上下文
   - 包含所有空白、缩进和周围代码，与文件中的内容完全一致

2. 单次实例：此工具一次只能更改一个实例。如果需要更改多个实例：
   - 为每个实例分别调用此工具
   - 每次调用必须使用大量上下文唯一标识其特定实例

3. 验证：使用此工具之前：
   - 如果存在多个实例，收集足够的上下文以唯一标识每个实例
   - 为每个实例规划单独的工具调用`

const SEARCH_REPLACE_DESCRIPTION_EN = `Use this tool to propose a search and replace operation on an existing file.

The tool will replace ONE occurrence of old_string with new_string in the specified file.

CRITICAL REQUIREMENTS FOR USING THIS TOOL:

1. UNIQUENESS: The old_string MUST uniquely identify the specific instance you want to change. This means:
   - Include AT LEAST 3-5 lines of context BEFORE the change point
   - Include AT LEAST 3-5 lines of context AFTER the change point
   - Include all whitespace, indentation, and surrounding code exactly as it appears in the file

2. SINGLE INSTANCE: This tool can only change ONE instance at a time. If you need to change multiple instances:
   - Make separate calls to this tool for each instance
   - Each call must uniquely identify its specific instance using extensive context

3. VERIFICATION: Before using this tool:
   - If multiple instances exist, gather enough context to uniquely identify each one
   - Plan separate tool calls for each instance`

const FILE_PATH_PARAMETER_DESCRIPTION_ZH = `要搜索和替换的文件的路径。可以使用工作区中的相对路径或绝对路径。如果提供绝对路径，将按原样保留。`

const FILE_PATH_PARAMETER_DESCRIPTION_EN = `The path to the file you want to search and replace in. You can use either a relative path in the workspace or an absolute path. If an absolute path is provided, it will be preserved as is.`

const OLD_STRING_PARAMETER_DESCRIPTION_ZH = `要替换的文本（必须在文件中唯一，并且必须与文件内容完全匹配，包括所有空白和缩进）`

const OLD_STRING_PARAMETER_DESCRIPTION_EN = `The text to replace (must be unique within the file, and must match the file contents exactly, including all whitespace and indentation)`

const NEW_STRING_PARAMETER_DESCRIPTION_ZH = `用于替换 old_string 的编辑后文本（必须与 old_string 不同）`

const NEW_STRING_PARAMETER_DESCRIPTION_EN = `The edited text to replace the old_string (must be different from the old_string)`

export function createSearchReplaceTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "search_replace",
			description: isZh ? SEARCH_REPLACE_DESCRIPTION_ZH : SEARCH_REPLACE_DESCRIPTION_EN,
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
				},
				required: ["file_path", "old_string", "new_string"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createSearchReplaceTool("en")
