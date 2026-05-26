import { useAppTranslation } from "@/i18n/TranslationContext"

import { Slider, StandardTooltip } from "@/components/ui"

interface RateLimitSecondsControlProps {
	value: number
	onChange: (value: number) => void
}

export const RateLimitSecondsControl = ({ value, onChange }: RateLimitSecondsControlProps) => {
	const { t } = useAppTranslation()

	return (
		<div>
			<div className="flex items-center gap-1">
				<label className="font-medium shrink-0">{t("settings:providers.rateLimitSeconds.label")}</label>
				<StandardTooltip
					content={t("settings:providers.rateLimitSeconds.description")}
					align="start">
					<i
						className="codicon codicon-info text-vscode-descriptionForeground"
						style={{ fontSize: "12px" }}
					/>
				</StandardTooltip>
				<Slider value={[value]} min={0} max={60} step={1} onValueChange={(newValue) => onChange(newValue[0])} />
				<span className="w-10 text-sm">{value}s</span>
			</div>
		</div>
	)
}
