import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Urbanization {
  id: string
  name: string
  slug: string
  tg_chat_id: string | null
  photo_url: string | null
}

export interface Court {
  id: string
  urb_id: string
  name: string
}

export interface Booking {
  id: string
  court_id: string
  booking_date: string   // "YYYY-MM-DD"
  time_slot: string      // "08:00"
  apartment_number: string
  created_at: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Load urbanization by slug */
export async function getUrbanization(slug: string): Promise<Urbanization | null> {
  const { data, error } = await supabase
    .from("urbanizations")
    .select("*")
    .eq("slug", slug)
    .single()
  if (error) return null
  return data
}

/** Load courts for an urbanization */
export async function getCourts(urbId: string): Promise<Court[]> {
  const { data } = await supabase
    .from("courts")
    .select("*")
    .eq("urb_id", urbId)
    .order("name")
  return data ?? []
}

/** Load all bookings for a court on a given date */
export async function getBookings(courtId: string, date: string): Promise<Booking[]> {
  const { data } = await supabase
    .from("bookings")
    .select("*")
    .eq("court_id", courtId)
    .eq("booking_date", date)
  return data ?? []
}

/** Create a new booking */
export async function createBooking(
  courtId: string,
  date: string,
  timeSlot: string,
  apartment: string
): Promise<{ error: string | null }> {
  // Check for duplicate first
  const { data: existing } = await supabase
    .from("bookings")
    .select("id")
    .eq("court_id", courtId)
    .eq("booking_date", date)
    .eq("time_slot", timeSlot)
    .single()

  if (existing) return { error: "already_booked" }

  const { error } = await supabase.from("bookings").insert({
    court_id: courtId,
    booking_date: date,
    time_slot: timeSlot,
    apartment_number: apartment,
  })
  return { error: error?.message ?? null }
}

/** Delete a booking (staff only) */
export async function deleteBooking(bookingId: string): Promise<void> {
  await supabase.from("bookings").delete().eq("id", bookingId)
}

/** Staff sign-in with email/password */
export async function signIn(
  login: string,
  password: string
): Promise<{ error: string | null }> {
  const { error } = await supabase.auth.signInWithPassword({
    email: login,
    password,
  })
  return { error: error?.message ?? null }
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut()
}

export async function getSession() {
  const { data } = await supabase.auth.getSession()
  return data.session
}
