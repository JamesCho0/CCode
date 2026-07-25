import type OpenAI from "openai"

// ─── Constants ────────────────────────────────────────────────────────────────

/** Default maximum lines to return per file (Codex-inspired predictable limit) */
export const DEFAULT_LINE_LIMIT = 2000

/** Maximum characters per line before truncation */
export const MAX_LINE_LENGTH = 2000

/** Default indentation levels to include above anchor (0 = unlimited) */
export const DEFAULT_MAX_LEVELS = 0

// ─── Helper Functions ─────────────────────────────────────────────────────────

/**
 * Generates the file support note, optionally including image format support.
 *
 * @param supportsImages - Whether the model supports image processing
 * @param isZh - Whether to use Chinese text
 * @returns Support note string
 */
function getReadFileSupportsNote(supportsImages: boolean, isZh: boolean): string {
	if (supportsImages) {
		return isZh
			? `支持从 PDF 和 DOCX 文件中提取文本。自动处理并返回图像文件（PNG、JPG、JPEG、GIF、BMP、SVG、WEBP、ICO、AVIF）以供视觉分析。可能无法正确处理其他二进制文件。`
			: `Supports text extraction from PDF and DOCX files. Automatically processes and returns image files (PNG, JPG, JPEG, GIF, BMP, SVG, WEBP, ICO, AVIF) for visual analysis. May not handle other binary files properly.`
	}
	return isZh
		? `支持从 PDF 和 DOCX 文件中提取文本，但可能无法正确处理其他二进制文件。`
		: `Supports text extraction from PDF and DOCX files, but may not handle other binary files properly.`
}

// ─── Types ────────────────────────────────────────────────────────────────────

/**
 * Options for creating the read_file tool definition.
 */
export interface ReadFileToolOptions {
	/** Whether the model supports image processing (default: false) */
	supportsImages?: boolean
	/** Language code for i18n (default: "en") */
	language?: string
}

// ─── Schema Builder ───────────────────────────────────────────────────────────

/**
 * Creates the read_file tool definition with Codex-inspired modes.
 *
 * Two reading modes are supported:
 *
 * 1. **Slice Mode** (default): Simple offset/limit reading
 *    - Reads contiguous lines starting from `offset` (1-based, default: 1)
 *    - Limited to `limit` lines (default: 2000)
 *    - Predictable and efficient for agent planning
 *
 * 2. **Indentation Mode**: Semantic code block extraction
 *    - Anchored on a specific line number (1-based)
 *    - Extracts the block containing that line plus context
 *    - Respects code structure based on indentation hierarchy
 *    - Useful for extracting functions, classes, or logical blocks
 *
 * @param options - Configuration options for the tool
 * @returns Native tool definition for read_file
 */
export function createReadFileTool(options: ReadFileToolOptions = {}): OpenAI.Chat.ChatCompletionTool {
	const { supportsImages = false, language = "en" } = options
	const isZh = language === "zh-CN"

	// Build description based on capabilities
	const descriptionIntro = isZh
		? "读取文件并返回带行号的内容，用于 diff 或讨论。重要提示：此工具每次调用仅读取一个文件。如果需要多个文件，请并行发起多个 read_file 调用。"
		: "Read a file and return its contents with line numbers for diffing or discussion. IMPORTANT: This tool reads exactly one file per call. If you need multiple files, issue multiple parallel read_file calls."

	const modeDescription = isZh
		? ` 支持两种模式：'slice'（默认）按偏移量/限制顺序读取行；'indentation' 根据缩进层次提取锚点行周围的完整语义代码块。` +
			` Slice 模式适用于初始文件探索、理解整体结构、读取配置/数据文件，或需要特定行范围时。当你没有目标行号时使用它。` +
			` 当你从搜索结果、错误消息或定义查找中获得特定行号时，优先使用 indentation 模式——它保证返回完整、语法正确的代码块，不会在函数中间截断。` +
			` 重要提示：Indentation 模式需要 anchor_line 才有意义。没有它，只返回头部内容（导入语句）。`
		: ` Supports two modes: 'slice' (default) reads lines sequentially with offset/limit; 'indentation' extracts complete semantic code blocks around an anchor line based on indentation hierarchy.` +
			` Slice mode is ideal for initial file exploration, understanding overall structure, reading configuration/data files, or when you need a specific line range. Use it when you don't have a target line number.` +
			` PREFER indentation mode when you have a specific line number from search results, error messages, or definition lookups - it guarantees complete, syntactically valid code blocks without mid-function truncation.` +
			` IMPORTANT: Indentation mode requires anchor_line to be useful. Without it, only header content (imports) is returned.`

	const limitNote = isZh
		? ` 默认每个文件最多返回 ${DEFAULT_LINE_LIMIT} 行。超过 ${MAX_LINE_LENGTH} 个字符的行将被截断。`
		: ` By default, returns up to ${DEFAULT_LINE_LIMIT} lines per file. Lines longer than ${MAX_LINE_LENGTH} characters are truncated.`

	const description =
		descriptionIntro +
		modeDescription +
		limitNote +
		" " +
		getReadFileSupportsNote(supportsImages, isZh) +
		(isZh
			? ` 示例：{ path: 'src/app.ts' }` +
				` 示例（indentation 模式）：{ path: 'src/app.ts', mode: 'indentation', indentation: { anchor_line: 42 } }`
			: ` Example: { path: 'src/app.ts' }` +
				` Example (indentation mode): { path: 'src/app.ts', mode: 'indentation', indentation: { anchor_line: 42 } }`)

	const indentationProperties: Record<string, unknown> = {
		anchor_line: {
			type: "integer",
			description: isZh
				? "用于锚定提取的基于 1 的行号。对于有意义的 indentation 模式结果是必需的。提取器找到包含此行的语义块（函数、方法、类）并完整返回。没有 anchor_line 时，indentation 模式默认为第 1 行，仅返回导入/头部内容。从以下来源获取 anchor_line：搜索结果、错误堆栈跟踪、定义查找、codebase_search 结果或压缩文件摘要（例如 '14--28 | export class UserService' 表示 anchor_line=14）。"
				: "1-based line number to anchor the extraction. REQUIRED for meaningful indentation mode results. The extractor finds the semantic block (function, method, class) containing this line and returns it completely. Without anchor_line, indentation mode defaults to line 1 and returns only imports/header content. Obtain anchor_line from: search results, error stack traces, definition lookups, codebase_search results, or condensed file summaries (e.g., '14--28 | export class UserService' means anchor_line=14).",
		},
		max_levels: {
			type: "integer",
			description: isZh
				? `锚点上方要包含的最大缩进级别数（indentation 模式，0 = 无限制（默认））。值越大包含的父级上下文越多。`
				: `Maximum indentation levels to include above the anchor (indentation mode, 0 = unlimited (default)). Higher values include more parent context.`,
		},
		include_siblings: {
			type: "boolean",
			description: isZh
				? "包含与锚点块处于相同缩进级别的兄弟块（indentation 模式，默认：false）。用于查看类中的相关方法。"
				: "Include sibling blocks at the same indentation level as the anchor block (indentation mode, default: false). Useful for seeing related methods in a class.",
		},
		include_header: {
			type: "boolean",
			description: isZh
				? "在输出顶部包含文件头部内容（导入、模块级注释）（indentation 模式，默认：true）。"
				: "Include file header content (imports, module-level comments) at the top of output (indentation mode, default: true).",
		},
		max_lines: {
			type: "integer",
			description: isZh
				? "indentation 模式返回行数的硬性上限。作为顶层 'limit' 参数的独立限制。"
				: "Hard cap on lines returned for indentation mode. Acts as a separate limit from the top-level 'limit' parameter.",
		},
	}

	const properties: Record<string, unknown> = {
		path: {
			type: "string",
			description: isZh
				? "要读取的文件路径，相对于工作区"
				: "Path to the file to read, relative to the workspace",
		},
		mode: {
			type: "string",
			enum: ["slice", "indentation"],
			description: isZh
				? "读取模式。'slice'（默认）：按偏移量/限制顺序读取行——用于一般文件探索或没有目标行号时（可能在函数中间截断代码）。'indentation'：提取包含 anchor_line 的完整语义代码块——当有行号时优先使用，因为它保证返回完整、有效的代码块。警告：不要在不指定 indentation.anchor_line 的情况下使用 indentation 模式，否则只会返回头部内容。"
				: "Reading mode. 'slice' (default): read lines sequentially with offset/limit - use for general file exploration or when you don't have a target line number (may truncate code mid-function). 'indentation': extract complete semantic code blocks containing anchor_line - PREFERRED when you have a line number because it guarantees complete, valid code blocks. WARNING: Do not use indentation mode without specifying indentation.anchor_line, or you will only get header content.",
		},
		offset: {
			type: "integer",
			description: isZh
				? "基于 1 的行偏移量，从此处开始读取（slice 模式，默认：1）"
				: "1-based line offset to start reading from (slice mode, default: 1)",
		},
		limit: {
			type: "integer",
			description: isZh
				? `要返回的最大行数（slice 模式，默认：${DEFAULT_LINE_LIMIT}）`
				: `Maximum number of lines to return (slice mode, default: ${DEFAULT_LINE_LIMIT})`,
		},
		indentation: {
			type: "object",
			description: isZh
				? "Indentation 模式选项。仅在 mode='indentation' 时使用。你必须指定 anchor_line 才能获得有用的结果——它决定要提取哪个代码块。"
				: "Indentation mode options. Only used when mode='indentation'. You MUST specify anchor_line for useful results - it determines which code block to extract.",
			properties: indentationProperties,
			required: [],
			additionalProperties: false,
		},
	}

	return {
		type: "function",
		function: {
			name: "read_file",
			description,
			strict: true,
			parameters: {
				type: "object",
				properties,
				required: ["path"],
				additionalProperties: false,
			},
		},
	} satisfies OpenAI.Chat.ChatCompletionTool
}

/**
 * Default read_file tool with all parameters
 */
export const read_file = createReadFileTool()
