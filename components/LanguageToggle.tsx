"use client"

import { useState, useRef, useEffect } from "react"
import { Locale } from "@/lib/i18n"

interface Props {
  locale: Locale
  onChange: (l: Locale) => void
}

const LOCALES: Locale[] = ["ru", "en", "es"]

export default function LanguageToggle({ locale, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  function select(l: Locale) {
    onChange(l)
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative">
      {/* Current language button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 px-3 py-1.5 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm text-sm font-semibold text-[#1a1a1a] hover:bg-white transition-colors"
      >
        {locale.toUpperCase()}
        <svg
          width="12" height="12" viewBox="0 0 12 12" fill="none"
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-1 bg-white rounded-xl shadow-lg overflow-hidden z-50 min-w-[70px]">
          {LOCALES.filter((l) => l !== locale).map((l) => (
            <button
              key={l}
              onClick={() => select(l)}
              className="w-full px-4 py-2 text-sm font-semibold text-[#555] hover:bg-[#f5f2ef] hover:text-[#1a1a1a] transition-colors text-left"
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
