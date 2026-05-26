import { getApiProtocol } from "../provider-settings.js"

describe("getApiProtocol", () => {
	describe("Anthropic-style providers", () => {
		it("should return 'anthropic' for anthropic provider", () => {
			expect(getApiProtocol("anthropic")).toBe("anthropic")
			expect(getApiProtocol("anthropic", "gpt-4")).toBe("anthropic")
		})
	})

	describe("Other providers", () => {
		it("should return 'anthropic' for providers with claude models", () => {
			expect(getApiProtocol("openrouter", "claude-3-opus")).toBe("anthropic")
			expect(getApiProtocol("openai", "claude-3-sonnet")).toBe("anthropic")
			expect(getApiProtocol("ollama", "claude-model")).toBe("anthropic")
		})

		it("should return 'openai' for providers without claude models", () => {
			expect(getApiProtocol("openrouter", "gpt-4")).toBe("openai")
			expect(getApiProtocol("openai", "gpt-4")).toBe("openai")
			expect(getApiProtocol("ollama", "llama-2")).toBe("openai")
		})
	})

	describe("Edge cases", () => {
		it("should return 'openai' when provider is undefined", () => {
			expect(getApiProtocol(undefined)).toBe("openai")
			expect(getApiProtocol(undefined, "claude-3-opus")).toBe("openai")
		})
	})
})
