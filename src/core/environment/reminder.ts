import { TodoItem, TodoStatus } from "@roo-code/types"

/**
 * Format the reminders section as a markdown block, with basic instructions.
 * Supports Chinese (zh-CN) and English (default) languages.
 */
export function formatReminderSection(todoList?: TodoItem[], language?: string): string {
	const isChinese = language === "zh-CN"

	if (!todoList || todoList.length === 0) {
		return isChinese
			? "\n# TODO List Status\n你还没有创建待办事项列表。如果你的任务比较复杂或包含多个步骤，请使用 `update_todo_list` 工具来创建一个。"
			: "\n# TODO List Status\nYou have not created a todo list yet. Create one with `update_todo_list` if your task is complicated or involves multiple steps."
	}
	const statusMap: Record<TodoStatus, string> = {
		pending: "Pending",
		in_progress: "In Progress",
		completed: "Completed",
	}
	const lines: string[] = [
		"\n# TODO List Status",
		isChinese
			? "以下是你当前针对此任务的列表，提醒你当前任务的进度。请在任务进展过程中及时更新。"
			: "Below is your current list of reminders for this task. Keep them updated as you progress.",
		"",
	]

	lines.push("| # | Content | Status |")
	lines.push("|---|---------|--------|")
	todoList.forEach((item, idx) => {
		const escapedContent = item.content.replace(/\\/g, "\\\\").replace(/\|/g, "\\|")
		lines.push(`| ${idx + 1} | ${escapedContent} | ${statusMap[item.status] || item.status} |`)
	})
	lines.push("")

	lines.push(
		isChinese
			? "**重要提示**：当任务状态发生变化时，请记得调用 `update_todo_list` 工具来更新你的进度。"
			: "**IMPORTANT**: When task status changes, remember to call the `update_todo_list` tool to update your progress.",
		"",
	)
	return lines.join("\n")
}
