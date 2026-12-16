export const pad = (n: number) => String(n).padStart(2, '0')

export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const fromISODate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (d: Date, n: number) => {
  const c = new Date(d)
  c.setDate(c.getDate() + n)
  return c
}

export const today = () => toISODate(new Date())

const WEEK = ['일', '월', '화', '수', '목', '금', '토']
export const weekdayNames = WEEK

export function formatKoreanDate(s: string) {
  const d = fromISODate(s)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEK[d.getDay()]})`
}

export function formatTimeRange(start: string | null, end: string | null) {
  if (!start) return '하루 종일'
  return end ? `${start} – ${end}` : start
}

/** 달력에 표시할 6주(42칸) 날짜 */
export function monthGrid(year: number, month: number) {
  const first = new Date(year, month, 1)
  const start = addDays(first, -first.getDay())
  return Array.from({ length: 42 }, (_, i) => addDays(start, i))
}
