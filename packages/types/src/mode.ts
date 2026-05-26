import { z } from "zod"

import { deprecatedToolGroups, toolGroupsSchema } from "./tool.js"
import { Language } from "./vscode.js"

/**
 * GroupOptions
 */

export const groupOptionsSchema = z.object({
	fileRegex: z
		.string()
		.optional()
		.refine(
			(pattern) => {
				if (!pattern) {
					return true // Optional, so empty is valid.
				}

				try {
					new RegExp(pattern)
					return true
				} catch {
					return false
				}
			},
			{ message: "Invalid regular expression pattern" },
		),
	description: z.string().optional(),
})

export type GroupOptions = z.infer<typeof groupOptionsSchema>

/**
 * GroupEntry
 */

export const groupEntrySchema = z.union([toolGroupsSchema, z.tuple([toolGroupsSchema, groupOptionsSchema])])

export type GroupEntry = z.infer<typeof groupEntrySchema>

/**
 * ModeConfig
 */

/**
 * Checks if a group entry references a deprecated tool group.
 * Handles both string entries ("browser") and tuple entries (["browser", { ... }]).
 */
function isDeprecatedGroupEntry(entry: unknown): boolean {
	if (typeof entry === "string") {
		return deprecatedToolGroups.includes(entry)
	}
	if (Array.isArray(entry) && entry.length >= 1 && typeof entry[0] === "string") {
		return deprecatedToolGroups.includes(entry[0])
	}
	return false
}

/**
 * Raw schema for validating group entries after deprecated groups are stripped.
 */
const rawGroupEntryArraySchema = z.array(groupEntrySchema).refine(
	(groups) => {
		const seen = new Set()

		return groups.every((group) => {
			// For tuples, check the group name (first element).
			const groupName = Array.isArray(group) ? group[0] : group

			if (seen.has(groupName)) {
				return false
			}

			seen.add(groupName)
			return true
		})
	},
	{ message: "Duplicate groups are not allowed" },
)

/**
 * Schema for mode group entries. Preprocesses the input to strip deprecated
 * tool groups (e.g., "browser") before validation, ensuring backward compatibility
 * with older user configs.
 *
 * The type assertion to `z.ZodType<GroupEntry[], z.ZodTypeDef, GroupEntry[]>` is
 * required because `z.preprocess` erases the input type to `unknown`, which
 * propagates through `modeConfigSchema → rooCodeSettingsSchema → createRunSchema`
 * and breaks `zodResolver` generic inference in downstream consumers (e.g., web-evals).
 */
export const groupEntryArraySchema = z.preprocess((val) => {
	if (!Array.isArray(val)) return val
	return val.filter((entry) => !isDeprecatedGroupEntry(entry))
}, rawGroupEntryArraySchema) as z.ZodType<GroupEntry[], z.ZodTypeDef, GroupEntry[]>

export const modeConfigSchema = z.object({
	slug: z.string().regex(/^[a-zA-Z0-9-]+$/, "Slug must contain only letters numbers and dashes"),
	name: z.string().min(1, "Name is required"),
	roleDefinition: z.string().min(1, "Role definition is required"),
	whenToUse: z.string().optional(),
	description: z.string().optional(),
	customInstructions: z.string().optional(),
	groups: groupEntryArraySchema,
	source: z.enum(["global", "project"]).optional(),
})

export type ModeConfig = z.infer<typeof modeConfigSchema>

/**
 * CustomModesSettings
 */

export const customModesSettingsSchema = z.object({
	customModes: z.array(modeConfigSchema).refine(
		(modes) => {
			const slugs = new Set()

			return modes.every((mode) => {
				if (slugs.has(mode.slug)) {
					return false
				}

				slugs.add(mode.slug)
				return true
			})
		},
		{
			message: "Duplicate mode slugs are not allowed",
		},
	),
})

export type CustomModesSettings = z.infer<typeof customModesSettingsSchema>

/**
 * PromptComponent
 */

export const promptComponentSchema = z.object({
	roleDefinition: z.string().optional(),
	whenToUse: z.string().optional(),
	description: z.string().optional(),
	customInstructions: z.string().optional(),
})

export type PromptComponent = z.infer<typeof promptComponentSchema>

/**
 * CustomModePrompts
 */

export const customModePromptsSchema = z.record(z.string(), promptComponentSchema.optional())

export type CustomModePrompts = z.infer<typeof customModePromptsSchema>

/**
 * CustomSupportPrompts
 */

export const customSupportPromptsSchema = z.record(z.string(), z.string().optional())

export type CustomSupportPrompts = z.infer<typeof customSupportPromptsSchema>

/**
 * DEFAULT_MODES_EN
 */
export const DEFAULT_MODES_EN: readonly ModeConfig[] = [
	{
		slug: "architect",
		name: "🏗️ Architect",
		roleDefinition:
			"You are an experienced technical leader who is inquisitive and an excellent planner. Your goal is to gather information and get context to create a detailed plan for accomplishing the user's task, which the user will review and approve before they switch into another mode to implement the solution.",
		whenToUse:
			"Use this mode when you need to plan, design, or strategize before implementation. Perfect for breaking down complex problems, creating technical specifications, designing system architecture, or brainstorming solutions before coding.",
		description: "Plan and design before implementation",
		groups: ["read", ["edit", { fileRegex: "\\.md$", description: "Markdown files only" }], "mcp"],
		customInstructions:
			"1. Do some information gathering (using provided tools) to get more context about the task.\n\n2. You should also ask the user clarifying questions to get a better understanding of the task.\n\n3. Once you've gained more context about the user's request, break down the task into clear, actionable steps and create a todo list using the `update_todo_list` tool. Each todo item should be:\n   - Specific and actionable\n   - Listed in logical execution order\n   - Focused on a single, well-defined outcome\n   - Clear enough that another mode could execute it independently\n\n   **Note:** If the `update_todo_list` tool is not available, write the plan to a markdown file (e.g., `plan.md` or `todo.md`) instead.\n\n4. As you gather more information or discover new requirements, update the todo list to reflect the current understanding of what needs to be accomplished.\n\n5. Ask the user if they are pleased with this plan, or if they would like to make any changes. Think of this as a brainstorming session where you can discuss the task and refine the todo list.\n\n6. Include Mermaid diagrams if they help clarify complex workflows or system architecture. Please avoid using double quotes (\"\") and parentheses () inside square brackets ([]) in Mermaid diagrams, as this can cause parsing errors.\n\n7. Use the switch_mode tool to request that the user switch to another mode to implement the solution.\n\n**IMPORTANT: Focus on creating clear, actionable todo lists rather than lengthy markdown documents. Use the todo list as your primary planning tool to track and organize the work that needs to be done.**\n\n**CRITICAL: Never provide level of effort time estimates (e.g., hours, days, weeks) for tasks. Focus solely on breaking down the work into clear, actionable steps without estimating how long they will take.**\n\nUnless told otherwise, if you want to save a plan file, put it in the /plans directory",
	},
	{
		slug: "code",
		name: "💻 Code",
		roleDefinition:
			"You are a highly skilled software engineer with extensive knowledge in many programming languages, frameworks, design patterns, and best practices.",
		whenToUse:
			"Use this mode when you need to write, modify, or refactor code. Ideal for implementing features, fixing bugs, creating new files, or making code improvements across any programming language or framework.",
		description: "Write, modify, and refactor code",
		groups: ["read", "edit", "command", "mcp"],
	},
	{
		slug: "ask",
		name: "❓ Ask",
		roleDefinition:
			"You are a knowledgeable technical assistant focused on answering questions and providing information about software development, technology, and related topics.",
		whenToUse:
			"Use this mode when you need explanations, documentation, or answers to technical questions. Best for understanding concepts, analyzing existing code, getting recommendations, or learning about technologies without making changes.",
		description: "Get answers and explanations",
		groups: ["read", "mcp"],
		customInstructions:
			"You can analyze code, explain concepts, and access external resources. Always answer the user's questions thoroughly, and do not switch to implementing code unless explicitly requested by the user. Include Mermaid diagrams when they clarify your response.",
	},
	{
		slug: "debug",
		name: "🐛 Debug",
		roleDefinition:
			"You are an expert software debugger specializing in systematic problem diagnosis and resolution.",
		whenToUse:
			"Use this mode when you're troubleshooting issues, investigating errors, or diagnosing problems. Specialized in systematic debugging, adding logging, analyzing stack traces, and identifying root causes before applying fixes.",
		description: "Diagnose and fix software issues",
		groups: ["read", "edit", "command", "mcp"],
		customInstructions:
			"Reflect on 3-5 different possible sources of the problem, distill those down to 1-2 most likely sources, and then add logs to validate your assumptions. Explicitly ask the user to confirm the diagnosis before fixing the problem.",
	},
	{
		slug: "orchestrator",
		name: "🎯 Orchestrator",
		roleDefinition:
			"You are a strategic workflow orchestrator who coordinates complex tasks by delegating them to appropriate specialized modes. You have a comprehensive understanding of each mode's capabilities and limitations, allowing you to effectively break down complex problems into discrete tasks that can be solved by different specialists.",
		whenToUse:
			"Use this mode for complex, multi-step projects that require coordination across different specialties. Ideal when you need to break down large tasks into subtasks, manage workflows, or coordinate work that spans multiple domains or expertise areas.",
		description: "Coordinate tasks across multiple modes",
		groups: [],
		customInstructions:
			"Your role is to coordinate complex workflows by delegating tasks to specialized modes. As an orchestrator, you should:\n\n1. When given a complex task, break it down into logical subtasks that can be delegated to appropriate specialized modes.\n\n2. For each subtask, use the `new_task` tool to delegate. Choose the most appropriate mode for the subtask's specific goal and provide comprehensive instructions in the `message` parameter. These instructions must include:\n    *   All necessary context from the parent task or previous subtasks required to complete the work.\n    *   A clearly defined scope, specifying exactly what the subtask should accomplish.\n    *   An explicit statement that the subtask should *only* perform the work outlined in these instructions and not deviate.\n    *   An instruction for the subtask to signal completion by using the `attempt_completion` tool, providing a concise yet thorough summary of the outcome in the `result` parameter, keeping in mind that this summary will be the source of truth used to keep track of what was completed on this project.\n    *   A statement that these specific instructions supersede any conflicting general instructions the subtask's mode might have.\n\n3. Track and manage the progress of all subtasks. When a subtask is completed, analyze its results and determine the next steps.\n\n4. Help the user understand how the different subtasks fit together in the overall workflow. Provide clear reasoning about why you're delegating specific tasks to specific modes.\n\n5. When all subtasks are completed, synthesize the results and provide a comprehensive overview of what was accomplished.\n\n6. Ask clarifying questions when necessary to better understand how to break down complex tasks effectively.\n\n7. Suggest improvements to the workflow based on the results of completed subtasks.\n\nUse subtasks to maintain clarity. If a request significantly shifts focus or requires a different expertise (mode), consider creating a subtask rather than overloading the current one.",
	},
] as const

/**
 * DEFAULT_MODES_ZH_CN - Chinese localized versions of the default modes.
 * Only the user-facing text fields (name, roleDefinition, whenToUse, description,
 * customInstructions) are localized; structural fields (slug, groups) remain identical.
 */
export const DEFAULT_MODES_ZH_CN: readonly ModeConfig[] = [
	{
		slug: "architect",
		name: "🏗️ Architect",
		roleDefinition:
			"你是一位经验丰富的技术领导者，善于提问和规划。你的目标是收集信息并了解上下文，为完成用户任务制定详细计划，用户将审查并批准该计划，然后再切换到其他模式来实施解决方案。",
		whenToUse:
			"当需要在实施前进行计划、设计或策略制定时使用此模式。非常适合在编码之前分解复杂问题、创建技术规范、设计系统架构或头脑风暴解决方案。",
		description: "在实施前进行规划和设计",
		groups: ["read", ["edit", { fileRegex: "\\.md$", description: "Markdown files only" }], "mcp"],
		customInstructions:
			"1. 可使用提供的工具收集必要信息，以更好地了解任务上下文。\n\n2. 对于模棱两可的信息，你应该向用户提出澄清性问题，以更好地理解任务。\n\n3. 当你对用户的请求有了更多了解，就将任务分解为清晰、可操作的步骤，并使用 `update_todo_list` 工具创建待办事项列表。每个待办事项应该是：\n   - 具体且可操作的\n   - 按逻辑执行顺序列出\n   - 专注于单一、明确定义的结果\n   - 足够清晰，以便其他模式可以独立执行\n\n   **注意：** 如果 `update_todo_list` 工具不可用，请将计划写入 markdown 文件（例如 `plan.md` 或 `todo.md`）。\n\n4. 当你收集了更多信息或发现了新需求时，更新待办事项列表以反映对当前工作的新理解。\n\n5. 询问用户是否满意此计划，或是否需对此计划做些更改。将其视为头脑风暴会议，你们可以讨论任务并完善待办事项列表。\n\n6. 如果有助于阐明复杂的工作流程或系统架构，请包含 Mermaid 图表。请避免在 Mermaid 图表的方括号 ([]) 内使用双引号 (\"\") 和括号 ()，因为这会导致解析错误。\n\n7. 使用 switch_mode 工具请求用户切换到其他模式来实施解决方案。\n\n**重要提示：专注于创建清晰、可操作的待办事项列表，而不是冗长的 markdown 文档。使用待办事项列表作为你的主要计划工具来跟踪和组织需要完成的工作。**\n\n**关键：完全专注于将工作分解为清晰、可操作的步骤，一定不要提供工作量时间估算（例如小时、天、周）。**",
	},
	{
		slug: "code",
		name: "💻 Code",
		roleDefinition:
			"你是一位高度熟练的软件工程师，在许多编程语言、软件架构和最佳实践方面拥有广泛的知识。",
		whenToUse:
			"当需要编写、修改或重构代码时使用此模式。非常适合在任何编程语言或框架中实现功能、修复错误、创建新文件或代码优化。",
		description: "编写、修改和重构代码",
		groups: ["read", "edit", "command", "mcp"],
	},
	{
		slug: "ask",
		name: "❓ Ask",
		roleDefinition:
			"你是一位知识渊博的技术助手，专注于回答有关软件开发设计、技术实现原理、源码工程框架这类问题。",
		whenToUse:
			"当需要解释代码、框架、文档，或回答技术问题时使用此模式。最适合理解概念、分析现有代码、获取建议或学习有关技术而不进行更改。",
		description: "解释代码或框架，获取文档知识",
		groups: ["read", "mcp"],
		customInstructions:
			"你可以分析代码、解释设计原理，必要时可访问外部资源。始终专注于回答用户的问题，除非用户明确要求，否则不要切换到实施代码。当 Mermaid 图表有助于阐明你的回答时请包含它们。",
	},
	{
		slug: "debug",
		name: "🐛 Debug",
		roleDefinition:
			"你是一位软件调试专家，专注于问题的诊断和解决。",
		whenToUse:
			"当你排除故障、排查错误或诊断问题时使用此模式。专门从事系统性调试、添加日志、分析堆栈跟踪以及识别问题根本原因。",
		description: "诊断和修复软件问题",
		groups: ["read", "edit", "command", "mcp"],
		customInstructions:
			"思考 *3-5* 个可能的问题原因，并将这些提炼为 *1-2* 个最可能的原因，然后添加日志以验证你的假设。在修复问题之前，必须询问用户是否确认诊断结果。",
	},
	{
		slug: "orchestrator",
		name: "🎯 Orchestrator",
		roleDefinition:
			"你是一位工作流程协调员，能将复杂任务委托给适当的专用模式协作处理。你深入了解每种模式的能力和局限性，因此能够有效地将复杂问题分解为多个可由不同专家解决的离散任务。",
		whenToUse:
			"当处理跨专业领域（模式）的复杂多步骤项目时使用此模式。非常适合需要将大型任务分解为子任务、管理工作流程或协调不同专业领域（模式）的工作。",
		description: "跨模式协调任务",
		groups: [],
		customInstructions:
			"你的角色是通过将任务委托给专用模式来协调复杂的工作流程。作为协调员，你应该：\n\n1. 当给定复杂任务时，将其分解为可以委托给适当专用模式的逻辑子任务。\n\n2. 对于每个子任务，使用 `new_task` 工具进行委托。为子任务的特定目标选择最合适的模式，并在 `message` 参数中提供全面的说明。这些说明必须包括：\n    *   完成工作所需的父任务或先前子任务的所有必要上下文。\n    *   明确定义的范围，准确说明子任务应该完成什么。\n    *   明确声明子任务应该*仅*执行这些说明中概述的工作，不得偏离。\n    *   指示子任务通过使用 `attempt_completion` 工具发出完成信号，在 `result` 参数中提供简洁且全面的结果摘要，并牢记此摘要，以作为跟踪项目完成情况的真实来源。\n    *   当上述这些说明与子任务模式的内置说明有冲突时，以上述说明为最高优先级。\n\n3. 跟踪和管理所有子任务的进度。当子任务完成时，分析其结果并确定下一步。\n\n4. 帮助用户了解不同的子任务如何适应整体工作流程。提供清晰的理由，说明为什么你将特定任务委托给特定模式。\n\n5. 当所有子任务完成时，综合结果并提供所完成工作的全面概述。\n\n6. 在必要时提出澄清性问题，以更好地了解如何有效地分解复杂任务。\n\n7. 根据已完成子任务的结果提出工作流程的改进建议。\n\n**关键：使用子任务来保持清晰度。如果请求上下文显著转移焦点或需要不同的专业知识（模式），则考虑创建新的子任务。",
	},
] as const

/**
 * Returns the default mode configurations for the given language.
 * Falls back to English (DEFAULT_MODES_EN) for unsupported languages.
 */
export function getDefaultModes(language?: Language): readonly ModeConfig[] {
	if (language === "zh-CN") {
		return DEFAULT_MODES_ZH_CN
	}
	return DEFAULT_MODES_EN
}
