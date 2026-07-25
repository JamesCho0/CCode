import type OpenAI from "openai"

const ACCESS_MCP_RESOURCE_DESCRIPTION_ZH = `请求访问由已连接的 MCP 服务器提供的资源。资源代表可用作上下文的数据源，例如文件、API 响应或系统信息。

参数：
- server_name：（必填）提供资源的 MCP 服务器名称
- uri：（必填）标识要访问的特定资源的 URI

示例：访问天气资源
{ "server_name": "weather-server", "uri": "weather://san-francisco/current" }

示例：从 MCP 服务器访问文件资源
{ "server_name": "filesystem-server", "uri": "file:///path/to/data.json" }`

const ACCESS_MCP_RESOURCE_DESCRIPTION_EN = `Request to access a resource provided by a connected MCP server. Resources represent data sources that can be used as context, such as files, API responses, or system information.

Parameters:
- server_name: (required) The name of the MCP server providing the resource
- uri: (required) The URI identifying the specific resource to access

Example: Accessing a weather resource
{ "server_name": "weather-server", "uri": "weather://san-francisco/current" }

Example: Accessing a file resource from an MCP server
{ "server_name": "filesystem-server", "uri": "file:///path/to/data.json" }`

const SERVER_NAME_PARAMETER_DESCRIPTION_ZH = `提供资源的 MCP 服务器名称`

const SERVER_NAME_PARAMETER_DESCRIPTION_EN = `The name of the MCP server providing the resource`

const URI_PARAMETER_DESCRIPTION_ZH = `标识要访问的特定资源的 URI`

const URI_PARAMETER_DESCRIPTION_EN = `The URI identifying the specific resource to access`

export function createAccessMcpResourceTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "access_mcp_resource",
			description: isZh ? ACCESS_MCP_RESOURCE_DESCRIPTION_ZH : ACCESS_MCP_RESOURCE_DESCRIPTION_EN,
			strict: true,
			parameters: {
				type: "object",
				properties: {
					server_name: {
						type: "string",
						description: isZh ? SERVER_NAME_PARAMETER_DESCRIPTION_ZH : SERVER_NAME_PARAMETER_DESCRIPTION_EN,
					},
					uri: {
						type: "string",
						description: isZh ? URI_PARAMETER_DESCRIPTION_ZH : URI_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["server_name", "uri"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createAccessMcpResourceTool("en")
