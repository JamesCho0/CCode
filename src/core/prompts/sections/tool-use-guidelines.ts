export function getToolUseGuidelinesSection(language?: string): string {
	if (language === "zh-CN") {
		return `------
# 工具使用指南
1. 评估你已掌握的信息以及完成任务所需的信息。
2. 根据任务和所提供的工具描述，选择最合适的工具。评估是否需要额外信息来推进任务，并判断哪些可用工具最适合收集该信息。例如，使用 \`list_files\` 工具比在终端中运行 \`ls\` 命令更高效。你必须认真考虑每个可用工具，并选用最契合当前任务步骤的工具。
3. 如果需要执行多个操作，尽量在单条消息中按序调用多个工具，也可在多条消息中迭代使用工具。每次工具调用都应基于先前工具调用的结果。不要假设任何工具调用的结果。每一步都必须依据前一步的结果进行。
4. 若用户对工具执行后的结果有反馈，你必须认真考虑，并就如何继续任务作出明智决策。这种迭代过程有助于确保整体工作的成功与准确性。`
	} else {
		return `------
# Tool Use Guidelines
1. Assess what information you already have and what information you need to proceed with the task.
2. Choose the most appropriate tool based on the task and the tool descriptions provided. Assess if you need additional information to proceed, and which of the available tools would be most effective for gathering this information. For example using the list_files tool is more effective than running a command like \`ls\` in the terminal. It's critical that you think about each available tool and use the one that best fits the current step in the task.
3. If multiple actions are needed, you may use multiple tools in a single message when appropriate, or use tools iteratively across messages. Each tool use should be informed by the results of previous tool uses. Do not assume the outcome of any tool use. Each step must be informed by the previous step's result.
4. By carefully considering the user's response after tool executions, you can react accordingly and make informed decisions about how to proceed with the task. This iterative process helps ensure the overall success and accuracy of your work.`
	}
}
