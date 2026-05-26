import { DEFAULT_CONSECUTIVE_MISTAKE_LIMIT } from "@roo-code/types"

import { useAppTranslation } from "@/i18n/TranslationContext"

import { Slider, StandardTooltip } from "@/components/ui"

interface ConsecutiveMistakeLimitControlProps {
	value: number
	onChange: (value: number) => void
}

export const ConsecutiveMistakeLimitControl = ({ value, onChange }: ConsecutiveMistakeLimitControlProps) => {
	const { t } = useAppTranslation()

	const tooltipContent = t("settings:providers.consecutiveMistakeLimit.description", {
		value: value ?? DEFAULT_CONSECUTIVE_MISTAKE_LIMIT,
	})

	return (
		<div>
			<div className="flex items-center gap-1">
				<label className="font-medium shrink-0">{t("settings:providers.consecutiveMistakeLimit.label")}</label>
				<StandardTooltip content={tooltipContent} align="start">
					<i
						className="codicon codicon-info text-vscode-descriptionForeground"
						style={{ fontSize: "12px" }}
					/>
				</StandardTooltip>
				<Slider
					value={[value ?? DEFAULT_CONSECUTIVE_MISTAKE_LIMIT]}
					min={0}
					max={10}
					step={1}
					onValueChange={(newValue) => onChange(Math.max(0, newValue[0]))}
				/>
				<span className="w-10 text-sm">{Math.max(0, value ?? DEFAULT_CONSECUTIVE_MISTAKE_LIMIT)}</span>
			</div>
		</div>
	)
}
