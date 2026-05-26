import {
	type ProviderName,
	type ModelInfo,
	anthropicModels,
	deepSeekModels,
	openAiNativeModels,
	openAiCodexModels,
	qwenCodeModels,
} from "@roo-code/types"

export const MODELS_BY_PROVIDER: Partial<Record<ProviderName, Record<string, ModelInfo>>> = {
	anthropic: anthropicModels,
	deepseek: deepSeekModels,
	"openai-native": openAiNativeModels,
	"openai-codex": openAiCodexModels,
	"qwen-code": qwenCodeModels,
}

export const PROVIDERS = [
	{ value: "openrouter", label: "OpenRouter", proxy: false },
	{ value: "anthropic", label: "Anthropic", proxy: false },
	{ value: "deepseek", label: "DeepSeek", proxy: false },
	{ value: "openai-native", label: "OpenAI", proxy: false },
	{ value: "openai-codex", label: "OpenAI - ChatGPT Plus/Pro", proxy: false },
	{ value: "openai", label: "OpenAI Compatible", proxy: true },
	{ value: "qwen-code", label: "Qwen Code", proxy: false },
	{ value: "ollama", label: "Ollama", proxy: true },
].sort((a, b) => a.label.localeCompare(b.label))
