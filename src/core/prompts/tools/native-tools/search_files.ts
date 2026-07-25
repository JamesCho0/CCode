import type OpenAI from "openai"

const SEARCH_FILES_DESCRIPTION_ZH = `请求在指定目录中跨文件执行正则表达式搜索，提供上下文丰富的结果。此工具跨多个文件搜索模式或特定内容，显示每个匹配项及其周围的上下文。

精心设计你的正则表达式模式，以平衡特异性和灵活性。使用此工具查找代码模式、TODO 注释、函数定义或项目中的任何基于文本的信息。结果包含周围上下文，因此分析周围代码以更好地理解匹配项。将此工具与其他工具结合使用，以进行更全面的分析。

参数：
- path：（必填）要搜索的目录路径（相对于当前工作区目录）。此目录将被递归搜索。
- regex：（必填）要搜索的正则表达式模式。使用 Rust 正则表达式语法。
- file_pattern：（可选）用于过滤文件的 Glob 模式（例如 '*.ts' 用于 TypeScript 文件）。如果未提供，将搜索所有文件（*）。

示例：在当前目录中搜索所有 .ts 文件
{ "path": ".", "regex": ".*", "file_pattern": "*.ts" }

示例：在 JavaScript 文件中搜索函数定义
{ "path": "src", "regex": "function\\s+\\w+", "file_pattern": "*.js" }`

const SEARCH_FILES_DESCRIPTION_EN = `Request to perform a regex search across files in a specified directory, providing context-rich results. This tool searches for patterns or specific content across multiple files, displaying each match with encapsulating context.

Craft your regex patterns carefully to balance specificity and flexibility. Use this tool to find code patterns, TODO comments, function definitions, or any text-based information across the project. The results include surrounding context, so analyze the surrounding code to better understand the matches. Leverage this tool in combination with other tools for more comprehensive analysis.

Parameters:
- path: (required) The path of the directory to search in (relative to the current workspace directory). This directory will be recursively searched.
- regex: (required) The regular expression pattern to search for. Uses Rust regex syntax.
- file_pattern: (optional) Glob pattern to filter files (e.g., '*.ts' for TypeScript files). If not provided, it will search all files (*).

Example: Searching for all .ts files in the current directory
{ "path": ".", "regex": ".*", "file_pattern": "*.ts" }

Example: Searching for function definitions in JavaScript files
{ "path": "src", "regex": "function\\s+\\w+", "file_pattern": "*.js" }`

const PATH_PARAMETER_DESCRIPTION_ZH = `要递归搜索的目录，相对于工作区`

const PATH_PARAMETER_DESCRIPTION_EN = `Directory to search recursively, relative to the workspace`

const REGEX_PARAMETER_DESCRIPTION_ZH = `要匹配的 Rust 兼容正则表达式模式`

const REGEX_PARAMETER_DESCRIPTION_EN = `Rust-compatible regular expression pattern to match`

const FILE_PATTERN_PARAMETER_DESCRIPTION_ZH = `可选的 glob 模式，用于限制搜索哪些文件（例如 *.ts）`

const FILE_PATTERN_PARAMETER_DESCRIPTION_EN = `Optional glob to limit which files are searched (e.g., *.ts)`

export function createSearchFilesTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "search_files",
			description: isZh ? SEARCH_FILES_DESCRIPTION_ZH : SEARCH_FILES_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					path: {
						type: "string",
						description: isZh ? PATH_PARAMETER_DESCRIPTION_ZH : PATH_PARAMETER_DESCRIPTION_EN,
					},
					regex: {
						type: "string",
						description: isZh ? REGEX_PARAMETER_DESCRIPTION_ZH : REGEX_PARAMETER_DESCRIPTION_EN,
					},
					file_pattern: {
						type: ["string", "null"],
						description: isZh
							? FILE_PATTERN_PARAMETER_DESCRIPTION_ZH
							: FILE_PATTERN_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["path", "regex", "file_pattern"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createSearchFilesTool("en")
