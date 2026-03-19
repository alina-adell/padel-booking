"use client"

import { useState } from "react"
import { Locale, t } from "@/lib/i18n"
import { Booking, deleteBooking } from "@/lib/supabase"

interface Props {
  locale: Locale
  booking: Booking
  isStaff: boolean
  onClose: () => void
  onDeleted: () => void
}

export default function BookedInfoModal({ locale, booking, isStaff, onClose, onDeleted }: Props) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    await deleteBooking(booking.id)
    setDeleting(false)
    onDeleted()
  }

  const infoText = t(locale, "slotBooked", { apt: booking.apartment_number })

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "rgba(0,0,0,0.45)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-sm bg-[#f0ece8] rounded-t-3xl p-6 pb-10 shadow-2xl">
        {/* Handle bar */}
        <div className="w-10 h-1 bg-[#ccc] rounded-full mx-auto mb-5" />

        {/* Booked icon */}
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-2xl bg-[#e8e0d8] flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <line x1="4" y1="4" x2="24" y2="24" stroke="#999" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="24" y1="4" x2="4" y2="24" stroke="#999" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <h2 className="text-base font-bold text-[#1a1a1a] text-center mb-2">
          {booking.time_slot} — {t(locale, "slotUnavailable")}
        </h2>

        <p className="text-[#666] text-sm text-center mb-1">
          {infoText}
        </p>
        <p className="text-[#aaa] text-xs text-center mb-6">
          Apt. {booking.apartment_number} · {booking.booking_date}
        </p>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3.5 rounded-2xl border border-[#ddd] bg-white text-[#555] font-semibold hover:bg-[#f5f2ef] transition-colors"
          >
            {t(locale, "cancel")}
          </button>
          {/* Staff can delete */}
          {isStaff && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 py-3.5 rounded-2xl bg-red-500 text-white font-semibold hover:bg-red-600 active:bg-red-700 transition-colors disabled:opacity-60"
            >
              {deleting ? t(locale, "loading") : t(locale, "deleteBooking")}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
