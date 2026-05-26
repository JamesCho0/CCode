/**
 * Formats a price number with the appropriate currency symbol based on language.
 * Chinese (zh-CN) uses ¥ (CNY), all other languages use $ (USD).
 */
export const formatPrice = (price: number, language?: string) => {
	const isChinese = language?.startsWith("zh")
	const locale = isChinese ? "zh-CN" : "en-US"
	const currency = isChinese ? "CNY" : "USD"

	return new Intl.NumberFormat(locale, {
		style: "currency",
		currency,
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(price)
}
