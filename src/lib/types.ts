export interface Profile {
  id: string
  name: string
  color: string
  last_seen_calendar: string
  last_seen_diary: string
}

export interface DiaryEvent {
  id: string
  author_id: string
  title: string
  start_date: string // YYYY-MM-DD
  end_date: string
  start_time: string | null // HH:MM, null = 하루 종일
  end_time: string | null
  memo: string
  created_at: string
}

export interface Entry {
  id: string
  author_id: string
  date: string
  body: string
  photo_paths: string[]
  created_at: string
}

export type EventInput = Omit<DiaryEvent, 'id' | 'author_id' | 'created_at'>
export type EntryInput = Omit<Entry, 'id' | 'author_id' | 'created_at'>

export interface Api {
  mode: 'supabase' | 'demo'
  getUserId(): Promise<string | null>
  onAuthChange(cb: (userId: string | null) => void): () => void
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>

  listProfiles(): Promise<Profile[]>
  updateProfile(patch: Partial<Pick<Profile, 'name' | 'color' | 'last_seen_calendar' | 'last_seen_diary'>>): Promise<void>

  listEvents(from: string, to: string): Promise<DiaryEvent[]>
  getEvent(id: string): Promise<DiaryEvent | null>
  saveEvent(input: EventInput, id?: string): Promise<void>
  deleteEvent(id: string): Promise<void>

  listEntries(opts?: { date?: string; from?: string; to?: string }): Promise<Entry[]>
  getEntry(id: string): Promise<Entry | null>
  saveEntry(input: EntryInput, id?: string): Promise<void>
  deleteEntry(id: string): Promise<void>

  uploadPhoto(file: Blob): Promise<string>
  deletePhotos(paths: string[]): Promise<void>
  photoUrls(paths: string[]): Promise<Record<string, string>>
}
