# TECH_STACK — 25world

> 바이브코딩 20개 사이트 포털. Next.js 14 정적 내보내기 → Netlify 호스팅. **마지막 업데이트: 2026-12-12**

## 아키텍처

```
lib/sites.ts (데이터 SSOT)
   │
   ▼
Next.js 14 App Router (전부 서버 컴포넌트, 클라이언트 JS 최소)
   ├─ WorldHero ── IconMarquee ×2 ── SiteIcon (캐러셀 칩)
   └─ CategorySection ×5 ── NodeCard (타원 노드)
   │
   ▼  npm run build (output:'export')
out/  ──────────────►  Netlify 정적 호스팅
```

## 스택 상세

| 이름 | 버전 | 용도 | 위치 | 비고 |
|---|---|---|---|---|
| Next.js | 14.2.x | 정적 사이트 생성 | `next.config.mjs` | `output:'export'` |
| React | 18.3.x | UI 렌더링 | `app/`, `components/` | 전부 서버 컴포넌트 |
| TypeScript | 5.x | 타입 안전성 | `tsconfig.json` | strict, `CategoryId` 유니언으로 FK 강제 |
| Tailwind CSS | 3.4.x | 스타일 + 캐러셀 keyframes | `tailwind.config.ts` | `darkMode:'class'`, scroll-left/right 30s |
| shadcn/ui Button·Badge·Card | — | CTA·궤도 상세 카드 | `components/ui/` | radix-slot + cva |
| Paperlogy 폰트 | 400/600/700/800 | 전역 서체 (셀프호스팅 woff2) | `public/fonts/`, `app/globals.css` | 외부 CDN 미사용 |
| CategoryOrbital | — | 카테고리별 궤도 UI (자동 회전 + 상세 카드) | `components/category-orbital.tsx` | 클라이언트 컴포넌트 |
| clsx / tailwind-merge | — | `cn()` 유틸 | `lib/utils.ts` | |
| lucide-react | — | 테마 스위처 아이콘 | `components/theme-switcher.tsx` | Sun/Moon/Scroll |
| 비서ON 브리지 v2 | 2 | 비서ON(지니) 음성 제어: 화면 읽기·클릭·입력 | `public/bisheon-bridge.js`, `app/layout.tsx` | 비서ON 이 연 창·탭(허용 주소)에서만 동작, 일반 방문자에게는 무동작. 삭제·결제·비밀번호 거부, 저장·게시·로그인은 비서ON 화면 확인 |
| 테마 시스템 | — | 주간/야간(기본)/E-ink 3모드 | `components/theme-switcher.tsx`, `app/globals.css`, `lib/membership.ts` | localStorage `25world:theme` + FOUC 방지 인라인 스크립트. 로그인 시 Firestore `users/{uid}.theme` 로 기기 간 동기화 |
| PWA | — | 홈 화면 설치 + 오프라인 | `public/manifest.webmanifest`, `public/sw.js` | SW는 프로덕션에서만 등록. `_next/static/*` 해시 자산은 SW 가 가로채지 않음(실패 시 HTML 로 잘못 대체 응답되는 것 방지) |
| Firebase Auth | 12.x (npm) | 첫 화면 구글 로그인 게이트 | `components/auth-gate.tsx`, `lib/firebase.ts` | UI 게이트 (정적 사이트) |
| 카카오 로그인 | — | 구글 옆 카카오 로그인 (code→커스텀 토큰) | `lib/kakao.ts`, `app/kakao/page.tsx`, `netlify/functions/kakao-auth.mjs` | **Netlify Function(무료·상시)** 이 카카오 토큰 교환 + `node:crypto` RS256 로 Firebase 커스텀 토큰 서명(uid=`kakao_{id}`). Render 의존 제거. 시크릿은 Netlify env 에만 |
| 블로그 섹션 | — | 저장 글 목록·새 창 읽기·다운로드·하트·글별 VIP 지정 | `components/blog-section.tsx`, `lib/previews.ts` | 목록=Apps Script, 본문=Firestore, 좋아요=Firestore likes(1인 1하트). 관리자가 `previews/{id}.paid`로 유료 전용 지정 → 일반회원은 목록엔 보이되 열람 차단(카드/리스트/`/post` 모두 UI 게이트) |
| 동적 사이트 | — | 관리자 모드에서 사이트 추가/수정/삭제 — 재배포 없이 즉시 반영 | `lib/use-sites.ts`, `components/site-admin.tsx` | 구글시트 'sites' 탭. `scripts/blog-webapp.gs`(posts+sites 겸용). savedAt 은 시트 자동 날짜 인식을 막기 위해 일반 텍스트로 고정 저장(2026-08-04, 9시간 시간대 오인식 버그 수정) |
| 관리자 콘솔 (/admin) | — | 관리 UI 를 별도 페이지로 분리 — 메인 페이지 경량화 | `app/admin/page.tsx`, `components/admin/library-settings.tsx`, `lib/admin.ts` | 회원 등급·사이트/카테고리·자료실 설정을 메인에서 제거(홈 First Load JS 316→308 kB). 탭별 `next/dynamic` 지연 로딩. 상태 헬퍼(`lib/admin.ts`)를 버튼 UI 와 분리해 글 페이지가 Link·라우터를 끌고 오지 않게 함. 글·파일 단위 작업은 현장(관리자 모드)에 유지 |
| 회원 등급 | — | 일반/유료/VIP/관리자 — 유료 사이트·자료실 열람 게이팅 | `lib/membership.ts`, `firestore.rules` | Firestore `users/{uid}.group`. 규칙(2026-09-16): 본인 문서만 읽기, 목록·등급 변경·삭제는 관리자(주인장 구글 계정 또는 group=admin)만, 본인은 group·role·유튜브 무료횟수 변경 불가. 배포: `firebase deploy --only firestore:rules --project jini-vibe-coding` |
| 유튜브→블로그 무료 이용 한도 | — | 일반회원 최초 5회 + 이후 7일 1회 무료, 유료회원 무제한 | `components/youtube-request.tsx` | 실제 횟수 관리는 tg-post-saver 서버(`yt-quota.js`)가 Firebase ID 토큰으로 본인 확인 후 처리 — 프론트는 안내문만 표시 · AI 비용 표시(2026-11-12): 끝나면 '💰 이번 … 비용 약 N원 ($)' 줄 — 서버(tg-post-saver llm-cost.js)가 실제 토큰 사용량으로 계산 |
| 듀얼 브레인 (블로그 지식베이스 Q&A) | — | 블로그 글을 지식베이스로 질문·답변 + 처리 과정을 task graph 로 표시 | `components/blog-ask.tsx`, `app/globals.css`(`.kb-flow`) | 백엔드 = tg-post-saver `kb.js`(`POST /api/kb/ask`, NDJSON 스트림). 후보 글 노드 hover=찾은 문장·판정 이유, 클릭=원문. 답변의 `[n]` 은 원문 링크. 관련 글 없으면 "지식베이스에 없음" 배너 + LLM 일반 지식 답변. **유료회원 이상 전용**(일반회원은 잠금 안내, 서버도 `PAID_ONLY` 로 거절). **내 질문 기록** = `users/{uid}/kbChats`(서버만 저장, 규칙상 본인만 읽기·삭제, 관리자도 못 봄) — 목록에서 누르면 그래프·답변 재표시. **참고한 글 → NotebookLM**: 글 전체 텍스트 한 번에 복사(질문 머리말 + `[n]` 제목·출처·본문) / URL(`/r/{id}`) 복사 / NotebookLM 열기 + 3단계 안내. 본문은 패널이 뜰 때 미리 받아 두어 클릭 즉시 복사(브라우저 클립보드 제약 대응). 복사 도우미 `components/notebooklm/nlm-copy.ts` 는 하단 트레이와 공용. `next/dynamic` 지연 로딩이라 홈 First Load JS 변화 없음(308 kB) ⚡ Jev 노드: 후보 15개 판정 시간·비용, 후보 글별 Jev 점수, 판정 막대(덧붙인 글 ⚡), 키 없으면 "꺼짐". · AI 비용 표시(2026-11-12): 끝나면 '💰 이번 … 비용 약 N원 ($)' 줄 — 서버(tg-post-saver llm-cost.js)가 실제 토큰 사용량으로 계산 |
| 헤르메스 연구소 (연구하기) | — | 내가 만든 사이트들을 근거로 헤르메스 에이전트가 연구·보고서 작성, 에이전트 작업대 연출이 실제 진행에 맞춰 움직임 | `components/research-panel.tsx`, `components/world-hero.tsx`, `app/globals.css` | 주인장(또는 group=admin)만 보임. Firestore `researchJobs`(등록·본인 읽기·삭제만 클라이언트, 진행 기록은 맥북 워커가 firebase-admin 으로). 실행은 맥북의 tg-post-saver `research/worker.js` → `hermes -z … -t file`(파일 읽기만). 맥북이 꺼져 있으면 대기했다가 켜지면 시작. 연구가 끝나면 NotebookLM 노트북·한국어 슬라이드까지 자동 생성 → 슬라이드 PDF 는 Firestore `researchFiles` 조각(본인만 읽기)으로 저장해 연구소 안에서 슬라이드쇼 재생(Storage 버킷 없음). PPTX 는 NotebookLM 에서 ⚡ Jev 검증 에이전트: 사이트 43개 1차 순위 막대 + 사서 최종 선택 ✓ 겹쳐 표시(Jev 는 순서만, 빼지 않음). · AI 비용 표시(2026-11-12): 끝나면 '💰 이번 … 비용 약 N원 ($)' 줄 — 서버(tg-post-saver llm-cost.js)가 실제 토큰 사용량으로 계산 |
| 화면 구성 선택 (기존 / 프로스티드 폴더) | — | 헤더 버튼으로 히어로 구성 선택, PC·모바일 따로 이 기기에 기억 | `lib/layout-mode.ts`, `components/layout-switcher.tsx`, `components/folder-hero.tsx`, `components/ui/frosted-folder-lookbook.tsx` | 폴더 컴포넌트는 외부 UI 프롬프트 코드(시트 href 만 추가, 의존성 없음, 지연 로딩). 사진 `public/lookbook`(Unsplash). `LAYOUT_INIT`(app/layout.tsx)가 페인트 전 `data-layout` 설정 — 기존 히어로 번쩍임 방지. 색 테마와 별개 |
| 자료실 | — | 목록 전체 공개, VIP 파일 다운로드는 유료 이상(한시적 무료 기간엔 모두), 업로드·삭제·VIP·기간 지정은 관리자 | `components/library-section.tsx`, `lib/library.ts` | 백엔드 = `scripts/library-webapp.gs`. VIP 는 zip 확장자 기본 + 관리자 파일별 오버라이드(`VIP_FILES`), 무료 기간(`FREE_WINDOWS`, 한국시간·종료일 포함). **다운로드는 tg-post-saver 가 대행** — `/api/library/ticket` → Apps Script `authorize`(판정) → 서버가 드라이브에서 스트리밍. 이메일 없는 카카오 회원·구글 미로그인 브라우저도 가능. **현재 탭 스트리밍 다운로드(2026-11-16)**: `about:blank` 새 창 없이 파일 카드 안에서 진행률(%)·전송량·속도 표시 및 완료 후 OS별 저장 위치·다운로드 목록 단축키 안내·다른 폴더 저장 지원 · 다운로드 횟수(2026-11-17): 끝까지 받은 경우만 티켓당 1회, 관리자 모드 제외 → Firestore libraryStats/{fileId}(downloads·lastAt, 서버만 쓰기·누구나 읽기). 관리자 모드 자료실 각 파일에 '⬇ 다운로드 N회'. 유료 판정은 serverPaid(회원 명부 실시간, 2026-11-16) |
| 사이트별 부가 자료 (GIT코드·프롬프트·메모) | — | 사이트 상세 팝업에 GIT코드/프롬프트 버튼 — 열람 유료회원 이상, 업로드·메모는 관리자만 | `lib/site-resources.ts`, `components/category-orbital.tsx` | Firestore `siteResources/{siteId}`(gitUrl, promptMd, promptFileName, coreNote). 프롬프트는 .md 업로드 → 팝업에서 복사 버튼 GIT 주소 16개 등록(2026-10-22, 로컬 폴더 원격·공개 여부·사이트 제목 대조로 확인된 본인 공개 저장소만). Firestore 규칙: 읽기는 유료회원 이상·주인장만(쓰기는 관리자 모드 때문에 개방 유지). |
| 에이전트 협업 연출 **(연동테스트중)** | — | 카테고리 궤도 중앙 허브 클릭 → 각 사이트로 입자가 튀는 애니메이션 | `components/category-orbital.tsx`, `app/globals.css`(`agent-particle-travel`) | **실제 자동화 없음** — 순수 CSS 시각 연출. 4.2초간 재생 후 "완료!" 표시, 재생 중 궤도 회전은 정지 |
| 프론트엔드 안정성 (재시도 캐시 + 에러 경계) | — | 계정 전환 직후 등 일시적 오류로 사이트목록/설정/부가자료가 빈 채로 굳는 것 방지 | `lib/use-sites.ts`, `lib/site-config.ts`, `lib/site-resources.ts`, `components/error-boundary.tsx` | 로더 실패 시 최대 3회 짧게 재시도, 그래도 실패하면 다음 호출에서 다시 시도(캐시에 실패를 고정하지 않음). 최상위 `ErrorBoundary` 가 렌더링 오류로 전체 페이지가 빈 화면이 되는 것을 막음. 동적 사이트 캐시는 `useState` 초기값이 아니라 마운트 후 `useEffect`에서 반영해 정적 빌드 HTML과 재방문자 첫 렌더가 어긋나던 하이드레이션 불일치(React #418/423/425) 제거 |
| 전역 로딩 팝업 + 섹션 기본 숨김 | — | 자료실·블로그 백그라운드 로딩 상태를 귀여운 팝업으로 표시, 두 섹션 모두 새 세션마다 기본 숨김 | `lib/loading-bus.ts`, `components/loading-popup.tsx`, `components/blog-section.tsx`, `components/library-section.tsx` | 로딩 시작/종료를 이벤트 버스로 알려 헤더 아래 팝업 하나로 통합 표시. 접힘 상태는 세션 중 직접 펼친 경우만 `sessionStorage`로 유지 |
| Netlify | — | 호스팅 | — | Build `npm run build` / Publish `out` |

## 왜 이 선택인가

- **DB 없음**: 20건의 정적 데이터는 `lib/sites.ts` TS 상수가 가장 싸고 안전 (타입 검증 공짜). 30개 초과 시 ERD §7 경로로 이관.
- **정적 내보내기**: 서버 비용 0, Netlify 무료 티어로 충분. 이미지 요청 0건(전부 인라인 SVG)이라 Lighthouse 성능 확보.
- **서버 컴포넌트 only**: 캐러셀 일시정지·호버 효과를 전부 CSS로 처리해 클라이언트 JS 번들 최소화 (First Load 87.5kB).
- **자료실 = Apps Script 웹앱 (서비스 계정 아님)**: 서비스 계정은 개인(My Drive) 폴더에 파일을 만들 수 없다(저장용량 할당 없음 → `Service Accounts do not have storage quota`). Apps Script 웹앱은 소유자 권한으로 실행돼 내 드라이브에 그대로 저장되고, GCP OAuth 클라이언트·리프레시 토큰 관리도 필요 없다.

## 외부 의존 서비스

- **Netlify 무료 티어**: 대역폭 100GB/월 — 정적 HTML 1페이지라 사실상 무제한. 요금 영향 없음.
- 외부 CDN/폰트/이미지 요청 **0건** (보안·성능 규칙, TRD §9).

## 알려진 한계

- 배터리 인디케이터(서버 용량 신호등)는 **해당 없음** — 백엔드·서버리스 함수가 전혀 없는 순수 정적 사이트.
- 방문 카운트·검색·상태 배지는 Phase 2 백로그 (TASK.md T-15~T-18).
- **자료실 다운로드는 서버 검증 + 서버 대행 전달** (2026-09-13 변경): Apps Script 가 Firebase ID 토큰을 Identity Toolkit 으로 검증(위조 불가)하고, 무료 기간·VIP·유료회원(이메일 또는 uid)을 판정한다. 통과하면 소유자 OAuth 토큰을 **tg-post-saver 서버에만**(스크립트 속성 `SERVER_SECRET` 인증) 주고, 서버가 드라이브에서 받아 회원에게 흘려보낸다. 예전 방식(회원 이메일에 뷰어 권한 부여 → 드라이브 링크)은 카카오 로그인 회원이 로그인 기록에 이메일이 없어 전부 `login-required` 로 막혔고, 브라우저에 같은 구글 계정으로 로그인하지 않은 회원도 받을 수 없었다. 드라이브 폴더 공유는 여전히 "제한됨"으로 둔다.
- 유료회원 판정 근거를 Firestore 가 아니라 Apps Script 속성에 두는 이유: `users/{uid}` 는 클라이언트가 쓸 수 있어(규칙이 개방형) 등급 자가 승격이 가능하다. 등급 변경 후에는 관리자 화면에서 **동기화**를 눌러야 서버 목록에 반영된다.
- 업로드는 **브라우저 → 드라이브 직접(resumable)** 경로가 기본이라 파일 크기 제약이 사실상 없다(가드 2GB, 실질 상한은 계정 저장용량 15GB). Apps Script 는 1회성 OAuth 토큰만 발급한다. 구버전 웹앱이면 base64 폴백(≤30MB)으로 자동 전환.
- **관리자 키·서버 비밀값은 코드에 두지 않는다** (2026-09-13): 이 저장소는 공개라 예전 `ADMIN_KEY` 가 누구에게나 보였다(사이트 관리자 버튼 툴팁에도 노출). 그 키로 자료실 `token` 을 부르면 소유자 드라이브 토큰까지 받을 수 있었다. 이제 두 Apps Script 모두 **스크립트 속성**(`ADMIN_KEY`, 자료실은 `SERVER_SECRET` 추가)에서 읽고, 값이 비어 있으면 어떤 요청도 관리자로 인정하지 않는다. 옛 키는 git 기록에 남아 있으므로 반드시 새 값으로 교체한다.
- **회원 명부(users)는 규칙으로 잠근다** (2026-09-16): 예전 규칙이 "누구나 읽고 쓰기"라 공개 웹 API 키만으로 회원 전체의 이메일·등급을 읽을 수 있었고, 회원이 자기 등급을 paid 로 올리는 것도 가능했다. 이제 본인 문서만 읽고, 목록·등급 변경은 관리자만 한다. 서버(tg-post-saver)는 firebase-admin 으로 접근한다. 나머지 컬렉션은 여전히 개방형이다.
- **tg-post-saver 맥북↔Render 분담 컬렉션** (2026-10-16): `runtime/mac`(맥북 하트비트)·`subJobs`(유튜브 자막 대행 큐)를 개방형 규칙으로 추가했다. 그 전엔 `runtime` 규칙이 없어 하트비트가 늘 거부됐고, 음성 생성 "맥북 우선" 분담이 실제로는 동작하지 않았다. Render IP 는 유튜브 자막 다운로드가 429 로 막혀 맥북이 대신 받는다.
