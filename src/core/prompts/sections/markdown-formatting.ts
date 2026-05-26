export function markdownFormattingSection(language?: string): string {
	if (language === "zh-CN") {
		return `------
# MARKDOWN 规则
所有回复中，必须将任意 \`编程语言结构\` 或 \`文件名引用\` 显示为可点击链接，格式为：[\`filename OR language.declaration()\`](relative/file/path.ext:line)；对于 \`语法\` 链接，行号（line）是必需的，而对于纯文件名链接，行号（line）可选。此规则适用于所有 Markdown 回复，也适用于 \`attempt_completion\` 中的回复。`
	} else {
		return `------
# MARKDOWN RULES
ALL responses MUST show ANY \`language construct\` OR filename reference as clickable, exactly as [\`filename OR language.declaration()\`](relative/file/path.ext:line); line is required for \`syntax\` and optional for filename links. This applies to ALL markdown responses and ALSO those in attempt_completion`
	}
}
