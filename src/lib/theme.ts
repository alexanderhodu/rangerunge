// 앱 테마 색: 기기마다 따로 저장됩니다 (각자 휴대폰에서 원하는 색으로).
export interface Theme {
  id: string
  name: string
  accent: string // 버튼, 선택한 날짜, 강조 글씨
  bg: string // 화면 배경
  sel: string // 달력에서 선택한 날 배경
  line: string // 테두리
}

export const THEMES: Theme[] = [
  { id: 'coral', name: '코랄', accent: '#d9776f', bg: '#fbf6ef', sel: '#f6ebe1', line: '#ece3d8' },
  { id: 'peach', name: '피치', accent: '#e58e5a', bg: '#fdf6ee', sel: '#f9e9db', line: '#efe2d2' },
  { id: 'rose', name: '로즈', accent: '#cf6f95', bg: '#fcf5f7', sel: '#f6e4ec', line: '#efdfe6' },
  { id: 'lavender', name: '연보라', accent: '#8b78c9', bg: '#f7f5fc', sel: '#ebe6f7', line: '#e3def0' },
  { id: 'sky', name: '하늘', accent: '#5b93cf', bg: '#f3f7fb', sel: '#e2ecf7', line: '#dde6ef' },
  { id: 'mint', name: '민트', accent: '#4fa58e', bg: '#f3f9f6', sel: '#e0f0ea', line: '#dbe9e3' },
  { id: 'olive', name: '올리브', accent: '#8a9a4b', bg: '#f8f8f0', sel: '#ecefdc', line: '#e5e6d6' },
  { id: 'charcoal', name: '차콜', accent: '#5a5552', bg: '#f6f5f3', sel: '#e9e6e3', line: '#e2dfdb' },
]

const KEY = 'app-theme'

export function getThemeId() {
  return localStorage.getItem(KEY) ?? 'coral'
}

export function applyTheme(id: string) {
  const t = THEMES.find((x) => x.id === id) ?? THEMES[0]
  const s = document.documentElement.style
  s.setProperty('--accent', t.accent)
  s.setProperty('--bg', t.bg)
  s.setProperty('--sel', t.sel)
  s.setProperty('--line', t.line)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.bg)
}

export function setTheme(id: string) {
  localStorage.setItem(KEY, id)
  applyTheme(id)
}
