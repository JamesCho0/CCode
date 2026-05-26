import { useAppTranslation } from "@/i18n/TranslationContext"

import { Input, StandardTooltip } from "@/components/ui"

interface RateLimitTpmQpmControlProps {
	tpm: number
	qpm: number
	onTpmChange: (value: number) => void
	onQpmChange: (value: number) => void
}

export const RateLimitTpmQpmControl = ({ tpm, qpm, onTpmChange, onQpmChange }: RateLimitTpmQpmControlProps) => {
	const { t } = useAppTranslation()

	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-center gap-1">
				<label className="font-medium shrink-0">{t("settings:providers.tpm.label")}</label>
				<StandardTooltip content={t("settings:providers.tpm.description")} align="start">
					<i
						className="codicon codicon-info text-vscode-descriptionForeground"
						style={{ fontSize: "12px" }}
					/>
				</StandardTooltip>
				<Input
					type="number"
					min={0}
					value={tpm || 0}
					onChange={(e) => {
						const val = parseInt(e.target.value, 10)
						onTpmChange(isNaN(val) ? 0 : Math.max(0, val))
					}}
					className="w-24"
				/>
			</div>
			<div className="flex items-center gap-1">
				<label className="font-medium shrink-0">{t("settings:providers.qpm.label")}</label>
				<StandardTooltip content={t("settings:providers.qpm.description")} align="start">
					<i
						className="codicon codicon-info text-vscode-descriptionForeground"
						style={{ fontSize: "12px" }}
					/>
				</StandardTooltip>
				<Input
					type="number"
					min={0}
					value={qpm || 0}
					onChange={(e) => {
						const val = parseInt(e.target.value, 10)
						onQpmChange(isNaN(val) ? 0 : Math.max(0, val))
					}}
					className="w-24"
				/>
			</div>
		</div>
	)
}
