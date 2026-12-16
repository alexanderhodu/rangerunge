import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth'
import { Avatar, EntryCard, Header, NewBadge, errMsg } from '../components/ui'
import { api } from '../lib/api'
import { formatKoreanDate, formatTimeRange, monthGrid, toISODate, today, weekdayNames } from '../lib/date'
import type { DiaryEvent, Entry } from '../lib/types'

export default function Calendar() {
  const { userId, me, profileOf, refreshProfiles } = useAuth()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const selected = params.get('d') ?? today()
  const [cursor, setCursor] = useState(() => {
    const [y, m] = selected.split('-').map(Number)
    return { y, m: m - 1 }
  })
  const [events, setEvents] = useState<DiaryEvent[]>([])
  const [entries, setEntries] = useState<Entry[]>([])
  const [error, setError] = useState('')

  // 들어온 순간의 '마지막 확인 시각'을 기억해 두고 새 항목 표시에 씀
  const seenAt = useRef<string | null>(null)
  if (seenAt.current === null && me) seenAt.current = me.last_seen_calendar
  useEffect(() => {
    if (me) api.updateProfile({ last_seen_calendar: new Date().toISOString() }).then(refreshProfiles).catch(() => {})
  }, [me?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const grid = useMemo(() => monthGrid(cursor.y, cursor.m), [cursor])
  const from = toISODate(grid[0])
  const to = toISODate(grid[41])

  useEffect(() => {
    let alive = true
    Promise.all([api.listEvents(from, to), api.listEntries({ from, to })])
      .then(([ev, en]) => {
        if (!alive) return
        setEvents(ev)
        setEntries(en)
      })
      .catch((e) => setError(errMsg(e)))
    return () => {
      alive = false
    }
  }, [from, to])

  const isNew = (e: { author_id: string; created_at: string }) =>
    e.author_id !== userId && !!seenAt.current && e.created_at > seenAt.current

  const dayEvents = (d: string) => events.filter((e) => e.start_date <= d && e.end_date >= d)
  const selEvents = dayEvents(selected)
  const selEntries = entries.filter((e) => e.date === selected)

  const move = (delta: number) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })

  const select = (d: string) => setParams({ d }, { replace: true })

  return (
    <div className="page">
      <Header
        title={`${cursor.y}년 ${cursor.m + 1}월`}
        right={
          <button
            className="text-btn"
            onClick={() => {
              const t = new Date()
              setCursor({ y: t.getFullYear(), m: t.getMonth() })
              select(today())
            }}
          >
            오늘
          </button>
        }
      />
      {error && <p className="error">{error}</p>}
      <div className="month-nav">
        <button className="icon-btn" onClick={() => move(-1)} aria-label="이전 달">‹</button>
        <div className="weekdays">
          {weekdayNames.map((w, i) => (
            <span key={w} className={i === 0 ? 'sun' : i === 6 ? 'sat' : ''}>{w}</span>
          ))}
        </div>
        <button className="icon-btn" onClick={() => move(1)} aria-label="다음 달">›</button>
      </div>
      <div className="grid">
        {grid.map((date) => {
          const d = toISODate(date)
          const evs = dayEvents(d)
          const hasEntry = entries.some((e) => e.date === d)
          const other = date.getMonth() !== cursor.m
          const authors = [...new Set(evs.map((e) => e.author_id))]
          return (
            <button
              key={d}
              className={`cell ${other ? 'other' : ''} ${d === selected ? 'sel' : ''} ${d === today() ? 'today' : ''} ${date.getDay() === 0 ? 'sun' : date.getDay() === 6 ? 'sat' : ''}`}
              onClick={() => select(d)}
            >
              <span className="num">{date.getDate()}</span>
              <span className="dots">
                {authors.map((a) => (
                  <i key={a} style={{ background: profileOf(a)?.color }} />
                ))}
                {hasEntry && <em>✎</em>}
              </span>
              {evs.some(isNew) && <span className="new-dot" />}
            </button>
          )
        })}
      </div>

      <section className="day">
        <div className="day-head">
          <h2>{formatKoreanDate(selected)}</h2>
          <div className="row">
            <button className="btn small" onClick={() => nav(`/event/new?d=${selected}`)}>+ 일정</button>
            <button className="btn small" onClick={() => nav(`/entry/new?d=${selected}`)}>✎ 일기</button>
          </div>
        </div>
        {selEvents.length === 0 && selEntries.length === 0 && <p className="muted empty">이 날은 아직 비어 있어요</p>}
        {selEvents.map((e) => (
          <Link key={e.id} to={`/event/${e.id}`} className="card event" style={{ borderLeftColor: profileOf(e.author_id)?.color }}>
            <Avatar id={e.author_id} />
            <div className="event-main">
              <div className="event-title">
                {e.title} {isNew(e) && <NewBadge />}
              </div>
              <div className="muted small">
                {formatTimeRange(e.start_time, e.end_time)}
                {e.start_date !== e.end_date && ` · ${formatKoreanDate(e.start_date)} ~ ${formatKoreanDate(e.end_date)}`}
              </div>
              {e.memo && <div className="small memo">{e.memo}</div>}
            </div>
          </Link>
        ))}
        {selEntries.map((e) => (
          <EntryCard key={e.id} entry={e} showDate={false} />
        ))}
      </section>
    </div>
  )
}
