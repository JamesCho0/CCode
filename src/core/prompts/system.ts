import * as vscode from "vscode"

import { type ModeConfig, type PromptComponent, type CustomModePrompts, type TodoItem, type Language, getDefaultModes } from "@roo-code/types"

import { Mode, modes, defaultModeSlug, getModeBySlug, getGroupName, getModeSelection } from "../../shared/modes"
import { DiffStrategy } from "../../shared/tools"
import { formatLanguage } from "../../shared/language"
import { isEmpty } from "../../utils/object"

import { McpHub } from "../../services/mcp/McpHub"
import { CodeIndexManager } from "../../services/code-index/manager"
import { SkillsManager } from "../../services/skills/SkillsManager"

import type { SystemPromptSettings } from "./types"
import {
	getRulesSection,
	getSystemInfoSection,
	getObjectiveSection,
	getSharedToolUseSection,
	getToolUseGuidelinesSection,
	getCapabilitiesSection,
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
	const modeConfig = getModeBySlug(mode, customModeConfigs) || languageAwareModes.find((m) => m.slug === mode) || languageAwareModes[0]
	const { roleDefinition, baseInstructions } = getModeSelection(mode, promptComponent, customModeConfigs, language as Language | undefined)

	// Check if MCP functionality should be included
	const hasMcpGroup = modeConfig.groups.some((groupEntry) => getGroupName(groupEntry) === "mcp")
	const hasMcpServers = mcpHub && mcpHub.getServers().length > 0
	const shouldIncludeMcp = hasMcpGroup && hasMcpServers

	const codeIndexManager = CodeIndexManager.getInstance(context, cwd)

	// Tool calling is native-only.
	const effectiveProtocol = "native"

	const [modesSection, skillsSection] = await Promise.all([
		getModesSection(context, language),
		getSkillsSection(skillsManager, mode as string),
	])

	// Tools catalog is not included in the system prompt.
	const toolsCatalog = ""

	const basePrompt = `${roleDefinition}

${markdownFormattingSection(language)}

${getSharedToolUseSection(language)}${toolsCatalog}

${getToolUseGuidelinesSection(language)}

${getCapabilitiesSection(cwd, shouldIncludeMcp ? mcpHub : undefined, language)}

${modesSection}
${skillsSection ? `\n${skillsSection}` : ""}
${getRulesSection(cwd, settings, language)}

${getSystemInfoSection(cwd, language)}

${getObjectiveSection(language)}

${await addCustomInstructions(baseInstructions, globalCustomInstructions || "", cwd, mode, {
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
