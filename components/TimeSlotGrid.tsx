"use client"

import { Booking } from "@/lib/supabase"
import { Locale, t } from "@/lib/i18n"

export const TIME_SLOTS = [
  "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00",
  "17:00", "18:00", "19:00", "21:00",
  "22:00", "23:00",
]

interface Props {
  locale: Locale
  bookings: Booking[]
  selectedSlot: string | null
  onSlotClick: (slot: string, booking: Booking | null) => void
  isStaff: boolean
}

export default function TimeSlotGrid({
  locale,
  bookings,
  selectedSlot,
  onSlotClick,
  isStaff,
}: Props) {
  function getBooking(slot: string): Booking | null {
    return bookings.find((b) => b.time_slot === slot) ?? null
  }

  function isBooked(slot: string): boolean {
    return !!getBooking(slot)
  }

  return (
    <div className="px-4 pb-4">
      <div className="grid grid-cols-4 gap-2">
        {TIME_SLOTS.map((slot) => {
          const booked = isBooked(slot)
          const selected = selectedSlot === slot && !booked
          const booking = getBooking(slot)

          return (
            <button
              key={slot}
              onClick={() => onSlotClick(slot, booking)}
              className={`
                relative flex items-center justify-center h-16 rounded-2xl border text-sm font-medium transition-all
                ${booked
                  ? "bg-[#f0ece8] border-[#ccc] text-[#bbb] cursor-pointer"
                  : selected
                  ? "bg-[#C4856A] border-[#C4856A] text-white shadow-md"
                  : "bg-white border-[#e0dbd6] text-[#1a1a1a] hover:border-[#aaa] active:bg-[#f5f2ef]"
                }
              `}
              aria-label={`${slot}${booked ? " — booked" : ""}`}
            >
              {booked && (
                /* X cross overlay */
                <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <CrossIcon />
                </span>
              )}
              <span className={booked ? "opacity-40" : ""}>{slot}</span>
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <p className="mt-3 text-center text-xs text-[#999]">
        {t(locale, "slotBooked", { apt: "X" }).replace("(Apt. X). ", "").replace("(Кв. X). ", "").replace("(Apt. X). ", "")}
        {/* Simpler static legend */}
      </p>
      <p className="text-center text-xs text-[#bbb] mt-0.5">
        Booked/Unavailable — Cancel via Security
      </p>
    </div>
  )
}

function CrossIcon() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 56 56"
      fill="none"
      className="opacity-30"
      aria-hidden="true"
    >
      <line x1="8" y1="8" x2="48" y2="48" stroke="#555" strokeWidth="2" strokeLinecap="round" />
      <line x1="48" y1="8" x2="8" y2="48" stroke="#555" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
