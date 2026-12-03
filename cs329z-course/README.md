# Stanford CS329Z 한국어 스터디 (사이트 섹션 원본)

사이트 경로

- 코스 홈: `/t/cs329z` → `/t/cs329z/0000-course-home` 으로 바로 이동 (`content/topics.json`의 `"home"`)
- 세션: `/t/cs329z/z01-agents-history`, `/t/cs329z/z02-agent-anatomy` … (노트 파일 이름을 소문자로)
- 슬라이드 강의: `/slides/cs329z/` → `/slides/cs329z/z01/` … (Z01~Z27·Z34~Z36·Z46~Z51 묶음, 나머지는 "준비 중")

이 폴더는 Study_FDE 봇이 쓴 CS329Z 세션 노트를 사이트로 옮길 때 쓰는 **스냅샷과 설정**이에요.
노트의 원본은 봇 폴더(`/Users/passeth/.orca/bots/study-fde/study/cs329z/`)에 있고, 이 저장소에서는 고치지 않아요.
Markdown 변환기는 Claude FDE 섹션과 같은 `scripts/lib/study-md.mjs`를 써요.

```text
cs329z-course/
  source/README.md          # 봇 원본 README.md (커리큘럼 표: 주·강의·세션·가제) — 자동, 직접 고치지 않기
  source/sessions/ZNN-*.md  # 봇 원본 sessions/ 노트 — 자동, 직접 고치지 않기
  overview.md               # 코스 홈 "이 스터디는" 소개 글 (사이트용으로 직접 쓰는 글)
  cs329z.config.json        # 원본 경로, 원본 사이트 주소, 강사 이름(텍스트), 세션별 영상 주소(선택)
  assets/cs329z.css         # 블루·그린 테마 (세션·코스 홈 공통)
  assets/cs329z.js          # 진도(완료 체크, localStorage "mystudy.cs329z.done")
  slides-overlay/           # 슬라이드 강의에 덧붙이는 mystudy 코드 (강의 이동·위치 표시, 진도 잇기 — 여기서 고치기)
scripts/sync-cs329z.mjs     # 원본 → 스냅샷 → public/lessons/cs329z/*.html
scripts/sync-cs329z-slides.mjs  # 슬라이드 묶음 → public/slides/cs329z/ (+ 사본 후처리)
public/lessons/cs329z/      # 생성 결과 (커밋함. 직접 고치지 않기)
public/slides/cs329z/       # 슬라이드 강의 사본 + _mystudy/ 덧붙임 (커밋함. 직접 고치지 않기)
```

## 새 세션 노트가 생겼을 때 / 노트가 고쳐졌을 때

```bash
npm run cs329z:sync       # 봇 폴더 → source/ 복사 → HTML 다시 생성
npm run build             # manifest 갱신 + 빌드 확인
git add cs329z-course public/lessons/cs329z public/slides/cs329z public/manifest.json && git commit
```

- 다른 위치에서 가져오려면 `npm run cs329z:sync -- --src <cs329z 폴더>` 또는 `CS329Z_SRC=<경로> npm run cs329z:sync`.
- 원본 없이 화면만 다시 만들 때(스타일·변환기·config 수정 뒤): `npm run cs329z:render`.
- **가져오는 것:** `README.md`, `sessions/ZNN-*.md` 뿐이에요.
- **공개 관문:** 세션 노트는 frontmatter `status`가 `draft`가 아니거나(`review`·`done`·`final`) `cs329z.config.json`의
  `"publish": ["Z01", … "Z27", "Z34", … "Z36", "Z46", … "Z51"]` 목록에 있을 때만 가져와요. 나머지는 본문을 저장소에 넣지 않고 코스 홈 목차에 "준비 중"으로만 보여요.
  강의를 공개하려면 `publish`에 세션 번호를 더하고(또는 노트 status를 바꾸고) `npm run cs329z:sync`.
- **공개용 거르기:** 이 저장소는 공개예요. README 스냅샷에는 제목, 원본 링크, 커리큘럼 표, 표 아래 안내, 비공식 안내만 남기고
  제작 흐름(원본 PDF·자막, digest, 생성 도구, 내부 경로) 문구는 빼요. 세션 노트에서는 `digest/`를 가리키는 줄만 빼요. 봇 원본 파일은 그대로예요.
- **절대 가져오지 않는 것:** `source/`(원본 슬라이드·자막), `digest/`(내부 정리본), `video/`(영상 원고), `out/`(영상 파일),
  `*_SPEC.md`. 노트의 `## 출처`에 있는 `digest/…` 줄도 페이지에서는 빼요.
- 원본에서 지워진 노트는 스냅샷과 사이트에서도 지워져요.
- README 표에 있지만 노트가 아직 없는 세션은 코스 홈 목차에 "준비 중"으로만 보여요. 노트가 생기면 sync 한 번이면 링크가 걸려요.

## 페이지 구성

| 페이지 | 내용 |
|---|---|
| 코스 홈 | 코스 소개(원본 링크, 강사 이름 텍스트), 주·강의·세션·준비됨 숫자, 내 진도 막대(이 브라우저), `overview.md`, 주차별 51세션 목차(README 표) |
| 세션 | 히어로(주차·강의·세션 번호, 제목, 분량, 상태, 원본 슬라이드 범위) → 영상 자리 → 원본 슬라이드 PDF·원본 강의 영상·슬라이드 강의·원본 사이트 링크 → 차례 → 노트 → "마쳤어요" 체크, 이전/다음 세션, 같은 강의의 세션 → 출처 |
| 공통 아래 | "비공식 한국어 학습 자료 · 원본: Stanford CS329Z(링크)" |

노트 섹션별 처리:

- `오늘의 목표` → 체크 목록, `핵심 정리` → `###`마다 카드 한 장(끝의 `(슬라이드 N)`은 배지로)
- `교수 강의에서 건질 말` → `- [02:29] …`의 시각이 원본 강의 영상(`source_video`)의 그 지점 링크가 돼요
- `확인 문제` → 노트의 `<details><summary>정답과 해설</summary> … </details>`는 접힌 채로 보여요
- `출처` → 맨 아래 숲색 영역. 노트의 `확인 필요`라는 글자는 빨간 배지로 보여요
- 원본 슬라이드 링크는 `## 출처`의 첫 `.pdf` 주소, 원본 영상은 frontmatter `source_video`에서 읽어요

디자인: 딥 오션 블루 `#0B2E4E`, 틸 `#0D9488`, 민트 `#7BE0C3`, 포레스트 그린 `#14453D`, 밝은 하늘색 `#D8EEF7`.
그림 파일 없이 CSS(등고선·물결)만 써요. 스탠퍼드 로고·공식 디자인은 쓰지 않아요. 사이트 다크 모드와 상관없이 밝은 한 가지로 고정.

## 영상

영상 파일은 **저장소에 넣지 않아요**(이유는 `claude-fde-course/README.md`의 "영상" 참고). 유튜브(일부 공개)에 올린 뒤 주소를 적어요.

1. 세션 노트 frontmatter에 `our_video: https://youtu.be/…` (추가 자료 노트와 같은 키. `video:`·`youtube:`도 읽어요)를 넣고 `npm run cs329z:sync`, 또는
2. 봇 노트를 건드리지 않으려면 `cs329z.config.json`에 `"sessions": { "Z01": { "video": "https://youtu.be/…" } }` 후 `npm run cs329z:render`.

- 유튜브 링크는 youtube-nocookie 16:9 임베드, `.mp4` 같은 직접 링크는 `<video>`로 붙어요. 코스 홈 목차 태그도 "노트" → "영상"으로 바뀌어요.
- 주소가 없으면 "영상 준비 중" 자리가 보여요. 봇 폴더 `out/zNN.mp4`가 있는데 주소가 없으면 sync가 알려 줘요.
- `source_video`(스탠퍼드 원본 강의 영상)는 임베드하지 않고 링크로만 달아요.

## 슬라이드 강의 (`/slides/cs329z/`)

같은 강의를 장면 단위로 넘기며 보는 페이지예요(음성·자막·모션). 묶음은 Study_FDE 쪽에서 만들고(`<cs329z>/slides/zNN/`,
세션마다 `index.html + assets/ + audio/`로 따로 완결, theme bluegreen, 점 진행자), 이 저장소는 사본만 둬요.

- 진입: `/slides/cs329z/` (첫 슬라이드 강의로 이동), 세션별 `/slides/cs329z/z01/` — **끝 슬래시 필수**(상대 경로 `./assets`).
- 사이트 쪽 진입점은 `cs329z:render`가 붙여요: 코스 홈 히어로 "슬라이드로 처음부터", 목차 각 줄의 "슬라이드",
  세션 페이지 영상 칸 "슬라이드 강의로 보기"(영상이 아직 없을 때)와 "슬라이드로 보기" 칩. 묶음이 있는 세션에만 붙어요.
- 묶음이 없는 세션은 `/slides/cs329z/zNN/`에 "준비 중" 자리 페이지가 생겨요(`<!-- mystudy:cs329z-slides-placeholder -->`).
  진짜 묶음은 자리 표시가 없으니 덮어쓰지 않아요.

### 슬라이드를 (다시) 받을 때

```bash
npm run cs329z:slides     # <cs329z>/slides/zNN → public/slides/cs329z/zNN 복사 + 사본 후처리 + 덧붙임
npm run cs329z:render     # 코스 홈·세션 페이지의 슬라이드 버튼 갱신
npm run build
git add public/slides/cs329z public/lessons/cs329z && git commit
```

- 다른 위치: `npm run cs329z:slides -- --src <zNN 폴더들이 있는 폴더>` 또는 `CS329Z_SLIDES_SRC=<경로>`. 기본값은 config `source` + `/slides`.
- 묶음이 만드는 중이면(`index.html`, `assets/cues.js`·`slide_player.js`·`study_panels.js`·`study_data.js`, `audio/` 중 하나라도 없음) 아무것도 복사하지 않고 멈춰요.
- 사본만 다시 후처리(덧붙임·커리큘럼·노트 다시 넣기): `npm run cs329z:slides -- --check`. 새 세션 노트를 sync한 뒤에도 돌리면 아래 패널·목록의 노트 링크가 갱신돼요.
- 후처리(원본 폴더는 건드리지 않고 사본에만):
  1. `assets/curriculum.js`(묶음에 잘못 들어 있는 FDE 커리큘럼)를 지우고, README 표 + 사이트 노트로 만든
     `_mystudy/curriculum.js`(17강 = 오른쪽 목록 묶음, 51세션, 묶음 없는 편은 "준비 중")를 대신 넣어요.
  2. `index.html`: 끝 슬래시 보정, 오른쪽 패널 "전체 커리큘럼 · 17개 강의" 칸 보이기, 덧붙임 `<link>`/`<script>`(`<!-- mystudy:cs329z -->`, 내용 해시 `?v=`).
  3. `assets/study_panels.js`: 진도 키를 `cs329z_completed_v1`로(FDE 진도와 섞이지 않게), 출처 탭의 FDE 안내 문구를 CS329Z 안내로.
  4. `assets/study_data.js`(아래 패널): 노트 경로(`/t/cs329z/zNN-…`), 오늘의 목표·핵심 정리 제목·출처를 사이트 세션 노트에서 채워요(`digest/` 줄 제외).
     노트의 `## 확인 문제`(`**N. (객관식)** …` + `(a) … (b) …` + `<details>` 정답)를 퀴즈로 바꿔 넣어요: 객관식은 고르면 바로 채점, 서술형은 "예시 답 보기".
     노트 `our_video`가 있으면 영상(유튜브 nocookie)도 넣고 출처 맨 앞에 "우리 영상"을 적어요.
  5. 아래 패널 탭을 다시 만들어요: 영상(있으면 맨 앞·기본) · 노트 · 확인 문제(문제가 있으면) · 출처.

### 강의 이동·위치 표시 (mystudy 덧붙임, `slides-overlay/`)

FDE의 `claude-fde-course/slides-overlay/lecture_nav.*`를 옮긴 사본이에요(묶음의 `slide_player.js`·`study_panels.js`가 FDE와 같은 파일이라 그대로 붙어요).
고칠 땐 `cs329z-course/slides-overlay/`를 고치고 `npm run cs329z:slides -- --check`.

- 위치 막대: `L01 · 1주차 · 강의 1/17 · What Are Agentic Systems` / `Z01 · 세션 1/51 · 제목 · 장면 n/N`, 이전/다음 강의, 51편 진행 막대(강의별 묶음).
- 마지막 장면 뒤 다음 강의 안내(자동 넘김이면 10초 카운트다운). 바로 다음 편 슬라이드가 아직 없으면 "다음 강의 · 슬라이드 준비 중"
  (노트가 있으면 "노트 보기", 없으면 "코스 홈").
- 오른쪽 목록: 지금 위치 카드, 17개 강의 묶음 · 51세션, 강의별 완료 수, 묶음 없는 편은 "준비 중".
- 단축키: `Shift+→`/`N` 다음 강의, `Shift+←`/`P` 이전 강의.
- `progress_sync.js`: 사이트 세션 페이지의 "마쳤어요"(`mystudy.cs329z.done`)와 슬라이드 완료(`cs329z_completed_v1`)를 이어요.
  슬라이드를 열 때 사이트 쪽 완료를 합치고, 슬라이드를 끝까지 들으면 사이트 쪽에도 적어요.
- 색: 막대·컨트롤과 묶음 패널(`slide_player.css`·`study_panels.css`)에 남은 주황을 틸 `#0D9488`로 덮어요(`lecture_nav.css` 맨 아래, 묶음 파일은 그대로).
  무대 안 그림(stage_kit)은 묶음의 theme-bluegreen 그대로예요.

### 용량

Z01~Z27·Z34~Z36·Z46~Z51 묶음은 약 320MB(세션당 약 9MB, 대부분 장면 음성 mp3)예요. 51편이면 약 450MB가 돼서 GitHub 권장 1GB의 절반 가까이 되고,
git은 다시 만든 mp3를 이력에 계속 쌓아요. 강의가 늘어나기 전에 `audio/`를 객체 저장소(Cloudflare R2, Vercel Blob)로 옮기는 걸 검토하세요.
- `vercel.json`의 SPA 리라이트는 `slides/`를 제외해요. 없는 슬라이드 파일은 앱 화면이 아니라 404가 돼요.
