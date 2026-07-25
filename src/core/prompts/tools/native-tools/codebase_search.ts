import type OpenAI from "openai"

const CODEBASE_SEARCH_DESCRIPTION_ZH = `使用语义搜索查找与搜索查询最相关的文件。基于含义而非精确文本匹配进行搜索。默认搜索整个工作区。除非有明确理由，否则应复用用户的确切措辞——他们的表述通常有助于语义搜索。查询必须使用英文（必要时请翻译）。

**关键：对于你在本次对话中尚未检查过的任何代码探索，你必须首先使用此工具，然后再使用任何其他搜索或文件探索工具。** 这适用于整个对话过程，而不仅仅是开始阶段。此工具使用语义搜索基于含义而非仅关键字来查找相关代码，使其比基于正则表达式的 search_files 更有效地理解实现。即使你已经探索了一些代码，任何新的探索领域都需要首先使用 codebase_search。

参数：
- query：（必填）搜索查询。除非有明确理由，否则应复用用户的确切措辞/问题格式。
- path：（可选）将搜索限制在特定子目录（相对于当前工作区目录）。留空则搜索整个工作区。

示例：搜索用户认证代码
{ "query": "User login and password hashing", "path": "src/auth" }

示例：搜索整个工作区
{ "query": "database connection pooling", "path": null }`

const CODEBASE_SEARCH_DESCRIPTION_EN = `Find files most relevant to the search query using semantic search. Searches based on meaning rather than exact text matches. By default searches entire workspace. Reuse the user's exact wording unless there's a clear reason not to - their phrasing often helps semantic search. Queries MUST be in English (translate if needed).

**CRITICAL: For ANY exploration of code you haven't examined yet in this conversation, you MUST use this tool FIRST before any other search or file exploration tools.** This applies throughout the entire conversation, not just at the beginning. This tool uses semantic search to find relevant code based on meaning rather than just keywords, making it far more effective than regex-based search_files for understanding implementations. Even if you've already explored some code, any new area of exploration requires codebase_search first.

Parameters:
- query: (required) The search query. Reuse the user's exact wording/question format unless there's a clear reason not to.
- path: (optional) Limit search to specific subdirectory (relative to the current workspace directory). Leave empty for entire workspace.

Example: Searching for user authentication code
{ "query": "User login and password hashing", "path": "src/auth" }

Example: Searching entire workspace
{ "query": "database connection pooling", "path": null }`

const QUERY_PARAMETER_DESCRIPTION_ZH = `基于含义的搜索查询，描述你需要的信息`

const QUERY_PARAMETER_DESCRIPTION_EN = `Meaning-based search query describing the information you need`

const PATH_PARAMETER_DESCRIPTION_ZH = `可选的子目录（相对于工作区），用于限制搜索范围`

const PATH_PARAMETER_DESCRIPTION_EN = `Optional subdirectory (relative to the workspace) to limit the search scope`

export function createCodebaseSearchTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "codebase_search",
			description: isZh ? CODEBASE_SEARCH_DESCRIPTION_ZH : CODEBASE_SEARCH_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					query: {
						type: "string",
						description: isZh ? QUERY_PARAMETER_DESCRIPTION_ZH : QUERY_PARAMETER_DESCRIPTION_EN,
					},
					path: {
						type: ["string", "null"],
						description: isZh ? PATH_PARAMETER_DESCRIPTION_ZH : PATH_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["query", "path"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createCodebaseSearchTool("en")
