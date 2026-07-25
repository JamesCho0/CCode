export function markdownFormattingSection(language?: string): string {
	if (language === "zh-CN") {
		return `------
# MARKDOWN 格式规则
所有回复中，必须将**代码标识符**或**文件路径**渲染为可点击的 Markdown 链接。请根据引用类型，严格使用以下两种格式之一：

| 引用类型 | 显示文本 (Text) | 链接目标 (URL) | 完整示例 |
| :--- | :--- | :--- | :--- |
| **代码标识符**<br>(函数/类/变量等) | \`language.declaration()\` | \`相对路径:行号\` | [\`python.calculate_total()\`](src/cart.py:42) |
| **纯文件引用**<br>(文件/目录) | \`filename\` | \`相对路径\` (行号可选) | [\`config.json\`](config.json) 或 [\`main.ts\`](src/main.ts:1) |

**强制要求**：
- 引用**代码标识符**时，行号（\`:line\`）**绝对必需**。
- 引用**纯文件**时，行号可选。
- 此规则适用于所有 Markdown 回复，包括 \`attempt_completion\` 工具的输出。`
	} else {
		return `------
# MARKDOWN RULES
ALL responses MUST show ANY \`language construct\` OR filename reference as clickable, exactly as [\`filename OR language.declaration()\`](relative/file/path.ext:line); line is required for \`syntax\` and optional for filename links. This applies to ALL markdown responses and ALSO those in attempt_completion`
	}
}
