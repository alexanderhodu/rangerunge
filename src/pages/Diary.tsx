import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { EntryCard, Header, errMsg } from '../components/ui'
import { api } from '../lib/api'
import { formatKoreanDate } from '../lib/date'
import type { Entry } from '../lib/types'

export default function Diary() {
  const { userId, me, refreshProfiles } = useAuth()
  const nav = useNavigate()
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [error, setError] = useState('')

  const seenAt = useRef<string | null>(null)
  if (seenAt.current === null && me) seenAt.current = me.last_seen_diary
  useEffect(() => {
    if (me) api.updateProfile({ last_seen_diary: new Date().toISOString() }).then(refreshProfiles).catch(() => {})
  }, [me?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api.listEntries().then(setEntries).catch((e) => setError(errMsg(e)))
  }, [])

  const groups: { date: string; items: Entry[] }[] = []
  for (const e of entries ?? []) {
    const last = groups[groups.length - 1]
    if (last?.date === e.date) last.items.push(e)
    else groups.push({ date: e.date, items: [e] })
  }

  return (
    <div className="page">
      <Header title="교환 일기" right={<button className="text-btn" onClick={() => nav('/entry/new')}>✎ 쓰기</button>} />
      {error && <p className="error">{error}</p>}
      {entries && entries.length === 0 && (
        <div className="empty-big">
          <p>아직 일기가 없어요.</p>
          <button className="btn primary" onClick={() => nav('/entry/new')}>첫 일기 쓰기</button>
        </div>
      )}
      {groups.map((g) => (
        <section key={g.date}>
          <h3 className="date-label">{formatKoreanDate(g.date)}</h3>
          {g.items.map((e) => (
            <EntryCard
              key={e.id}
              entry={e}
              showDate={false}
              isNew={e.author_id !== userId && !!seenAt.current && e.created_at > seenAt.current}
            />
          ))}
        </section>
      ))}
    </div>
  )
}
