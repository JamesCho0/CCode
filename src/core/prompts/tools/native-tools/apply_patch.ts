import type OpenAI from "openai"

const APPLY_PATCH_DESCRIPTION_ZH = `使用精简的、面向文件的 diff 格式将补丁应用到文件。此工具支持创建新文件、删除文件以及通过精确更改更新现有文件。

补丁格式使用简单、人类可读的结构：

*** Begin Patch
[ 一个或多个文件节 ]
*** End Patch

每个文件节以以下三种头部之一开头：
- *** Add File: <path> - 创建新文件。后续每一行都是 + 行（初始内容）。
- *** Delete File: <path> - 删除现有文件。后面不跟任何内容。
- *** Update File: <path> - 就地修补现有文件。

对于 Update File 操作：
- 如果要重命名文件，可以紧接着 *** Move to: <new path>。
- 然后是一个或多个"块"，每个块由 @@ 引入（可选地后跟上下文，如类或函数名）。
- 在块内，每行以以下字符开头：
  - ' '（空格）表示上下文行（未更改）
  - '-' 表示要删除的行
  - '+' 表示要添加的行

上下文指南：
- 在每个更改的上方和下方各显示 3 行代码。
- 如果 3 行上下文不足以唯一标识位置，请使用 @@ 加上类/函数名。
- 对于深度嵌套的代码，可以使用多个 @@ 语句。

示例补丁：
*** Begin Patch
*** Add File: hello.txt
+Hello world
*** Update File: src/app.py
*** Move to: src/main.py
@@ def greet():
-print("Hi")
+print("Hello, world!")
*** Delete File: obsolete.txt
*** End Patch`

const APPLY_PATCH_DESCRIPTION_EN = `Apply patches to files using a stripped-down, file-oriented diff format. This tool supports creating new files, deleting files, and updating existing files with precise changes.

The patch format uses a simple, human-readable structure:

*** Begin Patch
[ one or more file sections ]
*** End Patch

Each file section starts with one of three headers:
- *** Add File: <path> - Create a new file. Every following line is a + line (the initial contents).
- *** Delete File: <path> - Remove an existing file. Nothing follows.
- *** Update File: <path> - Patch an existing file in place.

For Update File operations:
- May be immediately followed by *** Move to: <new path> if you want to rename the file.
- Then one or more "hunks", each introduced by @@ (optionally followed by context like a class or function name).
- Within a hunk each line starts with:
  - ' ' (space) for context lines (unchanged)
  - '-' for lines to remove
  - '+' for lines to add

Context guidelines:
- Show 3 lines of code above and below each change.
- Use @@ with a class/function name if 3 lines of context is insufficient to uniquely identify the location.
- Multiple @@ statements can be used for deeply nested code.

Example patch:
*** Begin Patch
*** Add File: hello.txt
+Hello world
*** Update File: src/app.py
*** Move to: src/main.py
@@ def greet():
-print("Hi")
+print("Hello, world!")
*** Delete File: obsolete.txt
*** End Patch`

const PATCH_PARAMETER_DESCRIPTION_ZH = `apply_patch 格式的完整补丁文本，以 '*** Begin Patch' 开头，以 '*** End Patch' 结尾。`

const PATCH_PARAMETER_DESCRIPTION_EN = `The complete patch text in the apply_patch format, starting with '*** Begin Patch' and ending with '*** End Patch'.`

export function createApplyPatchTool(language: string): OpenAI.Chat.ChatCompletionTool {
	const isZh = language === "zh-CN"

	return {
		type: "function",
		function: {
			name: "apply_patch",
			description: isZh ? APPLY_PATCH_DESCRIPTION_ZH : APPLY_PATCH_DESCRIPTION_EN,
			parameters: {
				type: "object",
				properties: {
					patch: {
						type: "string",
						description: isZh ? PATCH_PARAMETER_DESCRIPTION_ZH : PATCH_PARAMETER_DESCRIPTION_EN,
					},
				},
				required: ["patch"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

export default createApplyPatchTool("en")
