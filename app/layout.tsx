import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Padel Booking — Panorama Mar",
  description: "Бронирование падел-кортов для жильцов Panorama Mar (Punta Prima)",
  manifest: "/manifest.json",
}

export const viewport: Viewport = {
  themeColor: "#1a1a1a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className="min-h-screen bg-[#f0ece8] flex items-start justify-center">
        <div className="w-full max-w-sm min-h-screen bg-[#f0ece8] relative overflow-hidden shadow-2xl">
          {children}
        </div>
      </body>
    </html>
  )
}
