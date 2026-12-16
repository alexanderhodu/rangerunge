import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { api } from '../lib/api'
import { formatKoreanDate } from '../lib/date'
import type { Entry } from '../lib/types'

export function Header({ title, back, right }: { title: string; back?: boolean; right?: React.ReactNode }) {
  const nav = useNavigate()
  return (
    <header className="header">
      {back ? (
        <button className="icon-btn" onClick={() => nav(-1)} aria-label="뒤로">
          ‹
        </button>
      ) : (
        <span className="icon-btn-space" />
      )}
      <h1>{title}</h1>
      <div className="header-right">{right ?? <span className="icon-btn-space" />}</div>
    </header>
  )
}

export function Avatar({ id, size = 22 }: { id: string; size?: number }) {
  const { profileOf } = useAuth()
  const p = profileOf(id)
  return (
    <span className="avatar" style={{ background: p?.color ?? '#ccc', width: size, height: size, fontSize: size * 0.5 }}>
      {(p?.name || '?').slice(0, 1)}
    </span>
  )
}

export function NewBadge() {
  return <span className="badge">새로움</span>
}

export function usePhotoUrls(paths: string[]) {
  const [urls, setUrls] = useState<Record<string, string>>({})
  const key = paths.join('|')
  useEffect(() => {
    let alive = true
    api.photoUrls(paths).then((u) => alive && setUrls(u)).catch(() => {})
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return urls
}

export function EntryCard({ entry, isNew, showDate = true }: { entry: Entry; isNew?: boolean; showDate?: boolean }) {
  const { profileOf } = useAuth()
  const nav = useNavigate()
  const urls = usePhotoUrls(entry.photo_paths)
  const [viewing, setViewing] = useState<string | null>(null)
  const author = profileOf(entry.author_id)
  return (
    <article className="card entry" style={{ borderLeftColor: author?.color }}>
      <div className="entry-head" onClick={() => nav(`/entry/${entry.id}`)}>
        <Avatar id={entry.author_id} />
        <strong>{author?.name}</strong>
        {showDate && <span className="muted small">{formatKoreanDate(entry.date)}</span>}
        {isNew && <NewBadge />}
      </div>
      {entry.body && <p className="entry-body">{entry.body}</p>}
      {entry.photo_paths.length > 0 && (
        <div className={`photos n${Math.min(entry.photo_paths.length, 3)}`}>
          {entry.photo_paths.map((p) =>
            urls[p] ? (
              <img key={p} src={urls[p]} alt="" loading="lazy" onClick={() => setViewing(urls[p])} />
            ) : (
              <div key={p} className="photo-placeholder" />
            ),
          )}
        </div>
      )}
      {viewing && (
        <div className="lightbox" onClick={() => setViewing(null)}>
          <img src={viewing} alt="" />
        </div>
      )}
    </article>
  )
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : '문제가 생겼어요')
