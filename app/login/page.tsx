"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Locale, translations, t } from "@/lib/i18n"
import { signIn } from "@/lib/supabase"
import LanguageToggle from "@/components/LanguageToggle"
import PadelLogo from "@/components/PadelLogo"

export default function LoginPage() {
  const router = useRouter()
  const [locale, setLocale] = useState<Locale>("ru")
  const [login, setLogin] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    const { error: err } = await signIn(login, password)
    setLoading(false)
    if (err) {
      setError(t(locale, "loginError"))
    } else {
      router.push("/admin")
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-[#e8e4e0]">
      {/* Language Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <LanguageToggle locale={locale} onChange={setLocale} />
      </div>

      {/* Racket hero image area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-10 pb-4">
        <div className="mb-8 flex items-center justify-center">
          {/* Padel racket illustration (SVG) */}
          <PadelRacketSVG />
        </div>

        {/* Logo + App name */}
        <div className="flex items-center gap-3 mb-10">
          <PadelLogo size={48} />
          <span className="text-xl font-semibold text-[#1a1a1a] tracking-wide">
            {t(locale, "appName")}
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="w-full max-w-xs space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
              {t(locale, "loginPlaceholder")}
            </label>
            <input
              type="text"
              autoComplete="username"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder={t(locale, "loginPlaceholder")}
              className="w-full px-4 py-3 rounded-xl bg-[#f0ece8] border border-[#ddd] text-[#1a1a1a] placeholder-[#aaa] focus:outline-none focus:ring-2 focus:ring-[#1a1a1a]"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1a1a1a] mb-1">
              {t(locale, "passwordPlaceholder")}
            </label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t(locale, "passwordPlaceholder")}
              className="w-full px-4 py-3 rounded-xl bg-[#f0ece8] border border-[#ddd] text-[#1a1a1a] placeholder-[#aaa] focus:outline-none focus:ring-2 focus:ring-[#1a1a1a]"
              required
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#1a1a1a] text-white font-semibold text-base hover:bg-[#333] active:bg-[#000] transition-colors disabled:opacity-60"
          >
            {loading ? t(locale, "loading") : t(locale, "login")}
          </button>
        </form>
      </div>
    </div>
  )
}

/** Minimal padel-racket SVG matching the mockup */
function PadelRacketSVG() {
  return (
    <svg
      width="180"
      height="280"
      viewBox="0 0 180 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Racket head */}
      <ellipse cx="90" cy="105" rx="70" ry="78" fill="#b0a898" stroke="#1a1a1a" strokeWidth="6" />
      {/* Holes grid */}
      {[65,78,91,104,117].map((cy) =>
        [55,70,85,100,115,130].map((cx) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="#1a1a1a" />
        ))
      )}
      {/* Brand stripe */}
      <rect x="30" y="118" width="120" height="14" rx="7" fill="white" />
      {/* Handle */}
      <rect x="80" y="180" width="20" height="80" rx="10" fill="#1a1a1a" />
      {/* Grip wrap lines */}
      {[196,210,224,238].map((y) => (
        <line key={y} x1="80" y1={y} x2="100" y2={y} stroke="#444" strokeWidth="2" />
      ))}
      {/* Wrist strap */}
      <path d="M90 260 Q70 275 68 262" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  )
}
