import { useEffect, useState } from 'react'
import { useAuth } from '../auth'
import { Header, errMsg } from '../components/ui'
import { api } from '../lib/api'

const COLORS = ['#e8837e', '#f0a35e', '#e9c46a', '#7fb685', '#6f9fd8', '#9b8bd4', '#d48bb8', '#8a8a8a']

export default function Settings() {
  const { me, partner, refreshProfiles } = useAuth()
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (me) {
      setName(me.name)
      setColor(me.color)
    }
  }, [me])

  const save = async () => {
    try {
      await api.updateProfile({ name: name.trim() || me?.name, color })
      await refreshProfiles()
      setMsg('저장했어요')
    } catch (e) {
      setMsg(errMsg(e))
    }
  }

  return (
    <div className="page">
      <Header title="설정" />
      <div className="card form">
        <label>
          내 이름
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={10} />
        </label>
        <div>
          <div className="label">내 색상</div>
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
        {msg && <p className="muted small">{msg}</p>}
        <button className="btn primary" onClick={save}>저장</button>
      </div>
      {partner && (
        <div className="card row">
          <span className="avatar" style={{ background: partner.color, width: 28, height: 28 }}>{partner.name.slice(0, 1)}</span>
          <span>함께 쓰는 사람: <strong>{partner.name}</strong></span>
        </div>
      )}
      <div className="card small muted">
        휴대폰 홈 화면에 추가하면 앱처럼 쓸 수 있어요.
        <br />
        아이폰: Safari 공유 버튼 → "홈 화면에 추가"
        <br />
        안드로이드: Chrome 메뉴 ⋮ → "홈 화면에 추가"
        {api.mode === 'demo' && (
          <>
            <br />
            <br />
            지금은 체험 모드라 이 기기에만 저장돼요.
          </>
        )}
      </div>
      <button className="btn" onClick={() => api.signOut()}>로그아웃</button>
    </div>
  )
}
