"use client"

import { useState } from "react"
import { Locale, t, tArray } from "@/lib/i18n"

interface Props {
  locale: Locale
  selectedDate: Date
  onDateChange: (d: Date) => void
}

export default function CalendarPicker({ locale, selectedDate, onDateChange }: Props) {
  const [viewDate, setViewDate] = useState<Date>(
    new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  )

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const dayNames = tArray(locale, "days")
  const months = tArray(locale, "months")

  // First day of month (0=Sun)
  const firstDow = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // Build calendar grid (up to 6 rows × 7 cols)
  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  // Pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null)

  function prevMonth() {
    setViewDate(new Date(year, month - 1, 1))
  }
  function nextMonth() {
    setViewDate(new Date(year, month + 1, 1))
  }

  function isSelected(day: number) {
    return (
      selectedDate.getFullYear() === year &&
      selectedDate.getMonth() === month &&
      selectedDate.getDate() === day
    )
  }

  function isPast(day: number) {
    const d = new Date(year, month, day)
    return d < today
  }

  function selectDay(day: number) {
    if (isPast(day)) return
    onDateChange(new Date(year, month, day))
  }

  return (
    <div className="px-4 pt-2 pb-4">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={prevMonth}
          className="p-1.5 rounded-lg hover:bg-white/60 active:bg-white transition-colors text-[#555]"
          aria-label="Previous month"
        >
          <ChevronLeft />
        </button>
        <span className="text-sm font-semibold text-[#1a1a1a]">
          {months[month]} {year}
        </span>
        <button
          onClick={nextMonth}
          className="p-1.5 rounded-lg hover:bg-white/60 active:bg-white transition-colors text-[#555]"
          aria-label="Next month"
        >
          <ChevronRight />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {dayNames.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-[#999] py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} />
          const selected = isSelected(day)
          const past = isPast(day)
          return (
            <button
              key={day}
              onClick={() => selectDay(day)}
              disabled={past}
              className={`
                mx-auto w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium transition-colors
                ${selected ? "bg-[#1a1a1a] text-white" : ""}
                ${!selected && !past ? "hover:bg-white/70 text-[#1a1a1a]" : ""}
                ${past ? "text-[#ccc] cursor-not-allowed" : ""}
              `}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M6 12l4-4-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
