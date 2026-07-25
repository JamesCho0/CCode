import type OpenAI from "openai"

const LIST_FILES_DESCRIPTION_ZH = `请求列出指定目录中的文件和目录。如果 recursive 为 true，将递归列出所有文件和目录。如果 recursive 为 false 或未提供，则仅列出顶层内容。不要使用此工具来确认你可能已创建的文件是否存在，因为用户会告知你文件是否创建成功。

参数：
- path：（必填）要列出内容的目录路径（相对于当前工作区目录）
- recursive：（必填）是否递归列出文件。使用 true 进行递归列出，false 仅列出顶层。

示例：列出当前目录中的所有文件（仅顶层）
{ "path": ".", "recursive": false }

示例：递归列出 src 目录中的所有文件
{ "path": "src", "recursive": true }`

const LIST_FILES_DESCRIPTION_EN = `Request to list files and directories within the specified directory. If recursive is true, it will list all files and directories recursively. If recursive is false or not provided, it will only list the top-level contents. Do not use this tool to confirm the existence of files you may have created, as the user will let you know if the files were created successfully or not.

Parameters:
- path: (required) The path of the directory to list contents for (relative to the current workspace directory)
- recursive: (required) Whether to list files recursively. Use true for recursive listing, false for top-level only.

Example: Listing all files in the current directory (top-level only)
{ "path": ".", "recursive": false }

Example: Listing all files recursively in src directory
{ "path": "src", "recursive": true }`

const PATH_PARAMETER_DESCRIPTION_ZH = `要检查的目录路径，相对于工作区`

const PATH_PARAMETER_DESCRIPTION_EN = `Directory path to inspect, relative to the workspace`

const RECURSIVE_PARAMETER_DESCRIPTION_ZH = `设置为 true 以递归列出内容；false 仅显示顶层`

const RECURSIVE_PARAMETER_DESCRIPTION_EN = `Set true to list contents recursively; false to show only the top level`

export function createListFilesTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "list_files",
			description: isZh ? LIST_FILES_DESCRIPTION_ZH : LIST_FILES_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					path: {
						type: "string",
						description: isZh ? PATH_PARAMETER_DESCRIPTION_ZH : PATH_PARAMETER_DESCRIPTION_EN,
					},
					recursive: {
						type: "boolean",
						description: isZh ? RECURSIVE_PARAMETER_DESCRIPTION_ZH : RECURSIVE_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["path", "recursive"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createListFilesTool("en")
