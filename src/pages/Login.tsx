import { useState, type FormEvent } from 'react'
import { api } from '../lib/api'

export default function Login() {
  const [email, setEmail] = useState(() => localStorage.getItem('last-email') ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.signIn(email.trim(), password)
      localStorage.setItem('last-email', email.trim())
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <div className="login-logo">📔</div>
      <h1>랑이렁이 다이어리</h1>
      <p className="muted">둘만의 일정과 하루를 나눠요</p>
      <form onSubmit={submit} className="card form">
        {api.mode === 'demo' ? (
          <p className="notice">
            체험 모드예요. 아직 서버가 연결되지 않아 이 기기에만 저장돼요. 아무 값이나 넣고 들어가 보세요.
          </p>
        ) : null}
        <label>
          이메일
          <input type="email" name="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required={api.mode !== 'demo'} />
        </label>
        <label>
          비밀번호
          <input type="password" name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required={api.mode !== 'demo'} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn primary" disabled={busy}>
          {busy ? '들어가는 중…' : '들어가기'}
        </button>
      </form>
    </div>
  )
}
