import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import TabBar from '@/components/TabBar'
import './globals.css'

export const metadata: Metadata = {
  title: 'ellellemm — Bézier·Ω·Newton',
  description: 'LLM + agent system: Ada proposes Bézier paths, Newton verifies against Ω.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ellellemm',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F2F2F7' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icon-180.png" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="flex flex-col min-h-dvh">
        {/* puter.js — Ada's LLM engine (afterInteractive = loads after hydration, then Ada polls for it) */}
        <Script
          src="https://js.puter.com/v2/"
          strategy="afterInteractive"
        />

        {/* Page content */}
        <main className="flex-1 pb-[83px]">
          {children}
        </main>

        {/* iOS-style tab bar */}
        <TabBar />
      </body>
    </html>
  )
}
