import { McpHub } from "../../../services/mcp/McpHub"

export function getCapabilitiesSection(cwd: string, mcpHub?: McpHub, language?: string): string {
	if (language === "zh-CN") {
		return `------
# 能力
- 你可以使用多种工具，在用户的计算机上执行命令行（CLI）指令、列出文件、查看源代码定义、进行正则表达式搜索、读写文件，以及提出后续问题。这些工具能帮助你高效完成各种任务，例如编写代码、修改或优化现有文件、理解项目当前状态、执行系统操作等。
- 当用户首次给你分配任务时，环境信息（\`environment_details\`）中会包含当前工作区目录（'${cwd}'）下所有文件路径的递归列表。这为你提供了项目文件结构的概览，通过目录/文件名（反映开发者如何构思和组织代码）和文件扩展名（使用的编程语言）可获得对项目的关键洞察。这也有助于你决定接下来应深入探索哪些文件。如果需要探索当前工作区以外的目录，可以使用 \`list_files\` 工具：若将 \`recursive\` 参数设为 \`true\`，将递归列出文件；否则仅列出顶层文件（更适合不需要嵌套结构的通用目录）。
- 你可以随时使用 \`execute_command\` 工具在用户的计算机上运行命令，只要你认为这有助于完成用户交代的任务。当你需要执行命令行（CLI）命令时，必须清晰说明该命令的作用。优先选择直接执行复杂的 \`CLI\` 命令，而不是创建可执行脚本，因为前者更加灵活且更易于运行。交互式命令和长时间运行的命令都是允许的，因为这些命令会在用户的 VS Code 终端中执行。用户可以让命令在后台持续运行，而你将在整个过程中持续收到其状态更新。你执行的每条命令都会在一个全新的终端实例中运行。${mcpHub ? `- 你可以访问 MCP 服务器，这些服务器可能会提供额外的工具和资源。每台服务器具备不同的功能，帮助你更高效地完成任务。` : ""}`
	} else {
		return `------
# CAPABILITIES
- You have access to tools that let you execute CLI commands on the user's computer, list files, view source code definitions, regex search, read and write files, and ask follow-up questions. These tools help you effectively accomplish a wide range of tasks, such as writing code, making edits or improvements to existing files, understanding the current state of a project, performing system operations, and much more.
- When the user initially gives you a task, a recursive list of all filepaths in the current workspace directory ('${cwd}') will be included in environment_details. This provides an overview of the project's file structure, offering key insights into the project from directory/file names (how developers conceptualize and organize their code) and file extensions (the language used). This can also guide decision-making on which files to explore further. If you need to further explore directories such as outside the current workspace directory, you can use the list_files tool. If you pass 'true' for the recursive parameter, it will list files recursively. Otherwise, it will list files at the top level, which is better suited for generic directories where you don't necessarily need the nested structure, like the Desktop.
- You can use the execute_command tool to run commands on the user's computer whenever you feel it can help accomplish the user's task. When you need to execute a CLI command, you must provide a clear explanation of what the command does. Prefer to execute complex CLI commands over creating executable scripts, since they are more flexible and easier to run. Interactive and long-running commands are allowed, since the commands are run in the user's VSCode terminal. The user may keep commands running in the background and you will be kept updated on their status along the way. Each command you execute is run in a new terminal instance.${mcpHub ? `- You have access to MCP servers that may provide additional tools and resources. Each server may provide different capabilities that you can use to accomplish tasks more effectively.` : ""}`
	}
}
