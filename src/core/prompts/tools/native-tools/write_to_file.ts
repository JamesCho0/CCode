import type OpenAI from "openai"

const WRITE_TO_FILE_DESCRIPTION_ZH = `请求将内容写入文件。此工具主要用于创建新文件，或用于有意需要完全重写现有文件的场景。如果文件存在，将被覆盖。如果不存在，将被创建。此工具将自动创建写入文件所需的任何目录。

**重要：** 在对现有文件进行更改时，应优先使用其他编辑工具而非 write_to_file，因为 write_to_file 较慢且无法处理大文件。write_to_file 主要用于创建新文件。

使用此工具时，直接使用所需内容。你无需在使用工具之前显示内容。始终在回复中提供完整的文件内容。这是不可协商的。部分更新或占位符（如 '// rest of code unchanged'）是严格禁止的。否则将导致不完整或损坏的代码。

创建新项目时，将所有新文件组织在专用项目目录中，除非用户另有说明。逻辑地构建项目，遵循所创建项目类型的最佳实践。

示例：写入配置文件
{ "path": "frontend-config.json", "content": "{\\n  \\"apiEndpoint\\": \\"https://api.example.com\\",\\n  \\"theme\\": {\\n    \\"primaryColor\\": \\"#007bff\\"\\n  }\\n}" }`

const WRITE_TO_FILE_DESCRIPTION_EN = `Request to write content to a file. This tool is primarily used for creating new files or for scenarios where a complete rewrite of an existing file is intentionally required. If the file exists, it will be overwritten. If it doesn't exist, it will be created. This tool will automatically create any directories needed to write the file.

**Important:** You should prefer using other editing tools over write_to_file when making changes to existing files, since write_to_file is slower and cannot handle large files. Use write_to_file primarily for new file creation.

When using this tool, use it directly with the desired content. You do not need to display the content before using the tool. ALWAYS provide the COMPLETE file content in your response. This is NON-NEGOTIABLE. Partial updates or placeholders like '// rest of code unchanged' are STRICTLY FORBIDDEN. Failure to do so will result in incomplete or broken code.

When creating a new project, organize all new files within a dedicated project directory unless the user specifies otherwise. Structure the project logically, adhering to best practices for the specific type of project being created.

Example: Writing a configuration file
{ "path": "frontend-config.json", "content": "{\\n  \\"apiEndpoint\\": \\"https://api.example.com\\",\\n  \\"theme\\": {\\n    \\"primaryColor\\": \\"#007bff\\"\\n  }\\n}" }`

const PATH_PARAMETER_DESCRIPTION_ZH = `要写入的文件的路径（相对于当前工作区目录）`

const PATH_PARAMETER_DESCRIPTION_EN = `The path of the file to write to (relative to the current workspace directory)`

const CONTENT_PARAMETER_DESCRIPTION_ZH = `要写入文件的内容。始终提供文件的完整预期内容，不得有任何截断或遗漏。你必须包含文件的所有部分，即使它们未被修改。不要在内容中包含行号。`

const CONTENT_PARAMETER_DESCRIPTION_EN = `The content to write to the file. ALWAYS provide the COMPLETE intended content of the file, without any truncation or omissions. You MUST include ALL parts of the file, even if they haven't been modified. Do NOT include line numbers in the content.`

export function createWriteToFileTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "write_to_file",
			description: isZh ? WRITE_TO_FILE_DESCRIPTION_ZH : WRITE_TO_FILE_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					path: {
						type: "string",
						description: isZh ? PATH_PARAMETER_DESCRIPTION_ZH : PATH_PARAMETER_DESCRIPTION_EN,
					},
					content: {
						type: "string",
						description: isZh ? CONTENT_PARAMETER_DESCRIPTION_ZH : CONTENT_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["path", "content"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createWriteToFileTool("en")
