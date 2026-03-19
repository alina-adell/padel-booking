"use client"

import { useState } from "react"
import { Locale, t } from "@/lib/i18n"
import { createBooking } from "@/lib/supabase"

interface Props {
  locale: Locale
  courtId: string
  date: string
  timeSlot: string
  onClose: () => void
  onSuccess: () => void
}

export default function BookingModal({
  locale,
  courtId,
  date,
  timeSlot,
  onClose,
  onSuccess,
}: Props) {
  const [apartment, setApartment] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const apt = apartment.trim()
    if (!apt) {
      setError(t(locale, "validationApartment"))
      return
    }
    setError("")
    setLoading(true)
    const { error: err } = await createBooking(courtId, date, timeSlot, apt)
    setLoading(false)
    if (err === "already_booked") {
      setError(t(locale, "slotAlreadyBooked"))
    } else if (err) {
      setError(t(locale, "bookingError"))
    } else {
      onSuccess()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "rgba(0,0,0,0.45)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-sm bg-[#f0ece8] rounded-t-3xl p-6 pb-10 shadow-2xl">
        {/* Handle bar */}
        <div className="w-10 h-1 bg-[#ccc] rounded-full mx-auto mb-5" />

        <h2 className="text-lg font-bold text-[#1a1a1a] mb-1">
          {t(locale, "bookingTitle")}
        </h2>

        {/* Date & Time info */}
        <div className="flex gap-3 mb-5">
          <span className="px-3 py-1.5 rounded-xl bg-white text-[#555] text-sm font-medium border border-[#e0dbd6]">
            📅 {date}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-[#C4856A] text-white text-sm font-semibold">
            🕐 {timeSlot}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#555] mb-1.5">
              {t(locale, "apartmentNumber")}
            </label>
            <input
              type="text"
              inputMode="numeric"
              autoFocus
              value={apartment}
              onChange={(e) => setApartment(e.target.value)}
              placeholder={t(locale, "apartmentPlaceholder")}
              maxLength={10}
              className="w-full px-4 py-3 rounded-xl bg-white border border-[#ddd] text-[#1a1a1a] placeholder-[#bbb] focus:outline-none focus:ring-2 focus:ring-[#1a1a1a] text-lg"
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl border border-[#ddd] bg-white text-[#555] font-semibold hover:bg-[#f5f2ef] transition-colors"
            >
              {t(locale, "cancel")}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 rounded-2xl bg-[#1a1a1a] text-white font-semibold hover:bg-[#333] active:bg-black transition-colors disabled:opacity-60"
            >
              {loading ? t(locale, "loading") : t(locale, "bookNow")}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
