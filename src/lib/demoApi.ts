// Supabase 설정 없이 화면을 미리 볼 수 있는 체험용 데이터 (이 기기의 브라우저에만 저장됨)
import type { Api, DiaryEvent, Entry, Profile } from './types'
import { addDays, toISODate } from './date'

const KEY = 'couple-diary-demo-v1'
const ME = 'demo-me'
const PARTNER = 'demo-partner'

interface Store {
  signedIn: boolean
  profiles: Profile[]
  events: DiaryEvent[]
  entries: Entry[]
  photos: Record<string, string> // path -> data URL
}

function seed(): Store {
  const today = new Date()
  const d = (n: number) => toISODate(addDays(today, n))
  const past = new Date(Date.now() - 86400000 * 3).toISOString()
  const now = new Date().toISOString()
  return {
    signedIn: false,
    profiles: [
      { id: ME, name: '나', color: '#e8837e', last_seen_calendar: past, last_seen_diary: past },
      { id: PARTNER, name: '남편', color: '#6f9fd8', last_seen_calendar: past, last_seen_diary: past },
    ],
    events: [
      ev('e1', PARTNER, '회사 워크숍', d(2), d(3), null, null, '1박 2일이에요', now),
      ev('e2', ME, '치과 예약', d(1), d(1), '15:00', '16:00', '', past),
      ev('e3', ME, '엄마 생신 저녁', d(6), d(6), '18:30', null, '한정식집 예약함', past),
      ev('e4', PARTNER, '헬스', d(0), d(0), '07:00', '08:00', '', now),
    ],
    entries: [
      {
        id: 'n1', author_id: PARTNER, date: d(0), photo_paths: [], created_at: now,
        body: '오늘 점심에 당신이 좋아하는 붕어빵 가게 다시 열었더라. 퇴근길에 사 갈게 🐟',
      },
      {
        id: 'n2', author_id: ME, date: d(-1), photo_paths: [], created_at: past,
        body: '어제 같이 본 영화 생각보다 재밌었다! 다음 주말엔 산책 가자.',
      },
    ],
    photos: {},
  }
}

function ev(
  id: string, author_id: string, title: string, start_date: string, end_date: string,
  start_time: string | null, end_time: string | null, memo: string, created_at: string,
): DiaryEvent {
  return { id, author_id, title, start_date, end_date, start_time, end_time, memo, created_at }
}

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Store
  } catch { /* ignore */ }
  const s = seed()
  save(s)
  return s
}
function save(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    throw new Error('체험 모드 저장 공간이 가득 찼어요')
  }
}

const listeners = new Set<(id: string | null) => void>()
const blobToDataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = rej
    r.readAsDataURL(b)
  })

export function createDemoApi(): Api {
  return {
    mode: 'demo',
    async getUserId() {
      return load().signedIn ? ME : null
    },
    onAuthChange(cb) {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    async signIn() {
      const s = load()
      s.signedIn = true
      save(s)
      listeners.forEach((l) => l(ME))
    },
    async signOut() {
      const s = load()
      s.signedIn = false
      save(s)
      listeners.forEach((l) => l(null))
    },

    async listProfiles() {
      return load().profiles
    },
    async updateProfile(patch) {
      const s = load()
      s.profiles = s.profiles.map((p) => (p.id === ME ? { ...p, ...patch } : p))
      save(s)
    },

    async listEvents(from, to) {
      return load()
        .events.filter((e) => e.start_date <= to && e.end_date >= from)
        .sort((a, b) => (a.start_date + (a.start_time ?? '')).localeCompare(b.start_date + (b.start_time ?? '')))
    },
    async getEvent(id) {
      return load().events.find((e) => e.id === id) ?? null
    },
    async saveEvent(input, id) {
      const s = load()
      if (id) s.events = s.events.map((e) => (e.id === id ? { ...e, ...input } : e))
      else s.events.push({ ...input, id: crypto.randomUUID(), author_id: ME, created_at: new Date().toISOString() })
      save(s)
    },
    async deleteEvent(id) {
      const s = load()
      s.events = s.events.filter((e) => e.id !== id)
      save(s)
    },

    async listEntries(opts = {}) {
      return load()
        .entries.filter(
          (e) =>
            (!opts.date || e.date === opts.date) &&
            (!opts.from || e.date >= opts.from) &&
            (!opts.to || e.date <= opts.to),
        )
        .sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at))
    },
    async getEntry(id) {
      return load().entries.find((e) => e.id === id) ?? null
    },
    async saveEntry(input, id) {
      const s = load()
      if (id) s.entries = s.entries.map((e) => (e.id === id ? { ...e, ...input } : e))
      else s.entries.push({ ...input, id: crypto.randomUUID(), author_id: ME, created_at: new Date().toISOString() })
      save(s)
    },
    async deleteEntry(id) {
      const s = load()
      s.entries = s.entries.filter((e) => e.id !== id)
      save(s)
    },

    async uploadPhoto(file) {
      const s = load()
      const path = `${ME}/${crypto.randomUUID()}.jpg`
      s.photos[path] = await blobToDataUrl(file)
      save(s)
      return path
    },
    async deletePhotos(paths) {
      const s = load()
      for (const p of paths) delete s.photos[p]
      save(s)
    },
    async photoUrls(paths) {
      const s = load()
      const out: Record<string, string> = {}
      for (const p of paths) if (s.photos[p]) out[p] = s.photos[p]
      return out
    },
  }
}
