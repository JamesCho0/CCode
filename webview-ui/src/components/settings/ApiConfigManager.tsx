import { memo, useEffect, useRef, useState, useCallback } from "react"
import { VSCodeTextField } from "@vscode/webview-ui-toolkit/react"
import { AlertTriangle } from "lucide-react"

import type { ProviderSettingsEntry, OrganizationAllowList } from "@roo-code/types"

import { useAppTranslation } from "@/i18n/TranslationContext"
import {
	Button,
	Input,
	Dialog,
	DialogContent,
	DialogTitle,
	StandardTooltip,
} from "@/components/ui"

interface ApiConfigManagerProps {
	currentApiConfigName?: string
	listApiConfigMeta?: ProviderSettingsEntry[]
	organizationAllowList?: OrganizationAllowList
	onSelectConfig: (configName: string) => void
	onDeleteConfig: (configName: string) => void
	onRenameConfig: (oldName: string, newName: string) => void
	onUpsertConfig: (configName: string) => void
	onReorderConfigs?: (orderedNames: string[]) => void
}

const ApiConfigManager = ({
	currentApiConfigName = "",
	listApiConfigMeta = [],
	organizationAllowList,
	onSelectConfig,
	onDeleteConfig,
	onRenameConfig,
	onUpsertConfig,
	onReorderConfigs,
}: ApiConfigManagerProps) => {
	const { t } = useAppTranslation()

	const [isRenaming, setIsRenaming] = useState(false)
	const [isCreating, setIsCreating] = useState(false)
	const [inputValue, setInputValue] = useState("")
	const [newProfileName, setNewProfileName] = useState("")
	const [error, setError] = useState<string | null>(null)
	const [editingName, setEditingName] = useState<string | null>(null)
	const inputRef = useRef<any>(null)
	const newProfileInputRef = useRef<any>(null)

	// Check if a profile is valid based on the organization allow list
	const isProfileValid = (profile: ProviderSettingsEntry): boolean => {
		// If no organization allow list or allowAll is true, all profiles are valid
		if (!organizationAllowList || organizationAllowList.allowAll) {
			return true
		}

		// Check if the provider is allowed
		const provider = profile.apiProvider
		if (!provider) return true

		const providerConfig = organizationAllowList.providers[provider]
		if (!providerConfig) {
			return false
		}

		// If provider allows all models, profile is valid
		return !!providerConfig.allowAll || !!(providerConfig.models && providerConfig.models.length > 0)
	}

	const validateName = (name: string, isNewProfile: boolean): string | null => {
		const trimmed = name.trim()
		if (!trimmed) return t("settings:providers.nameEmpty")

		const nameExists = listApiConfigMeta?.some((config) => config.name.toLowerCase() === trimmed.toLowerCase())

		// For new profiles, any existing name is invalid.
		if (isNewProfile && nameExists) {
			return t("settings:providers.nameExists")
		}

		// For rename, only block if trying to rename to a different existing profile.
		if (!isNewProfile && nameExists && trimmed.toLowerCase() !== editingName?.toLowerCase()) {
			return t("settings:providers.nameExists")
		}

		return null
	}

	const resetCreateState = () => {
		setIsCreating(false)
		setNewProfileName("")
		setError(null)
	}

	const resetRenameState = () => {
		setIsRenaming(false)
		setInputValue("")
		setEditingName(null)
		setError(null)
	}

	// Focus input when entering rename mode.
	useEffect(() => {
		if (isRenaming) {
			const timeoutId = setTimeout(() => inputRef.current?.focus(), 0)
			return () => clearTimeout(timeoutId)
		}
	}, [isRenaming])

	// Focus input when opening new dialog.
	useEffect(() => {
		if (isCreating) {
			const timeoutId = setTimeout(() => newProfileInputRef.current?.focus(), 0)
			return () => clearTimeout(timeoutId)
		}
	}, [isCreating])

	// Reset state when current profile changes.
	useEffect(() => {
		resetCreateState()
		resetRenameState()
	}, [currentApiConfigName])

	const handleSelectConfig = (configName: string) => {
		if (!configName) return
		onSelectConfig(configName)
	}

	const handleAdd = () => {
		resetCreateState()
		setIsCreating(true)
	}

	const handleStartRename = (configName: string) => {
		setIsRenaming(true)
		setEditingName(configName)
		setInputValue(configName)
		setError(null)
	}

	const handleCancel = () => {
		resetRenameState()
	}

	const handleSave = () => {
		const trimmedValue = inputValue.trim()
		const error = validateName(trimmedValue, false)

		if (error) {
			setError(error)
			return
		}

		if (isRenaming && editingName) {
			if (editingName === trimmedValue) {
				resetRenameState()
				return
			}
			onRenameConfig(editingName, trimmedValue)
		}

		resetRenameState()
	}

	const handleNewProfileSave = () => {
		const trimmedValue = newProfileName.trim()
		const error = validateName(trimmedValue, true)

		if (error) {
			setError(error)
			return
		}

		onUpsertConfig(trimmedValue)
		resetCreateState()
	}

	const handleDelete = (configName: string) => {
		if (!configName || !listApiConfigMeta || listApiConfigMeta.length <= 1) return
		onDeleteConfig(configName)
	}

	const handleMoveUp = useCallback((index: number) => {
		if (!onReorderConfigs || index <= 0) return
		const orderedNames = listApiConfigMeta.map((c) => c.name)
		const newOrder = [...orderedNames]
		;[newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]]
		onReorderConfigs(newOrder)
	}, [onReorderConfigs, listApiConfigMeta])

	const handleMoveDown = useCallback((index: number) => {
		if (!onReorderConfigs || index >= listApiConfigMeta.length - 1) return
		const orderedNames = listApiConfigMeta.map((c) => c.name)
		const newOrder = [...orderedNames]
		;[newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]]
		onReorderConfigs(newOrder)
	}, [onReorderConfigs, listApiConfigMeta])

	const isOnlyProfile = listApiConfigMeta?.length === 1

	// Provider label lookup
	const getProviderLabel = (provider?: string): string => {
		if (!provider) return "—"
		const labelMap: Record<string, string> = {
			anthropic: "Anthropic",
			openrouter: "OpenRouter",
			openai: "OpenAI Compatible",
			ollama: "Ollama",
			"openai-codex": "OpenAI Codex",
			"openai-native": "OpenAI",
			deepseek: "DeepSeek",
			"qwen-code": "Qwen Code",
		}
		return labelMap[provider] || provider
	}

	return (
		<div className="flex flex-col gap-1">
			<label className="block font-medium mb-1">{t("settings:providers.configProfile")}</label>

			<div className="border border-vscode-input-border rounded overflow-hidden">
				{/* Table Header */}
				<div className="flex items-center bg-vscode-sideBar-background border-b border-vscode-input-border px-2 py-1.5 text-xs text-vscode-descriptionForeground font-medium">
					<div className="w-16 shrink-0">{t("settings:common.order")}</div>
					<div className="flex-1 min-w-0">{t("settings:providers.configProfile")}</div>
					<div className="w-24 shrink-0 hidden sm:block">{t("settings:providers.apiProvider")}</div>
					<div className="w-32 shrink-0 hidden sm:block">{t("settings:providers.model")}</div>
					<div className="w-20 shrink-0 text-right">{t("settings:common.actions")}</div>
				</div>

				{/* Table Body */}
				<div className="max-h-64 overflow-y-auto">
					{listApiConfigMeta.map((config, index) => {
						const valid = isProfileValid(config)
						const isActive = config.name === currentApiConfigName
						const isEditing = isRenaming && editingName === config.name

						return (
							<div
								key={config.id || config.name}
								className={`flex items-center px-2 py-1.5 border-b border-vscode-input-border last:border-b-0 cursor-pointer transition-colors ${
									isActive
										? "bg-vscode-list-activeSelectionBackground text-vscode-list-activeSelectionForeground"
										: "hover:bg-vscode-list-hoverBackground"
								}`}
								onClick={() => {
									if (!isEditing) {
										handleSelectConfig(config.name)
									}
								}}
								role="row"
								data-testid={`config-row-${config.name}`}
							>
								{/* Order Buttons */}
								<div className="w-16 shrink-0 flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
									<StandardTooltip content={t("settings:providers.moveUp")}>
										<Button
											variant="ghost"
											size="icon"
											className="h-5 w-5"
											disabled={index === 0 || !onReorderConfigs}
											onClick={() => handleMoveUp(index)}
											data-testid={`move-up-${config.name}`}
										>
											<span className="codicon codicon-chevron-up text-xs" />
										</Button>
									</StandardTooltip>
									<StandardTooltip content={t("settings:providers.moveDown")}>
										<Button
											variant="ghost"
											size="icon"
											className="h-5 w-5"
											disabled={index === listApiConfigMeta.length - 1 || !onReorderConfigs}
											onClick={() => handleMoveDown(index)}
											data-testid={`move-down-${config.name}`}
										>
											<span className="codicon codicon-chevron-down text-xs" />
										</Button>
									</StandardTooltip>
								</div>

								{/* Name (with rename inline editing) */}
								<div className="flex-1 min-w-0 flex items-center gap-1">
									{isEditing ? (
										<div className="flex items-center gap-1 w-full" onClick={(e) => e.stopPropagation()} data-testid="rename-form">
											<VSCodeTextField
												ref={inputRef}
												value={inputValue}
												onInput={(e: unknown) => {
													const target = e as { target: { value: string } }
													setInputValue(target.target.value)
													setError(null)
												}}
												placeholder={t("settings:providers.enterNewName")}
												onKeyDown={({ key }) => {
													if (key === "Enter" && inputValue.trim()) {
														handleSave()
													} else if (key === "Escape") {
														handleCancel()
													}
												}}
												className="grow"
												data-testid="rename-input"
											/>
											<StandardTooltip content={t("settings:common.save")}>
												<Button
													variant="ghost"
													size="icon"
													className="h-5 w-5"
													disabled={!inputValue.trim()}
													onClick={handleSave}
													data-testid="save-rename-button">
													<span className="codicon codicon-check text-xs" />
												</Button>
											</StandardTooltip>
											<StandardTooltip content={t("settings:common.cancel")}>
												<Button
													variant="ghost"
													size="icon"
													className="h-5 w-5"
													onClick={handleCancel}
													data-testid="cancel-rename-button">
													<span className="codicon codicon-close text-xs" />
												</Button>
											</StandardTooltip>
										</div>
									) : (
										<div className="flex items-center gap-1 min-w-0">
											{!valid && (
												<StandardTooltip content={t("settings:validation.profileInvalid")}>
													<AlertTriangle size={14} className="text-vscode-errorForeground shrink-0" />
												</StandardTooltip>
											)}
											<span className="truncate text-sm font-medium">
												{config.name}
											</span>
											{isActive && (
												<span className="codicon codicon-check text-vscode-focusBorder text-xs shrink-0" />
											)}
										</div>
									)}
								</div>

								{/* Provider */}
								<div className="w-24 shrink-0 hidden sm:block text-sm text-vscode-descriptionForeground truncate">
									{getProviderLabel(config.apiProvider)}
								</div>

								{/* Model */}
								<div className="w-32 shrink-0 hidden sm:block text-sm text-vscode-descriptionForeground truncate">
									{config.modelId || "—"}
								</div>

								{/* Actions */}
								<div className="w-20 shrink-0 flex items-center justify-end gap-0.5" onClick={(e) => e.stopPropagation()}>
									{!isEditing && (
										<>
											<StandardTooltip content={t("settings:providers.renameProfile")}>
												<Button
													variant="ghost"
													size="icon"
													className="h-5 w-5"
													onClick={() => handleStartRename(config.name)}
													data-testid={`rename-profile-${config.name}`}>
													<span className="codicon codicon-edit text-xs" />
												</Button>
											</StandardTooltip>
											<StandardTooltip
												content={
													isOnlyProfile
														? t("settings:providers.cannotDeleteOnlyProfile")
														: t("settings:providers.deleteProfile")
												}>
												<Button
													variant="ghost"
													size="icon"
													className="h-5 w-5"
													onClick={() => handleDelete(config.name)}
													data-testid={`delete-profile-${config.name}`}
													disabled={isOnlyProfile}>
													<span className="codicon codicon-trash text-xs" />
												</Button>
											</StandardTooltip>
										</>
									)}
								</div>
							</div>
						)
					})}
					{listApiConfigMeta.length === 0 && (
						<div className="px-3 py-4 text-sm text-vscode-descriptionForeground text-center">
							{t("settings:providers.noMatchFound")}
						</div>
					)}
				</div>
			</div>

			{/* Add Profile Button */}
			<div className="flex items-center gap-1 mt-1">
				<StandardTooltip content={t("settings:providers.addProfile")}>
					<Button variant="ghost" size="icon" onClick={handleAdd} data-testid="add-profile-button">
						<span className="codicon codicon-add" />
					</Button>
				</StandardTooltip>
				<span className="text-xs text-vscode-descriptionForeground">
					{t("settings:providers.description")}
				</span>
			</div>

			{/* Error for rename */}
			{isRenaming && error && (
				<div className="text-vscode-errorForeground text-sm mt-1" data-testid="error-message">
					{error}
				</div>
			)}

			<Dialog
				open={isCreating}
				onOpenChange={(open: boolean) => {
					if (open) {
						setIsCreating(true)
						setNewProfileName("")
						setError(null)
					} else {
						resetCreateState()
					}
				}}
				aria-labelledby="new-profile-title">
				<DialogContent className="p-4 max-w-sm bg-card">
					<DialogTitle>{t("settings:providers.newProfile")}</DialogTitle>
					<Input
						ref={newProfileInputRef}
						value={newProfileName}
						onInput={(e: unknown) => {
							const target = e as { target: { value: string } }
							setNewProfileName(target.target.value)
							setError(null)
						}}
						placeholder={t("settings:providers.enterProfileName")}
						data-testid="new-profile-input"
						style={{ width: "100%" }}
						onKeyDown={(e: unknown) => {
							const event = e as { key: string }
							if (event.key === "Enter" && newProfileName.trim()) {
								handleNewProfileSave()
							} else if (event.key === "Escape") {
								resetCreateState()
							}
						}}
					/>
					{error && (
						<p className="text-vscode-errorForeground text-sm mt-2" data-testid="error-message">
							{error}
						</p>
					)}
					<div className="flex justify-end gap-2 mt-4">
						<Button variant="secondary" onClick={resetCreateState} data-testid="cancel-new-profile-button">
							{t("settings:common.cancel")}
						</Button>
						<Button
							variant="primary"
							disabled={!newProfileName.trim()}
							onClick={handleNewProfileSave}
							data-testid="create-profile-button">
							{t("settings:providers.createProfile")}
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	)
}

export default memo(ApiConfigManager)
