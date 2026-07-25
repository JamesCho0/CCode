import type OpenAI from "openai"

const EDIT_FILE_DESCRIPTION_ZH = `使用此工具替换现有文件中的文本，或创建新文件。

此工具执行字面字符串替换，支持多次出现。

为应对轻微的格式漂移，该工具会规范化行尾符（CRLF/LF）以进行匹配，并在精确字面匹配失败时可能回退到确定性匹配策略（精确 → 空白容错匹配 → 基于标记的匹配）。写入时保留原始文件的行尾符。

使用模式：

1. 修改现有文件（默认）：
   - 提供 file_path、old_string（要查找的文本）和 new_string（替换文本）
   - 默认情况下，期望 old_string 恰好出现 1 次
   - 使用 expected_replacements 替换多次出现

2. 创建新文件：
   - 将 old_string 设置为空字符串 ""
   - new_string 成为整个文件内容
   - 文件必须尚不存在

关键要求：

1. 精确匹配（最佳）：old_string 应与文件内容完全匹配，包括：
   - 所有空白（空格、制表符、换行符）
   - 所有缩进
   - 所有标点符号和特殊字符

2. 唯一性上下文：对于单次替换（默认），在目标文本前后至少包含 3 行上下文以确保唯一性。

3. 多次替换：如果需要替换多个相同的出现：
   - 将 expected_replacements 设置为你期望替换的确切数量
   - 所有出现都将被替换

4. 无需转义：提供字面文本——不要转义特殊字符。`

const EDIT_FILE_DESCRIPTION_EN = `Use this tool to replace text in an existing file, or create a new file.

This tool performs literal string replacement with support for multiple occurrences.

To be resilient to minor formatting drift, the tool normalizes line endings (CRLF/LF) for matching and may fall back to deterministic matching strategies when an exact literal match fails (exact → whitespace-tolerant match → token-based match). The original file's line endings are preserved when writing.

USAGE PATTERNS:

1. MODIFY EXISTING FILE (default):
   - Provide file_path, old_string (text to find), and new_string (replacement)
   - By default, expects exactly 1 occurrence of old_string
   - Use expected_replacements to replace multiple occurrences

2. CREATE NEW FILE:
   - Set old_string to empty string ""
   - new_string becomes the entire file content
   - File must not already exist

CRITICAL REQUIREMENTS:

1. EXACT MATCHING (BEST): The old_string should match the file contents EXACTLY, including:
   - All whitespace (spaces, tabs, newlines)
   - All indentation
   - All punctuation and special characters

2. CONTEXT FOR UNIQUENESS: For single replacements (default), include at least 3 lines of context BEFORE and AFTER the target text to ensure uniqueness.

3. MULTIPLE REPLACEMENTS: If you need to replace multiple identical occurrences:
   - Set expected_replacements to the exact count you expect to replace
   - ALL occurrences will be replaced

4. NO ESCAPING: Provide the literal text - do not escape special characters.`

const FILE_PATH_PARAMETER_DESCRIPTION_ZH = `要修改或创建的文件的路径。可以使用工作区中的相对路径或绝对路径。如果提供绝对路径，将按原样保留。`

const FILE_PATH_PARAMETER_DESCRIPTION_EN = `The path to the file to modify or create. You can use either a relative path in the workspace or an absolute path. If an absolute path is provided, it will be preserved as is.`

const OLD_STRING_PARAMETER_DESCRIPTION_ZH = `要替换的精确字面文本（必须与文件内容完全匹配，包括所有空白和缩进）。对于单次替换（默认），在目标文本前后至少包含 3 行上下文。使用空字符串创建新文件。`

const OLD_STRING_PARAMETER_DESCRIPTION_EN = `The exact literal text to replace (must match the file contents exactly, including all whitespace and indentation). For single replacements (default), include at least 3 lines of context BEFORE and AFTER the target text. Use empty string to create a new file.`

const NEW_STRING_PARAMETER_DESCRIPTION_ZH = `用于替换 old_string 的精确字面文本。创建新文件时（old_string 为空），此内容成为文件内容。`

const NEW_STRING_PARAMETER_DESCRIPTION_EN = `The exact literal text to replace old_string with. When creating a new file (old_string is empty), this becomes the file content.`

const EXPECTED_REPLACEMENTS_PARAMETER_DESCRIPTION_ZH = `预期的替换次数。如果未指定，默认为 1。当你想替换相同文本的多次出现时使用。`

const EXPECTED_REPLACEMENTS_PARAMETER_DESCRIPTION_EN = `Number of replacements expected. Defaults to 1 if not specified. Use when you want to replace multiple occurrences of the same text.`

export function createEditFileTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "edit_file",
			description: isZh ? EDIT_FILE_DESCRIPTION_ZH : EDIT_FILE_DESCRIPTION_EN,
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
					expected_replacements: {
						type: "number",
						description: isZh
							? EXPECTED_REPLACEMENTS_PARAMETER_DESCRIPTION_ZH
							: EXPECTED_REPLACEMENTS_PARAMETER_DESCRIPTION_EN,
						minimum: 1,
					},
				},
				required: ["file_path", "old_string", "new_string"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createEditFileTool("en")
