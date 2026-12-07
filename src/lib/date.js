const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const WEEKDAYS_SAT_START = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']

const pad = (n) => String(n).padStart(2, '0')

export function isoOf(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseDate(iso) {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function todayISO() {
  return isoOf(new Date())
}

export function startOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function addMonths(date, n) {
  return new Date(date.getFullYear(), date.getMonth() + n, 1)
}

export function daysInclusive(fromISO, toISO) {
  if (!fromISO || !toISO) return 0
  const a = parseDate(fromISO)
  const b = parseDate(toISO)
  if (!a || !b || b < a) return 0
  return Math.round((b - a) / 86400000) + 1
}

export function formatDate(iso, opts = {}) {
  const d = parseDate(iso)
  if (!d) return ''
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', ...opts })
}

export function formatShort(iso) {
  const d = parseDate(iso)
  if (!d) return ''
  return `${pad(d.getDate())} ${MONTHS_SHORT[d.getMonth()]}`
}

export function monthLabel(year, month) {
  return `${MONTHS[month]} ${year}`
}

export function monthShort(month) {
  return MONTHS_SHORT[month]
}

// Grid of 6 weeks starting on Saturday (Egyptian work week), covering the given month.
export function monthGrid(year, month) {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 1) % 7 // Sat = 0, Sun = 1, ... Fri = 6
  const start = new Date(year, month, 1 - offset)
  const days = []
  for (let i = 0; i < 42; i += 1) {
    days.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
  }
  return days
}

export function rangesOverlap(aFrom, aTo, bFrom, bTo) {
  return aFrom <= bTo && bFrom <= aTo
}

// Days of a leave that fall inside a given calendar year (0 when it does not overlap).
export function daysInYear(fromISO, toISO, year) {
  const yearStart = `${year}-01-01`
  const yearEnd = `${year}-12-31`
  const from = fromISO > yearStart ? fromISO : yearStart
  const to = toISO < yearEnd ? toISO : yearEnd
  if (from > to) return 0
  return daysInclusive(from, to)
}

// Days of a leave that fall inside an arbitrary [startISO, endISO] window.
export function daysInWindow(fromISO, toISO, startISO, endISO) {
  const from = fromISO > startISO ? fromISO : startISO
  const to = toISO < endISO ? toISO : endISO
  if (from > to) return 0
  return daysInclusive(from, to)
}

export function serviceYears(joinISO, refISO = todayISO()) {
  const join = parseDate(joinISO)
  const ref = parseDate(refISO)
  if (!join || !ref) return 0
  let years = ref.getFullYear() - join.getFullYear()
  const beforeAnniversary =
    ref.getMonth() < join.getMonth() ||
    (ref.getMonth() === join.getMonth() && ref.getDate() < join.getDate())
  if (beforeAnniversary) years -= 1
  return Math.max(0, years)
}

export function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}
