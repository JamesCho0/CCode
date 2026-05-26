import { Checkbox } from "vscrui"

import { useAppTranslation } from "@/i18n/TranslationContext"
import { StandardTooltip } from "@/components/ui"

interface R1FormatSettingProps {
	onChange: (value: boolean) => void
	openAiR1FormatEnabled?: boolean
}

export const R1FormatSetting = ({ onChange, openAiR1FormatEnabled }: R1FormatSettingProps) => {
	const { t } = useAppTranslation()

	return (
		<div>
			<div className="flex items-center gap-1">
				<Checkbox checked={openAiR1FormatEnabled} onChange={onChange}>
					<span className="font-medium">{t("settings:modelInfo.enableR1Format")}</span>
				</Checkbox>
				<StandardTooltip
					content={t("settings:modelInfo.enableR1FormatTips")}
					align="start">
					<i
						className="codicon codicon-info text-vscode-descriptionForeground"
						style={{ fontSize: "12px" }}
					/>
				</StandardTooltip>
			</div>
		</div>
	)
}
