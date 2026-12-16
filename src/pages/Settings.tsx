import { useEffect, useState } from 'react'
import { useAuth } from '../auth'
import { Header, errMsg } from '../components/ui'
import { api } from '../lib/api'
import { THEMES, getThemeId, setTheme } from '../lib/theme'

const COLORS = ['#e8837e', '#f0a35e', '#e9c46a', '#7fb685', '#6f9fd8', '#9b8bd4', '#d48bb8', '#8a8a8a']

export default function Settings() {
  const { me, partner, refreshProfiles } = useAuth()
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [themeId, setThemeId] = useState(getThemeId)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (me) {
      setName(me.name)
      setColor(me.color)
    }
  }, [me])

  const save = async () => {
    setMsg(null)
    try {
      await api.updateProfile({ name: name.trim() || me?.name, color })
      await refreshProfiles()
      setMsg({ ok: true, text: '저장했어요 ✓' })
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) })
    }
  }

  return (
    <div className="page">
      <Header title="설정" />
      {!me && <p className="error">내 프로필을 불러오지 못했어요. 잠시 후 다시 열어 주세요.</p>}
      <div className="card form">
        <label>
          내 이름
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={10} />
        </label>
        <div>
          <div className="label">내 색상</div>
          <p className="muted small" style={{ margin: '4px 0 10px' }}>달력 점, 일정·일기 카드 줄에 나를 나타내는 색이에요.</p>
          <div className="swatches">
            {COLORS.map((c) => (
              <button
                key={c}
                className={`swatch ${c === color ? 'on' : ''}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
                aria-label={c}
              />
            ))}
          </div>
        </div>
        {msg && <p className={msg.ok ? "ok" : "error"}>{msg.text}</p>}
        <button className="btn primary" onClick={save}>저장</button>
      </div>
      <div className="card form">
        <div>
          <div className="label">앱 테마 색</div>
          <p className="muted small" style={{ margin: '4px 0 10px' }}>이 휴대폰에서만 바뀌어요. 누르면 바로 적용돼요.</p>
          <div className="themes">
            {THEMES.map((t) => (
              <button
                key={t.id}
                className={`theme ${t.id === themeId ? 'on' : ''}`}
                style={{ background: t.bg }}
                onClick={() => {
                  setTheme(t.id)
                  setThemeId(t.id)
                }}
              >
                <i style={{ background: t.accent, borderColor: t.sel }} />
                {t.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      {partner && (
        <div className="card row">
          <span className="avatar" style={{ background: partner.color, width: 28, height: 28 }}>{partner.name.slice(0, 1)}</span>
          <span>함께 쓰는 사람: <strong>{partner.name}</strong></span>
        </div>
      )}
      <button className="btn" onClick={() => api.signOut()}>로그아웃</button>
      <p className="muted small version">버전 {__BUILD_TIME__}</p>
    </div>
  )
}
