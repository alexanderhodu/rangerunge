import { createDemoApi } from './demoApi'
import { createSupabaseApi } from './supabaseApi'
import type { Api } from './types'

// 공개용 주소와 키입니다. 브라우저에 그대로 보여도 괜찮은 값이에요.
// 데이터는 로그인한 두 사람만 열 수 있도록 Supabase 보안 규칙(RLS)이 지킵니다.
const DEFAULT_URL = 'https://yvfrrskwhtsqdxhwatnp.supabase.co'
const DEFAULT_KEY = 'sb_publishable_-gT8HMOKXidz-Dwss8PHAg_yW78hyiV'

// VITE_DEMO=1 로 실행하면 서버 없이 체험 모드로 동작합니다.
const demo = import.meta.env.VITE_DEMO === '1'
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || DEFAULT_URL
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || DEFAULT_KEY

export const api: Api = demo ? createDemoApi() : createSupabaseApi(url, key)
