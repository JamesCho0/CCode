import { VSCodeCheckbox } from "@vscode/webview-ui-toolkit/react"
import { useEffect, useState, useRef, useCallback } from "react"
import { useAppTranslation } from "@/i18n/TranslationContext"
import { useDebounce } from "react-use"

import { Slider, StandardTooltip } from "@/components/ui"

interface TemperatureControlProps {
	value: number | undefined | null
	onChange: (value: number | undefined | null) => void
	maxValue?: number // Some providers like OpenAI use 0-2 range.
	defaultValue?: number // Default temperature from model configuration
}

export const TemperatureControl = ({ value, onChange, maxValue = 1, defaultValue }: TemperatureControlProps) => {
	const { t } = useAppTranslation()
	const [isCustomTemperature, setIsCustomTemperature] = useState(value !== undefined)
	const [inputValue, setInputValue] = useState(value)
	const onChangeRef = useRef(onChange)
	onChangeRef.current = onChange

	useDebounce(() => onChangeRef.current(inputValue), 50, [inputValue])

	// Sync internal state with prop changes when switching profiles.
	useEffect(() => {
		const hasCustomTemperature = value !== undefined && value !== null
		setIsCustomTemperature(hasCustomTemperature)
		setInputValue(value)
	}, [value])

	const tooltipContent = t("settings:temperature.description")

	const handleCheckboxChange = useCallback(
		(e: any) => {
			const isChecked = e.target.checked
			setIsCustomTemperature(isChecked)

			if (!isChecked) {
				setInputValue(null) // Unset the temperature, note that undefined is unserializable.
			} else {
				// Use the value from apiConfiguration, or fallback to model's defaultTemperature, or finally to 0
				setInputValue(value ?? defaultValue ?? 0)
			}
		},
		[value, defaultValue],
	)

	return (
		<div>
			<div className="flex items-center gap-1">
				<VSCodeCheckbox checked={isCustomTemperature} onChange={handleCheckboxChange}>
					<span className="font-medium">{t("settings:temperature.useCustom")}</span>
					<StandardTooltip content={tooltipContent} align="start">
						<i
							className="codicon codicon-info text-vscode-descriptionForeground ml-1"
							style={{ fontSize: "12px" }}
						/>
					</StandardTooltip>
				</VSCodeCheckbox>
				<div className="flex items-center gap-2 flex-1">
					<Slider
						min={0}
						max={maxValue}
						step={0.01}
						value={[inputValue ?? 0]}
						onValueChange={([value]) => setInputValue(value)}
						disabled={!isCustomTemperature}
					/>
					<span className="w-10 text-sm">{inputValue}</span>
				</div>
			</div>
		</div>
	)
}
