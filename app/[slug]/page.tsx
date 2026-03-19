"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Locale, t } from "@/lib/i18n"
import {
  getUrbanization,
  getCourts,
  getBookings,
  getSession,
  Court,
  Booking,
  Urbanization,
} from "@/lib/supabase"
import LanguageToggle from "@/components/LanguageToggle"
import PadelLogo from "@/components/PadelLogo"
import CalendarPicker from "@/components/CalendarPicker"
import TimeSlotGrid from "@/components/TimeSlotGrid"
import BookingModal from "@/components/BookingModal"
import BookedInfoModal from "@/components/BookedInfoModal"

interface Props {
  params: { slug: string }
}

function toDateString(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export default function BookingPage({ params }: Props) {
  const router = useRouter()
  const { slug } = params

  const [locale, setLocale] = useState<Locale>("ru")
  const [urb, setUrb] = useState<Urbanization | null>(null)
  const [courts, setCourts] = useState<Court[]>([])
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [bookings, setBookings] = useState<Booking[]>([])
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [bookingModal, setBookingModal] = useState(false)
  const [bookedModal, setBookedModal] = useState<Booking | null>(null)
  const [isStaff, setIsStaff] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Load urbanization + courts + session
  useEffect(() => {
    async function init() {
      const [urbData, session] = await Promise.all([
        getUrbanization(slug),
        getSession(),
      ])
      if (!urbData) {
        setIsLoading(false)
        return
      }
      setUrb(urbData)
      setIsStaff(!!session)

      const courtList = await getCourts(urbData.id)
      setCourts(courtList)
      if (courtList.length > 0) setSelectedCourt(courtList[0])
      setIsLoading(false)
    }
    init()
  }, [slug])

  // Reload bookings whenever court or date changes
  const reloadBookings = useCallback(async () => {
    if (!selectedCourt) return
    const data = await getBookings(selectedCourt.id, toDateString(selectedDate))
    setBookings(data)
  }, [selectedCourt, selectedDate])

  useEffect(() => {
    reloadBookings()
  }, [reloadBookings])

  function handleSlotClick(slot: string, booking: Booking | null) {
    if (booking) {
      setBookedModal(booking)
    } else {
      setSelectedSlot(slot)
      setBookingModal(true)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[#888] text-sm">{t(locale, "loading")}</p>
      </div>
    )
  }

  if (!urb) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <p className="text-[#888] text-sm text-center">Urbanization not found for slug: <code>{slug}</code></p>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-[#f0ece8]">

      {/* ── HERO HEADER ─────────────────────────────────────────────── */}
      <div className="relative h-52 overflow-hidden flex-shrink-0">
        {/* Background photo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={urb.photo_url ?? "/images/main.jpg"}
          alt={urb.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/50" />

        {/* Language toggle */}
        <div className="absolute top-4 right-4 z-10">
          <LanguageToggle locale={locale} onChange={setLocale} />
        </div>

        {/* Staff login link */}
        {isStaff && (
          <button
            onClick={() => router.push("/admin")}
            className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-white text-xs font-medium hover:bg-white/30 transition-colors"
          >
            {t(locale, "staffPanel")}
          </button>
        )}

        {/* Title */}
        <div className="absolute bottom-4 left-0 right-0 px-5">
          <h1 className="text-white font-bold text-xl leading-tight drop-shadow-lg">
            {urb.name.split(" (")[0]}
          </h1>
          <p className="text-white/80 text-sm mt-0.5 drop-shadow">
            {t(locale, "subtitle")}
          </p>
        </div>
      </div>

      {/* ── LOGO + APP NAME ─────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-[#e0dbd6]">
        <PadelLogo size={44} />
        <div>
          <p className="font-semibold text-[#1a1a1a] text-base leading-tight">
            {t(locale, "appName")}
          </p>
        </div>

        {/* Court selector (if multiple courts) */}
        {courts.length > 1 && (
          <div className="ml-auto">
            <select
              value={selectedCourt?.id ?? ""}
              onChange={(e) => {
                const c = courts.find((c) => c.id === e.target.value) ?? null
                setSelectedCourt(c)
              }}
              className="text-sm bg-white rounded-lg px-2 py-1.5 border border-[#ddd] text-[#555] focus:outline-none"
            >
              {courts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* ── CALENDAR TITLE ──────────────────────────────────────────── */}
      <div className="flex items-center px-4 pt-4 pb-1">
        <h2 className="text-base font-semibold text-[#1a1a1a]">{t(locale, "calendar")}</h2>
      </div>

      {/* ── CALENDAR ────────────────────────────────────────────────── */}
      <CalendarPicker
        locale={locale}
        selectedDate={selectedDate}
        onDateChange={(d) => {
          setSelectedDate(d)
          setSelectedSlot(null)
        }}
      />

      {/* ── TIME SLOTS ──────────────────────────────────────────────── */}
      <TimeSlotGrid
        locale={locale}
        bookings={bookings}
        selectedSlot={selectedSlot}
        onSlotClick={handleSlotClick}
        isStaff={isStaff}
      />

      {/* ── BOOK NOW BUTTON ─────────────────────────────────────────── */}
      <div className="px-4 pb-8 mt-auto">
        <button
          onClick={() => {
            if (!selectedSlot) return
            setBookingModal(true)
          }}
          disabled={!selectedSlot}
          className="w-full py-4 rounded-2xl bg-[#1a1a1a] text-white font-semibold text-base hover:bg-[#333] active:bg-[#000] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {t(locale, "bookNow")}
        </button>
      </div>

      {/* ── MODALS ──────────────────────────────────────────────────── */}
      {bookingModal && selectedCourt && selectedSlot && (
        <BookingModal
          locale={locale}
          courtId={selectedCourt.id}
          date={toDateString(selectedDate)}
          timeSlot={selectedSlot}
          onClose={() => setBookingModal(false)}
          onSuccess={() => {
            setBookingModal(false)
            setSelectedSlot(null)
            reloadBookings()
          }}
        />
      )}

      {bookedModal && (
        <BookedInfoModal
          locale={locale}
          booking={bookedModal}
          isStaff={isStaff}
          onClose={() => setBookedModal(null)}
          onDeleted={() => {
            setBookedModal(null)
            reloadBookings()
          }}
        />
      )}
    </div>
  )
}
