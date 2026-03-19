export type Locale = "ru" | "en" | "es"

export const translations = {
  ru: {
    appName: "Padel Booking",
    title: "Panorama Mar",
    subtitle: "Punta Prima",
    calendar: "Календарь",
    back: "Назад",
    bookNow: "Забронировать",
    cancel: "Отмена",
    confirm: "Подтвердить",
    login: "Войти",
    logout: "Выйти",
    loginPlaceholder: "Логин",
    passwordPlaceholder: "Пароль",
    apartmentNumber: "Номер квартиры",
    apartmentPlaceholder: "Например: 42",
    bookingTitle: "Бронирование корта",
    bookingDate: "Дата",
    bookingTime: "Время",
    bookingSuccess: "Корт забронирован! Кв. {apt} — {time}",
    bookingError: "Ошибка при бронировании. Попробуйте снова.",
    slotBooked: "Время занято (Кв. {apt}). Отмена только через охрану.",
    slotUnavailable: "Недоступно",
    selectCourt: "Выберите корт",
    historyTitle: "История броней",
    historyEmpty: "Броней пока нет",
    deleteBooking: "Удалить",
    staffPanel: "Панель охраны",
    days: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
    months: [
      "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
      "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
    ],
    validationApartment: "Введите номер квартиры",
    slotAlreadyBooked: "Этот слот уже занят",
    loading: "Загрузка...",
    loginTitle: "Вход для охраны",
    loginError: "Неверный логин или пароль",
  },
  en: {
    appName: "Padel Booking",
    title: "Panorama Mar",
    subtitle: "Punta Prima",
    calendar: "Calendar",
    back: "Back",
    bookNow: "Book Now",
    cancel: "Cancel",
    confirm: "Confirm",
    login: "Log In",
    logout: "Log Out",
    loginPlaceholder: "Login",
    passwordPlaceholder: "Password",
    apartmentNumber: "Apartment Number",
    apartmentPlaceholder: "E.g. 42",
    bookingTitle: "Book a Court",
    bookingDate: "Date",
    bookingTime: "Time",
    bookingSuccess: "Court booked! Apt. {apt} — {time}",
    bookingError: "Booking error. Please try again.",
    slotBooked: "Slot taken (Apt. {apt}). Cancel via Security only.",
    slotUnavailable: "Unavailable",
    selectCourt: "Select court",
    historyTitle: "Booking History",
    historyEmpty: "No bookings yet",
    deleteBooking: "Delete",
    staffPanel: "Staff Panel",
    days: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
    months: [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ],
    validationApartment: "Please enter apartment number",
    slotAlreadyBooked: "This slot is already booked",
    loading: "Loading...",
    loginTitle: "Staff Login",
    loginError: "Invalid login or password",
  },
  es: {
    appName: "Padel Booking",
    title: "Panorama Mar",
    subtitle: "Punta Prima",
    calendar: "Calendario",
    back: "Volver",
    bookNow: "Reservar",
    cancel: "Cancelar",
    confirm: "Confirmar",
    login: "Iniciar sesión",
    logout: "Cerrar sesión",
    loginPlaceholder: "Usuario",
    passwordPlaceholder: "Contraseña",
    apartmentNumber: "Número de apartamento",
    apartmentPlaceholder: "Ej. 42",
    bookingTitle: "Reservar pista",
    bookingDate: "Fecha",
    bookingTime: "Hora",
    bookingSuccess: "¡Pista reservada! Apt. {apt} — {time}",
    bookingError: "Error al reservar. Inténtalo de nuevo.",
    slotBooked: "Hora ocupada (Apt. {apt}). Cancelación solo a través de seguridad.",
    slotUnavailable: "No disponible",
    selectCourt: "Seleccionar pista",
    historyTitle: "Historial de reservas",
    historyEmpty: "Sin reservas aún",
    deleteBooking: "Eliminar",
    staffPanel: "Panel de seguridad",
    days: ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"],
    months: [
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ],
    validationApartment: "Introduce el número de apartamento",
    slotAlreadyBooked: "Este horario ya está reservado",
    loading: "Cargando...",
    loginTitle: "Acceso de seguridad",
    loginError: "Usuario o contraseña incorrectos",
  },
} as const

export type TranslationKey = keyof typeof translations.en

export function t(locale: Locale, key: TranslationKey, vars?: Record<string, string>): string {
  const val = (translations[locale] as Record<string, unknown>)[key]
  if (Array.isArray(val)) return key
  let result = (val as string) ?? key
  if (vars) {
    Object.entries(vars).forEach(([k, v]) => {
      result = result.replace(`{${k}}`, v)
    })
  }
  return result
}

export function tArray(locale: Locale, key: "days" | "months"): string[] {
  return translations[locale][key] as unknown as string[]
}
