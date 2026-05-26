import React, { useCallback } from "react"
import { useAppTranslation } from "@/i18n/TranslationContext"
import { VSCodeCheckbox } from "@vscode/webview-ui-toolkit/react"
import { StandardTooltip } from "@/components/ui"

interface TodoListSettingsControlProps {
	todoListEnabled?: boolean
	onChange: (field: "todoListEnabled", value: any) => void
}

export const TodoListSettingsControl: React.FC<TodoListSettingsControlProps> = ({
	todoListEnabled = true,
	onChange,
}) => {
	const { t } = useAppTranslation()

	const handleTodoListEnabledChange = useCallback(
		(e: any) => {
			onChange("todoListEnabled", e.target.checked)
		},
		[onChange],
	)

	return (
		<div>
			<div className="flex items-center gap-1">
				<VSCodeCheckbox checked={todoListEnabled} onChange={handleTodoListEnabledChange}>
					<span className="font-medium">{t("settings:advanced.todoList.label")}</span>
					<StandardTooltip
						content={t("settings:advanced.todoList.description")}
						align="start">
						<i
							className="codicon codicon-info text-vscode-descriptionForeground ml-1"
							style={{ fontSize: "12px" }}
						/>
					</StandardTooltip>
				</VSCodeCheckbox>
			</div>
		</div>
	)
}
