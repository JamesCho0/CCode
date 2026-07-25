import type OpenAI from "openai"

/**
 * Native tool definition for read_command_output.
 *
 * This tool allows the LLM to retrieve full command output that was truncated
 * during execute_command. When command output exceeds the preview threshold,
 * the full output is persisted to disk and an artifact_id is provided. The
 * LLM can then use this tool to read the full content or search within it.
 */

const READ_COMMAND_OUTPUT_DESCRIPTION_ZH = `从 execute_command 中被截断的命令中检索完整输出。在以下情况下使用此工具：
1. execute_command 结果显示 "[OUTPUT TRUNCATED - Full output saved to artifact: cmd-XXXX.txt]"
2. 你需要查看超出预览范围的更多命令输出
3. 你想在大型命令输出中搜索特定内容

该工具支持两种模式：
- **读取模式**：从字节偏移量开始读取输出，可选限制
- **搜索模式**：按正则表达式或字面模式过滤行（类似 grep）

参数：
- artifact_id：（必填）截断输出消息中的工件文件名（例如 "cmd-1706119234567.txt"）
- search：（可选）用于过滤行的模式。支持正则表达式或字面字符串。不区分大小写。**如果不需要过滤，请完全省略此参数——不要传递 null 或空字符串。**
- offset：（可选）开始读取的字节偏移量。默认值：0。用于分页。
- limit：（可选）返回的最大字节数。默认值：40KB。

示例：读取截断的命令输出
{ "artifact_id": "cmd-1706119234567.txt" }

示例：带分页的读取（前 40KB 之后）
{ "artifact_id": "cmd-1706119234567.txt", "offset": 40960 }

示例：在构建输出中搜索错误
{ "artifact_id": "cmd-1706119234567.txt", "search": "error|failed|Error" }

示例：查找特定测试失败
{ "artifact_id": "cmd-1706119234567.txt", "search": "FAIL" }`

const READ_COMMAND_OUTPUT_DESCRIPTION_EN = `Retrieve the full output from a command that was truncated in execute_command. Use this tool when:
1. The execute_command result shows "[OUTPUT TRUNCATED - Full output saved to artifact: cmd-XXXX.txt]"
2. You need to see more of the command output beyond the preview
3. You want to search for specific content in large command output

The tool supports two modes:
- **Read mode**: Read output starting from a byte offset with optional limit
- **Search mode**: Filter lines matching a regex or literal pattern (like grep)

Parameters:
- artifact_id: (required) The artifact filename from the truncated output message (e.g., "cmd-1706119234567.txt")
- search: (optional) Pattern to filter lines. Supports regex or literal strings. Case-insensitive. **Omit this parameter entirely if you don't need to filter - do not pass null or empty string.**
- offset: (optional) Byte offset to start reading from. Default: 0. Use for pagination.
- limit: (optional) Maximum bytes to return. Default: 40KB.

Example: Reading truncated command output
{ "artifact_id": "cmd-1706119234567.txt" }

Example: Reading with pagination (after first 40KB)
{ "artifact_id": "cmd-1706119234567.txt", "offset": 40960 }

Example: Searching for errors in build output
{ "artifact_id": "cmd-1706119234567.txt", "search": "error|failed|Error" }

Example: Finding specific test failures
{ "artifact_id": "cmd-1706119234567.txt", "search": "FAIL" }`

const ARTIFACT_ID_DESCRIPTION_ZH = `截断命令输出消息中的工件文件名（例如 "cmd-1706119234567.txt"）`

const ARTIFACT_ID_DESCRIPTION_EN = `The artifact filename from the truncated command output (e.g., "cmd-1706119234567.txt")`

const SEARCH_DESCRIPTION_ZH = `可选的正则表达式或字面模式，用于过滤行（不区分大小写，类似 grep）。如果不需要搜索，请省略此参数——不要传递 null 或空字符串。`

const SEARCH_DESCRIPTION_EN = `Optional regex or literal pattern to filter lines (case-insensitive, like grep). Omit this parameter if not searching - do not pass null or empty string.`

const OFFSET_DESCRIPTION_ZH = `开始读取的字节偏移量（默认值：0，用于分页）`

const OFFSET_DESCRIPTION_EN = `Byte offset to start reading from (default: 0, for pagination)`

const LIMIT_DESCRIPTION_ZH = `返回的最大字节数（默认值：40KB）`

const LIMIT_DESCRIPTION_EN = `Maximum bytes to return (default: 40KB)`

export function createReadCommandOutputTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "read_command_output",
			description: isZh ? READ_COMMAND_OUTPUT_DESCRIPTION_ZH : READ_COMMAND_OUTPUT_DESCRIPTION_EN,
			// Note: strict mode is intentionally disabled for this tool.
			// With strict: true, OpenAI requires ALL properties to be in the 'required' array,
			// which forces the LLM to always provide explicit values (even null) for optional params.
			// This creates verbose tool calls and poor UX. By disabling strict mode, the LLM can
			// omit optional parameters entirely, making the tool easier to use.
			parameters: {
				type: "object",
				properties: {
					artifact_id: {
						type: "string",
						description: isZh ? ARTIFACT_ID_DESCRIPTION_ZH : ARTIFACT_ID_DESCRIPTION_EN,
					},
					search: {
						type: "string",
						description: isZh ? SEARCH_DESCRIPTION_ZH : SEARCH_DESCRIPTION_EN,
					},
					offset: {
						type: "number",
						description: isZh ? OFFSET_DESCRIPTION_ZH : OFFSET_DESCRIPTION_EN,
					},
					limit: {
						type: "number",
						description: isZh ? LIMIT_DESCRIPTION_ZH : LIMIT_DESCRIPTION_EN,
					},
				},
				required: ["artifact_id"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createReadCommandOutputTool("en")
