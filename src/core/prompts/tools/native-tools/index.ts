import type OpenAI from "openai"
import { createAccessMcpResourceTool } from "./access_mcp_resource"
import { createApplyDiffTool } from "./apply_diff"
import { createApplyPatchTool } from "./apply_patch"
import { createAskFollowupQuestionTool } from "./ask_followup_question"
import { createAttemptCompletionTool } from "./attempt_completion"
import { createCodebaseSearchTool } from "./codebase_search"
import { createEditTool } from "./edit"
import { createExecuteCommandTool } from "./execute_command"
import { createGenerateImageTool } from "./generate_image"
import { createListFilesTool } from "./list_files"
import { createNewTaskTool } from "./new_task"
import { createReadCommandOutputTool } from "./read_command_output"
import { createReadFileTool, type ReadFileToolOptions } from "./read_file"
import { createRunSlashCommandTool } from "./run_slash_command"
import { createSkillTool } from "./skill"
import { createSearchReplaceTool } from "./search_replace"
import { createEditFileTool } from "./edit_file"
import { createSearchFilesTool } from "./search_files"
import { createSwitchModeTool } from "./switch_mode"
import { createUpdateTodoListTool } from "./update_todo_list"
import { createWriteToFileTool } from "./write_to_file"

export { getMcpServerTools } from "./mcp_server"
export { convertOpenAIToolToAnthropic, convertOpenAIToolsToAnthropic } from "./converters"
export type { ReadFileToolOptions } from "./read_file"

/**
 * Options for customizing the native tools array.
 */
export interface NativeToolsOptions {
	/** Whether the model supports image processing (default: false) */
	supportsImages?: boolean
	/** Language code for i18n (default: "en") */
	language?: string
}

/**
 * Get native tools array, optionally customizing based on settings.
 *
 * @param options - Configuration options for the tools
 * @returns Array of native tool definitions
 */
export function getNativeTools(options: NativeToolsOptions = {}): OpenAI.Chat.ChatCompletionTool[] {
	const { supportsImages = false, language = "en" } = options

	const readFileOptions: ReadFileToolOptions = {
		supportsImages,
		language,
	}

	return [
		createAccessMcpResourceTool(language),
		createApplyDiffTool(language),
		createApplyPatchTool(language),
		createAskFollowupQuestionTool(language),
		createAttemptCompletionTool(language),
		createCodebaseSearchTool(language),
		createExecuteCommandTool(language),
		createGenerateImageTool(language),
		createListFilesTool(language),
		createNewTaskTool(language),
		createReadCommandOutputTool(language),
		createReadFileTool(readFileOptions),
		createRunSlashCommandTool(language),
		createSkillTool(language),
		createSearchReplaceTool(language),
		createEditFileTool(language),
		createEditTool(language),
		createSearchFilesTool(language),
		createSwitchModeTool(language),
		createUpdateTodoListTool(language),
		createWriteToFileTool(language),
	] satisfies OpenAI.Chat.ChatCompletionTool[]
}

// Backward compatibility: export default tools with line ranges enabled (defaults to English)
export const nativeTools = getNativeTools({ language: "en" })
