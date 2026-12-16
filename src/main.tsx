import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { registerSW } from 'virtual:pwa-register'
import { applyTheme, getThemeId } from './lib/theme'

applyTheme(getThemeId())

// 새 버전이 올라오면 바로 받아서 화면을 새로고침합니다.
// 앱을 다시 열거나 다른 앱에서 돌아올 때마다 새 버전이 있는지 확인합니다.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {})
    })
    setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000)
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
