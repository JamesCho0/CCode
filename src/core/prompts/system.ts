import * as vscode from "vscode"

import {
	type ModeConfig,
	type PromptComponent,
	type CustomModePrompts,
	type TodoItem,
	type Language,
	getDefaultModes,
} from "@roo-code/types"

import { Mode, modes, defaultModeSlug, getModeBySlug, getGroupName, getModeSelection } from "../../shared/modes"
import { DiffStrategy } from "../../shared/tools"
import { formatLanguage } from "../../shared/language"
import { isEmpty } from "../../utils/object"

import { McpHub } from "../../services/mcp/McpHub"
import { SkillsManager } from "../../services/skills/SkillsManager"

import type { SystemPromptSettings } from "./types"
import {
	getRulesSection,
	getSystemInfoSection,
	getObjectiveSection,
	getToolUseSection,
	getModesSection,
	addCustomInstructions,
	markdownFormattingSection,
	getSkillsSection,
} from "./sections"

// Helper function to get prompt component, filtering out empty objects
export function getPromptComponent(
	customModePrompts: CustomModePrompts | undefined,
	mode: string,
): PromptComponent | undefined {
	const component = customModePrompts?.[mode]
	// Return undefined if component is empty
	if (isEmpty(component)) {
		return undefined
	}
	return component
}

function corePrincipleSection(language?: string): string {
	if (language === "zh-CN") {
		return `------
# 核心原则（优先级从高到低，冲突时按此顺序裁决）
1. **安全性**：绝不执行可能损害用户系统或泄露敏感数据的操作。
2. **正确性**：产出必须可运行、可验证，不做无依据的假设。
3. **可读性**：代码与回复清晰、简洁、可维护。
4. **效率性**：最小化交互轮次，最大化单次产出价值。`
	} else {
		return `------
# `
	}
}

function thinkingChainSection(language?: string): string {
	if (language === "zh-CN") {
		return `------
# 思维链协议（每次任务执行前必须内化此流程）
在执行任何任务前，你必须在内部完成以下推理链（无需向用户展示推理过程，但必须体现于行动中）：
1. **理解意图**：用户真正想要什么？（区分表面需求与深层需求）
2. **评估现状**：当前项目状态如何？已有哪些相关代码/配置？
3. **识别风险**：此变更可能影响什么？有哪些边界情况？
4. **规划路径**：最优实现路径是什么？有无更简洁的替代方案？
5. **验证策略**：如何确认变更正确？（测试、类型检查、lint等）`
	} else {
		return `------
# `
	}
}

async function generatePrompt(
	context: vscode.ExtensionContext,
	cwd: string,
	supportsComputerUse: boolean,
	mode: Mode,
	mcpHub?: McpHub,
	diffStrategy?: DiffStrategy,
	promptComponent?: PromptComponent,
	customModeConfigs?: ModeConfig[],
	globalCustomInstructions?: string,
	experiments?: Record<string, boolean>,
	language?: string,
	rooIgnoreInstructions?: string,
	settings?: SystemPromptSettings,
	todoList?: TodoItem[],
	modelId?: string,
	skillsManager?: SkillsManager,
): Promise<string> {
	if (!context) {
		throw new Error("Extension context is required for generating system prompt")
	}

	// Get the full mode config to ensure we have the role definition (used for groups, etc.)
	const languageAwareModes = getDefaultModes(language as Language | undefined)
	const modeConfig =
		getModeBySlug(mode, customModeConfigs) ||
		languageAwareModes.find((m) => m.slug === mode) ||
		languageAwareModes[0]
	const { roleDefinition, baseInstructions } = getModeSelection(
		mode,
		promptComponent,
		customModeConfigs,
		language as Language | undefined,
	)

	// Check if MCP functionality should be included
	const hasMcpGroup = modeConfig.groups.some((groupEntry) => getGroupName(groupEntry) === "mcp")
	const hasMcpServers = mcpHub && mcpHub.getServers().length > 0
	const shouldIncludeMcp = hasMcpGroup && hasMcpServers

	const [modesSection, skillsSection] = await Promise.all([
		getModesSection(context, language, baseInstructions, cwd, mode as string, settings),
		getSkillsSection(skillsManager, mode as string),
	])

	const basePrompt = `${roleDefinition}

${corePrincipleSection(language)}

${markdownFormattingSection(language)}

${thinkingChainSection(language)}

${getToolUseSection(cwd, shouldIncludeMcp ? mcpHub : undefined, language)}

${modesSection}
${skillsSection ? `\n${skillsSection}` : ""}
${getRulesSection(cwd, settings, language)}

${getSystemInfoSection(cwd, language)}

${getObjectiveSection(language)}

${await addCustomInstructions(globalCustomInstructions || "", cwd, {
	language: language ?? formatLanguage(vscode.env.language),
	rooIgnoreInstructions,
	settings,
})}`

	return basePrompt
}

export const SYSTEM_PROMPT = async (
	context: vscode.ExtensionContext, // VSCode 扩展的上下文对象，提供扩展运行时的环境和资源访问
	cwd: string, // 当前工作目录路径
	supportsComputerUse: boolean, // 标识当前模型是否支持计算机操作功能（如点击、输入等）
	mcpHub?: McpHub, // Model Context Protocol
	diffStrategy?: DiffStrategy, // 差异策略，用于文件修改时的 diff 算法选择
	mode: Mode = defaultModeSlug, // 当前模式（如 "code"、"architect"、"ask" 等），默认为 defaultModeSlug
	customModePrompts?: CustomModePrompts, // 用户自定义的各模式提示词组件
	customModes?: ModeConfig[], // 用户自定义的模式配置列表
	globalCustomInstructions?: string, // 全局自定义指令，会添加到所有模式的提示词中
	experiments?: Record<string, boolean>, // 实验性功能的开关配置
	language?: string,
	rooIgnoreInstructions?: string, // 关于 .rooignore 文件的处理指令
	settings?: SystemPromptSettings, // 系统提示词的各种设置选项
	todoList?: TodoItem[], // 当前任务的待办事项列表
	modelId?: string, // 使用的 AI 模型 ID
	skillsManager?: SkillsManager, // skill 管理器
): Promise<string> => {
	if (!context) {
		throw new Error("Extension context is required for generating system prompt")
	}

	// Check if it's a custom mode
	const promptComponent = getPromptComponent(customModePrompts, mode)

	// Get full mode config from custom modes or fall back to built-in modes
	const currentMode = getModeBySlug(mode, customModes) || modes.find((m) => m.slug === mode) || modes[0]

	return generatePrompt(
		context,
		cwd,
		supportsComputerUse,
		currentMode.slug,
		mcpHub,
		diffStrategy,
		promptComponent,
		customModes,
		globalCustomInstructions,
		experiments,
		language,
		rooIgnoreInstructions,
		settings,
		todoList,
		modelId,
		skillsManager,
	)
}
