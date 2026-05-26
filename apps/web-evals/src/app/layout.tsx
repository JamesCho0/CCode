import type { Metadata } from "next"
import localFont from "next/font/local"

import { ThemeProvider, ReactQueryProvider } from "@/components/providers"
import { Toaster } from "@/components/ui"
import { Header } from "@/components/layout/header"

import "./globals.css"

const fontSans = localFont({
	src: "../../public/fonts/Geist-Variable.woff2",
	variable: "--font-sans",
	display: "swap",
})

const fontMono = localFont({
	src: "../../public/fonts/GeistMono-Variable.woff2",
	variable: "--font-mono",
	display: "swap",
})

export const metadata: Metadata = {
	title: "Roo Code Evals",
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html lang="en">
			<body className={`${fontSans.variable} ${fontMono.variable} font-sans antialiased pb-12`}>
				<ThemeProvider attribute="class" forcedTheme="dark" disableTransitionOnChange>
					<ReactQueryProvider>
						<Header />
						{children}
					</ReactQueryProvider>
				</ThemeProvider>
				<Toaster />
			</body>
		</html>
	)
}
