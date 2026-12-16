import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth'
import { Avatar, Header, errMsg } from '../components/ui'
import { api } from '../lib/api'
import { formatKoreanDate, formatTimeRange, today } from '../lib/date'
import type { DiaryEvent, EventInput } from '../lib/types'

export default function EventEditor() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { userId, profileOf } = useAuth()
  const isNew = !id || id === 'new'
  const initialDate = params.get('d') ?? today()

  const [existing, setExisting] = useState<DiaryEvent | null>(null)
  const [form, setForm] = useState<EventInput>({
    title: '', start_date: initialDate, end_date: initialDate, start_time: null, end_time: null, memo: '',
  })
  const [allDay, setAllDay] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (isNew) return
    api.getEvent(id!).then((e) => {
      if (!e) return setError('일정을 찾을 수 없어요')
      setExisting(e)
      const { title, start_date, end_date, start_time, end_time, memo } = e
      setForm({ title, start_date, end_date, start_time, end_time, memo })
      setAllDay(!start_time)
    })
  }, [id, isNew])

  const set = <K extends keyof EventInput>(k: K, v: EventInput[K]) => setForm((f) => ({ ...f, [k]: v }))
  const mine = isNew || existing?.author_id === userId

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return setError('제목을 적어 주세요')
    const input: EventInput = {
      ...form,
      title: form.title.trim(),
      end_date: form.end_date < form.start_date ? form.start_date : form.end_date,
      start_time: allDay ? null : form.start_time || '09:00',
      end_time: allDay ? null : form.end_time || null,
    }
    setBusy(true)
    try {
      await api.saveEvent(input, isNew ? undefined : id)
      nav(`/?d=${input.start_date}`, { replace: true })
    } catch (err) {
      setError(errMsg(err))
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!confirm('이 일정을 지울까요?')) return
    try {
      await api.deleteEvent(id!)
      nav(-1)
    } catch (err) {
      setError(errMsg(err))
    }
  }

  if (!mine && existing) {
    return (
      <div className="page">
        <Header title="일정" back />
        <div className="card detail" style={{ borderLeftColor: profileOf(existing.author_id)?.color }}>
          <div className="row"><Avatar id={existing.author_id} /> <strong>{profileOf(existing.author_id)?.name}의 일정</strong></div>
          <h2>{existing.title}</h2>
          <p>
            {formatKoreanDate(existing.start_date)}
            {existing.end_date !== existing.start_date && ` ~ ${formatKoreanDate(existing.end_date)}`}
            <br />
            <span className="muted">{formatTimeRange(existing.start_time, existing.end_time)}</span>
          </p>
          {existing.memo && <p className="memo">{existing.memo}</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <Header title={isNew ? '새 일정' : '일정 수정'} back />
      <form className="card form" onSubmit={submit}>
        <label>
          제목
          <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="예: 저녁 약속" autoFocus={isNew} />
        </label>
        <div className="row2">
          <label>
            시작일
            <input type="date" value={form.start_date} onChange={(e) => set('start_date', e.target.value)} required />
          </label>
          <label>
            종료일
            <input type="date" value={form.end_date} min={form.start_date} onChange={(e) => set('end_date', e.target.value)} required />
          </label>
        </div>
        <label className="check">
          <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} /> 하루 종일
        </label>
        {!allDay && (
          <div className="row2">
            <label>
              시작 시간
              <input type="time" value={form.start_time ?? ''} onChange={(e) => set('start_time', e.target.value || null)} />
            </label>
            <label>
              끝 시간
              <input type="time" value={form.end_time ?? ''} onChange={(e) => set('end_time', e.target.value || null)} />
            </label>
          </div>
        )}
        <label>
          메모
          <textarea rows={3} value={form.memo} onChange={(e) => set('memo', e.target.value)} placeholder="장소, 준비물 등" />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn primary" disabled={busy}>{busy ? '저장 중…' : '저장'}</button>
        {!isNew && (
          <button type="button" className="btn danger" onClick={remove}>삭제</button>
        )}
      </form>
    </div>
  )
}
