"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Locale, t } from "@/lib/i18n"
import {
  supabase,
  getSession,
  deleteBooking,
  signOut,
  Booking,
} from "@/lib/supabase"
import LanguageToggle from "@/components/LanguageToggle"
import PadelLogo from "@/components/PadelLogo"

interface BookingWithCourt extends Booking {
  court_name: string
  urb_name: string
  urb_slug: string
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

export default function AdminPage() {
  const router = useRouter()
  const [locale, setLocale] = useState<Locale>("ru")
  const [bookings, setBookings] = useState<BookingWithCourt[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    getSession().then((s) => {
      if (!s) router.replace("/login")
    })
  }, [router])

  useEffect(() => {
    loadAllBookings()
  }, [])

  async function loadAllBookings() {
    setLoading(true)
    // Join bookings → courts → urbanizations
    const { data } = await supabase
      .from("bookings")
      .select(`
        id, court_id, booking_date, time_slot, apartment_number, created_at,
        courts (
          name,
          urbanizations ( name, slug )
        )
      `)
      .order("booking_date", { ascending: false })
      .order("time_slot", { ascending: true })

    const mapped: BookingWithCourt[] = (data ?? []).map((row: any) => ({
      id: row.id,
      court_id: row.court_id,
      booking_date: row.booking_date,
      time_slot: row.time_slot,
      apartment_number: row.apartment_number,
      created_at: row.created_at,
      court_name: row.courts?.name ?? "—",
      urb_name: row.courts?.urbanizations?.name ?? "—",
      urb_slug: row.courts?.urbanizations?.slug ?? "",
    }))

    setBookings(mapped)
    setLoading(false)
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    await deleteBooking(id)
    setDeletingId(null)
    setBookings((prev) => prev.filter((b) => b.id !== id))
  }

  async function handleLogout() {
    await signOut()
    router.replace("/login")
  }

  // Group by date
  const grouped: Record<string, BookingWithCourt[]> = {}
  bookings.forEach((b) => {
    if (!grouped[b.booking_date]) grouped[b.booking_date] = []
    grouped[b.booking_date].push(b)
  })

  return (
    <div className="min-h-screen flex flex-col bg-[#f0ece8]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-[#e0dbd6] bg-white/60 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <PadelLogo size={36} />
          <div>
            <p className="font-semibold text-[#1a1a1a] text-sm leading-tight">
              {t(locale, "staffPanel")}
            </p>
            <p className="text-[#999] text-xs">{t(locale, "appName")}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle locale={locale} onChange={setLocale} />
          <button
            onClick={handleLogout}
            className="ml-1 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#1a1a1a] text-white hover:bg-[#333] transition-colors"
          >
            {t(locale, "logout")}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-4">
        <h1 className="text-lg font-bold text-[#1a1a1a] mb-4">
          {t(locale, "historyTitle")}
        </h1>

        {loading && (
          <p className="text-[#999] text-sm">{t(locale, "loading")}</p>
        )}

        {!loading && bookings.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-[#bbb]">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mb-3 opacity-40">
              <rect x="8" y="10" width="32" height="30" rx="4" stroke="#aaa" strokeWidth="2" />
              <line x1="16" y1="6" x2="16" y2="14" stroke="#aaa" strokeWidth="2" strokeLinecap="round" />
              <line x1="32" y1="6" x2="32" y2="14" stroke="#aaa" strokeWidth="2" strokeLinecap="round" />
              <line x1="8" y1="20" x2="40" y2="20" stroke="#aaa" strokeWidth="2" />
            </svg>
            <p className="text-sm">{t(locale, "historyEmpty")}</p>
          </div>
        )}

        {Object.entries(grouped).map(([date, items]) => (
          <div key={date} className="mb-5">
            <p className="text-xs font-semibold text-[#999] uppercase tracking-wide mb-2">
              {formatDate(date)}
            </p>
            <div className="space-y-2">
              {items.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between bg-white rounded-2xl px-4 py-3 shadow-sm"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-bold text-[#1a1a1a]">{b.time_slot}</span>
                      <span className="text-xs text-[#C4856A] font-medium">
                        Кв. {b.apartment_number}
                      </span>
                    </div>
                    <p className="text-xs text-[#888] truncate">
                      {b.urb_name} · {b.court_name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    {/* Go to booking page */}
                    <button
                      onClick={() => router.push(`/${b.urb_slug}`)}
                      className="p-2 rounded-xl bg-[#f0ece8] hover:bg-[#e8e0d8] transition-colors"
                      aria-label="Open booking page"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M2 7h10M8 3l4 4-4 4" stroke="#555" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(b.id)}
                      disabled={deletingId === b.id}
                      className="p-2 rounded-xl bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50"
                      aria-label="Delete booking"
                    >
                      {deletingId === b.id ? (
                        <svg width="14" height="14" viewBox="0 0 14 14" className="animate-spin" fill="none">
                          <circle cx="7" cy="7" r="5" stroke="#f87171" strokeWidth="2" strokeDasharray="8 8" />
                        </svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M2 4h10M5 4V2.5a.5.5 0 01.5-.5h3a.5.5 0 01.5.5V4M6 7v3M8 7v3M3 4l.8 7.2A.5.5 0 004.3 12h5.4a.5.5 0 00.5-.8L11 4" stroke="#ef4444" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
