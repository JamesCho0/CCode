import * as vscode from "vscode"

import type { ModeConfig } from "@roo-code/types"

import { getAllModesWithPrompts } from "../../../shared/modes"
import { ensureSettingsDirectoryExists } from "../../../utils/globalContext"
import { loadModeSpecificRules } from "./custom-instructions"
import type { SystemPromptSettings } from "../types"

export async function getModesSection(
	context: vscode.ExtensionContext,
	language?: string,
	modeCustomInstructions?: string,
	cwd?: string,
	mode?: string,
	settings?: SystemPromptSettings,
): Promise<string> {
	// Make sure path gets created
	await ensureSettingsDirectoryExists(context)

	// Get all modes with their overrides from extension state
	const allModes = await getAllModesWithPrompts(context)

	const isChinese = language === "zh-CN"

	const title = isChinese ? "# 模式" : "# MODES"
	const prefix = isChinese ? "## 当前可用模式及适用场景：" : "## These are the currently available modes:"

	let modesContent = `------
${title}
${prefix}
${allModes
	.map((mode: ModeConfig) => {
		let description: string
		if (mode.whenToUse && mode.whenToUse.trim() !== "") {
			// Use whenToUse as the primary description, indenting subsequent lines for readability
			description = mode.whenToUse.replace(/\n/g, "\n    ")
		} else {
			// Fallback to the first sentence of roleDefinition if whenToUse is not available
			description = mode.roleDefinition.split(".")[0]
		}
		return `- "${mode.name}" mode (${mode.slug}) - ${description}`
	})
	.join("\n")}`

	// Append Mode-specific Instructions if provided
	if (modeCustomInstructions && modeCustomInstructions.trim()) {
		modesContent += `\n\n${modeCustomInstructions.trim()}`
	}

	// Append Mode-specific Rules if mode and cwd are provided
	if (mode && cwd) {
		const enableSubfolderRules = settings?.enableSubfolderRules ?? false
		const { content: modeRuleContent, source: usedRuleFile } = await loadModeSpecificRules(
			cwd,
			mode,
			enableSubfolderRules,
		)
		if (modeRuleContent && modeRuleContent.trim()) {
			const label = isChinese ? `## ${mode} 模式专属规则` : "## ${mode} Mode-specific Rules"
			if (usedRuleFile.includes(`rules-${mode}`)) {
				modesContent += `\n\n${label}\n${modeRuleContent.trim()}`
			} else {
				modesContent += `\n\n${label} (from ${usedRuleFile})\n${modeRuleContent.trim()}`
			}
		}
	}

	return modesContent
}
