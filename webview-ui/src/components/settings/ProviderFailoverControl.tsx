import { useAppTranslation } from "@/i18n/TranslationContext"

import { Checkbox, Input, StandardTooltip } from "@/components/ui"

interface ProviderFailoverControlProps {
	enableFailover: boolean
	failoverOnErrors: boolean
	failoverErrorCodes: string
	failoverOnRateLimit: boolean
	onEnableFailoverChange: (value: boolean) => void
	onFailoverOnErrorsChange: (value: boolean) => void
	onFailoverErrorCodesChange: (value: string) => void
	onFailoverOnRateLimitChange: (value: boolean) => void
}

export const ProviderFailoverControl = ({
	enableFailover,
	failoverOnErrors,
	failoverErrorCodes,
	failoverOnRateLimit,
	onEnableFailoverChange,
	onFailoverOnErrorsChange,
	onFailoverErrorCodesChange,
	onFailoverOnRateLimitChange,
}: ProviderFailoverControlProps) => {
	const { t } = useAppTranslation()

	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-center gap-1">
				<Checkbox
					checked={enableFailover}
					onCheckedChange={(checked) => onEnableFailoverChange(checked === true)}
					id="enable-failover"
				/>
				<label htmlFor="enable-failover" className="font-medium cursor-pointer">
					{t("settings:providers.failover.enable.label")}
				</label>
				<StandardTooltip content={t("settings:providers.failover.enable.description")} align="start">
					<i
						className="codicon codicon-info text-vscode-descriptionForeground"
						style={{ fontSize: "12px" }}
					/>
				</StandardTooltip>
			</div>

			{enableFailover && (
				<>
					<div className="flex items-center gap-1 ml-6">
						<Checkbox
							checked={failoverOnErrors}
							onCheckedChange={(checked) => onFailoverOnErrorsChange(checked === true)}
							id="failover-on-errors"
						/>
						<label htmlFor="failover-on-errors" className="font-medium cursor-pointer">
							{t("settings:providers.failover.onErrors.label")}
						</label>
						<StandardTooltip content={t("settings:providers.failover.onErrors.description")} align="start">
							<i
								className="codicon codicon-info text-vscode-descriptionForeground"
								style={{ fontSize: "12px" }}
							/>
						</StandardTooltip>
						<Input
							type="text"
							value={failoverErrorCodes}
							onChange={(e) => onFailoverErrorCodesChange(e.target.value)}
							placeholder="e.g. 500,502,503"
							className="w-40 ml-2"
						/>
					</div>

					<div className="flex items-center gap-1 ml-6">
						<Checkbox
							checked={failoverOnRateLimit}
							onCheckedChange={(checked) => onFailoverOnRateLimitChange(checked === true)}
							id="failover-on-rate-limit"
						/>
						<label htmlFor="failover-on-rate-limit" className="font-medium cursor-pointer">
							{t("settings:providers.failover.onRateLimit.label")}
						</label>
						<StandardTooltip
							content={t("settings:providers.failover.onRateLimit.description")}
							align="start">
							<i
								className="codicon codicon-info text-vscode-descriptionForeground"
								style={{ fontSize: "12px" }}
							/>
						</StandardTooltip>
					</div>
				</>
			)}
		</div>
	)
}
