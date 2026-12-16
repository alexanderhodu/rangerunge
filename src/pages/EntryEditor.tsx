import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth'
import { EntryCard, Header, errMsg, usePhotoUrls } from '../components/ui'
import { api } from '../lib/api'
import { today } from '../lib/date'
import { resizeImage } from '../lib/image'
import type { Entry } from '../lib/types'

const MAX_PHOTOS = 6

export default function EntryEditor() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { userId } = useAuth()
  const isNew = !id || id === 'new'

  const [existing, setExisting] = useState<Entry | null>(null)
  const [date, setDate] = useState(params.get('d') ?? today())
  const [body, setBody] = useState('')
  const [paths, setPaths] = useState<string[]>([]) // 저장된 사진
  const [pending, setPending] = useState<{ blob: Blob; url: string }[]>([]) // 새로 고른 사진
  const [removed, setRemoved] = useState<string[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const urls = usePhotoUrls(paths)

  useEffect(() => {
    if (isNew) return
    api.getEntry(id!).then((e) => {
      if (!e) return setError('일기를 찾을 수 없어요')
      setExisting(e)
      setDate(e.date)
      setBody(e.body)
      setPaths(e.photo_paths)
    })
  }, [id, isNew])

  const addPhotos = async (files: FileList | null) => {
    if (!files) return
    const room = MAX_PHOTOS - paths.length - pending.length
    const picked = [...files].slice(0, Math.max(0, room))
    if (files.length > room) setError(`사진은 최대 ${MAX_PHOTOS}장까지 붙일 수 있어요`)
    try {
      const resized = await Promise.all(picked.map((f) => resizeImage(f)))
      setPending((p) => [...p, ...resized.map((blob) => ({ blob, url: URL.createObjectURL(blob) }))])
    } catch (err) {
      setError(errMsg(err))
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!body.trim() && paths.length + pending.length === 0) return setError('내용이나 사진을 넣어 주세요')
    setBusy(true)
    setError('')
    try {
      const uploaded: string[] = []
      for (const p of pending) uploaded.push(await api.uploadPhoto(p.blob))
      await api.saveEntry({ date, body: body.trim(), photo_paths: [...paths, ...uploaded] }, isNew ? undefined : id)
      await api.deletePhotos(removed)
      nav('/diary', { replace: true })
    } catch (err) {
      setError(errMsg(err))
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!confirm('이 일기를 지울까요?')) return
    try {
      await api.deleteEntry(id!)
      await api.deletePhotos(existing?.photo_paths ?? [])
      nav(-1)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  if (existing && existing.author_id !== userId) {
    return (
      <div className="page">
        <Header title="일기" back />
        <EntryCard entry={existing} />
      </div>
    )
  }

  return (
    <div className="page">
      <Header title={isNew ? '일기 쓰기' : '일기 수정'} back />
      <form className="card form" onSubmit={submit}>
        <label>
          날짜
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label>
          오늘 하루
          <textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} placeholder="오늘 있었던 일, 하고 싶은 말…" autoFocus={isNew} />
        </label>
        <div className="photo-edit">
          {paths.map((p) => (
            <div key={p} className="thumb">
              {urls[p] ? <img src={urls[p]} alt="" /> : <div className="photo-placeholder" />}
              <button type="button" aria-label="사진 빼기" onClick={() => { setPaths((x) => x.filter((y) => y !== p)); setRemoved((r) => [...r, p]) }}>×</button>
            </div>
          ))}
          {pending.map((p, i) => (
            <div key={p.url} className="thumb">
              <img src={p.url} alt="" />
              <button type="button" aria-label="사진 빼기" onClick={() => setPending((x) => x.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
          {paths.length + pending.length < MAX_PHOTOS && (
            <label className="thumb add">
              <input type="file" accept="image/*" multiple hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = '' }} />
              📷<span>사진</span>
            </label>
          )}
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn primary" disabled={busy}>{busy ? '올리는 중…' : '저장'}</button>
        {!isNew && <button type="button" className="btn danger" onClick={remove}>삭제</button>}
      </form>
    </div>
  )
}
