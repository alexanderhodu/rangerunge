import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth'
import Calendar from './pages/Calendar'
import Diary from './pages/Diary'
import EntryEditor from './pages/EntryEditor'
import EventEditor from './pages/EventEditor'
import Login from './pages/Login'
import Settings from './pages/Settings'

function Shell() {
  const { ready, userId } = useAuth()
  if (!ready) return <div className="splash">📔</div>
  if (!userId) return <Login />
  return (
    <>
      <main>
        <Routes>
          <Route path="/" element={<Calendar />} />
          <Route path="/diary" element={<Diary />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/event/:id" element={<EventEditor />} />
          <Route path="/entry/:id" element={<EntryEditor />} />
          <Route path="*" element={<Calendar />} />
        </Routes>
      </main>
      <nav className="tabbar">
        <NavLink to="/" end><span>📅</span>캘린더</NavLink>
        <NavLink to="/diary"><span>📔</span>일기</NavLink>
        <NavLink to="/settings"><span>⚙️</span>설정</NavLink>
      </nav>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </AuthProvider>
  )
}
