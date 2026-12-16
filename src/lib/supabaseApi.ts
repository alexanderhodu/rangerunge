import { createClient } from '@supabase/supabase-js'
import type { Api, DiaryEvent, Entry, Profile } from './types'

export function createSupabaseApi(url: string, anonKey: string): Api {
  const sb = createClient(url, anonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  })

  const uid = async () => {
    const { data } = await sb.auth.getSession()
    const id = data.session?.user.id
    if (!id) throw new Error('로그인이 필요해요')
    return id
  }
  const check = <T>(res: { data: T; error: { message: string } | null }): T => {
    if (res.error) {
      const m = res.error.message
      if (/permission denied|row-level security/i.test(m)) throw new Error(`서버 권한 설정이 필요해요 (${m})`)
      throw new Error(m)
    }
    return res.data
  }

  return {
    mode: 'supabase',
    async getUserId() {
      const { data } = await sb.auth.getSession()
      return data.session?.user.id ?? null
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange((_e, session) => cb(session?.user.id ?? null))
      return () => data.subscription.unsubscribe()
    },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password })
      if (error) throw new Error('이메일 또는 비밀번호가 맞지 않아요')
    },
    async signOut() {
      await sb.auth.signOut()
    },

    async listProfiles() {
      return check(await sb.from('profiles').select('*')) as Profile[]
    },
    async updateProfile(patch) {
      const rows = check(await sb.from('profiles').update(patch).eq('id', await uid()).select('id'))
      if (!rows?.length) throw new Error('내 프로필을 찾지 못해 저장하지 못했어요')
    },

    async listEvents(from, to) {
      return check(
        await sb
          .from('events')
          .select('*')
          .lte('start_date', to)
          .gte('end_date', from)
          .order('start_date')
          .order('start_time', { nullsFirst: true }),
      ) as DiaryEvent[]
    },
    async getEvent(id) {
      return check(await sb.from('events').select('*').eq('id', id).maybeSingle()) as DiaryEvent | null
    },
    async saveEvent(input, id) {
      if (id) check(await sb.from('events').update(input).eq('id', id))
      else check(await sb.from('events').insert(input))
    },
    async deleteEvent(id) {
      check(await sb.from('events').delete().eq('id', id))
    },

    async listEntries(opts = {}) {
      let q = sb.from('entries').select('*')
      if (opts.date) q = q.eq('date', opts.date)
      if (opts.from) q = q.gte('date', opts.from)
      if (opts.to) q = q.lte('date', opts.to)
      return check(
        await q.order('date', { ascending: false }).order('created_at', { ascending: false }).limit(200),
      ) as Entry[]
    },
    async getEntry(id) {
      return check(await sb.from('entries').select('*').eq('id', id).maybeSingle()) as Entry | null
    },
    async saveEntry(input, id) {
      if (id) check(await sb.from('entries').update(input).eq('id', id))
      else check(await sb.from('entries').insert(input))
    },
    async deleteEntry(id) {
      check(await sb.from('entries').delete().eq('id', id))
    },

    async uploadPhoto(file) {
      const path = `${await uid()}/${crypto.randomUUID()}.jpg`
      check(await sb.storage.from('photos').upload(path, file, { contentType: 'image/jpeg' }))
      return path
    },
    async deletePhotos(paths) {
      if (paths.length) await sb.storage.from('photos').remove(paths)
    },
    async photoUrls(paths) {
      if (!paths.length) return {}
      const data = check(await sb.storage.from('photos').createSignedUrls(paths, 60 * 60))
      const out: Record<string, string> = {}
      for (const d of data ?? []) if (d.path && d.signedUrl) out[d.path] = d.signedUrl
      return out
    },
  }
}
