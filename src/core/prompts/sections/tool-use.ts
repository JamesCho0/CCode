export function getSharedToolUseSection(language?: string): string {
	if (language === "zh-CN") {
		return `------
# 工具使用规则
- 你有一组工具可以使用，这些工具将在用户批准后执行。
- 每次回复中必须至少调用一个工具，同时使用平台原生的工具调用机制。注：不要包含 XML 标记或示例。
- 为减少交互并更快完成任务，多个工具尽量在单次回复中集中按序调用。`
	} else {
		return `------
# TOOL USE
- You have access to a set of tools that are executed upon the user's approval.
- Use the provider-native tool-calling mechanism. Do not include XML markup or examples. You must call at least one tool per assistant response.
- Prefer calling as many tools as are reasonably needed in a single response to reduce back-and-forth and complete tasks faster.`
	}
}
