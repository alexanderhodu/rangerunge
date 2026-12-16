# 📔 우리 다이어리

둘이서만 쓰는 교환 다이어리 웹앱입니다. 휴대폰 홈 화면에 추가해 앱처럼 씁니다.

- **공유 캘린더:** 각자 일정을 등록하면 사람별 색으로 함께 보입니다.
- **교환 일기:** 날짜별로 글과 사진(최대 6장)을 남깁니다.
- **새로움 표시:** 상대가 새로 올린 일정과 일기에 표시가 붙습니다.

서버 설정 없이 열면 **체험 모드**로 동작합니다. 이때 데이터는 그 기기의 브라우저에만 저장됩니다.

## 처음 설정하기 (한 번만)

### 1. Supabase 프로젝트 만들기 (무료)
1. https://supabase.com 에 가입하고 **New project**를 만듭니다. 지역은 Northeast Asia (Seoul)를 추천합니다.
2. 왼쪽 메뉴 **SQL Editor**에서 `supabase/schema.sql` 내용을 모두 붙여넣습니다.
3. 맨 아래 두 이메일을 **본인과 남편의 실제 이메일**로 바꾼 뒤 **Run**을 누릅니다.
4. **Authentication → Sign In / Providers**에서 **Allow new users to sign up**을 끕니다. 아무나 가입하지 못하게 막는 설정입니다.
5. **Authentication → Users → Add user → Create new user**에서 두 사람의 계정을 만듭니다(이메일과 비밀번호). **Auto Confirm User**에 체크합니다.
6. **Project Settings → API**(또는 Data API)에서 **Project URL**과 **anon public key**를 복사해 둡니다.

### 2. GitHub에 배포하기
1. 이 저장소의 **Settings → Secrets and variables → Actions → New repository secret**에서 다음 두 개를 추가합니다.
   - `VITE_SUPABASE_URL`: Project URL
   - `VITE_SUPABASE_ANON_KEY`: anon public key
2. **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 바꿉니다.
3. **Actions** 탭에서 *Deploy to GitHub Pages*를 실행합니다(**Run workflow**). 이후에는 `main`에 푸시할 때마다 자동으로 배포됩니다.
4. 몇 분 뒤 `https://<GitHub아이디>.github.io/<저장소이름>/` 주소에서 앱이 열립니다.

> anon key는 브라우저에 공개되어도 되는 키입니다. 데이터는 `schema.sql`의 보안 규칙(RLS) 덕분에 허용된 두 이메일로 로그인해야만 읽고 쓸 수 있습니다.

### 3. 휴대폰에 설치하기
- **아이폰:** Safari로 주소를 열고 → 공유 버튼 → **홈 화면에 추가**
- **안드로이드:** Chrome으로 주소를 열고 → 메뉴 ⋮ → **홈 화면에 추가**(또는 앱 설치)

## 개발

```bash
npm install
npm run dev        # .env.local 이 없으면 체험 모드로 실행
npm run build
```

로컬에서 실제 서버에 연결하려면 `.env.local`에 아래 두 값을 넣습니다.

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```
