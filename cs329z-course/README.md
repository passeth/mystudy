# Stanford CS329Z 한국어 스터디 (사이트 섹션 원본)

사이트 경로

- 코스 홈: `/t/cs329z` → `/t/cs329z/0000-course-home` 으로 바로 이동 (`content/topics.json`의 `"home"`)
- 세션: `/t/cs329z/z01-agents-history`, `/t/cs329z/z02-agent-anatomy` … (노트 파일 이름을 소문자로)
- 슬라이드 강의(자리만): `/slides/cs329z/`, `/slides/cs329z/z01/` … — 지금은 "준비 중" 페이지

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
scripts/sync-cs329z.mjs     # 원본 → 스냅샷 → public/lessons/cs329z/*.html
public/lessons/cs329z/      # 생성 결과 (커밋함. 직접 고치지 않기)
public/slides/cs329z/       # 슬라이드 강의 자리 (생성 결과, 커밋함)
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

1. 세션 노트 frontmatter에 `video: https://youtu.be/…` (또는 `youtube:`)를 넣고 `npm run cs329z:sync`, 또는
2. 봇 노트를 건드리지 않으려면 `cs329z.config.json`에 `"sessions": { "Z01": { "video": "https://youtu.be/…" } }` 후 `npm run cs329z:render`.

- 유튜브 링크는 youtube-nocookie 16:9 임베드, `.mp4` 같은 직접 링크는 `<video>`로 붙어요. 코스 홈 목차 태그도 "노트" → "영상"으로 바뀌어요.
- 주소가 없으면 "영상 준비 중" 자리가 보여요. 봇 폴더 `out/zNN.mp4`가 있는데 주소가 없으면 sync가 알려 줘요.
- `source_video`(스탠퍼드 원본 강의 영상)는 임베드하지 않고 링크로만 달아요.

## 슬라이드 강의 (`/slides/cs329z/`) — 지금은 자리만

- 지금: sync가 `public/slides/cs329z/index.html`과 노트가 있는 세션마다 `public/slides/cs329z/zNN/index.html` "준비 중" 페이지를 만들어요
  (`<!-- mystudy:cs329z-slides-placeholder -->` 표시). 세션 페이지의 "슬라이드 강의" 칩은 "준비 중"으로 비활성.
- 묶음이 들어오면: FDE의 `npm run fde:slides`(`scripts/sync-fde-slides.mjs`)처럼 묶음(`_shared/`, `zNN/index.html + assets/`)을
  `public/slides/cs329z/`로 복사하는 `cs329z:slides` 스크립트를 같은 방식으로 추가하면 돼요. 진짜 묶음의 `index.html`은 자리 표시가 없으니
  sync가 덮어쓰지 않고, `npm run cs329z:render`를 다시 돌리면 세션 페이지에 "슬라이드 강의" 링크가 자동으로 켜져요.
- `vercel.json`의 SPA 리라이트는 이미 `slides/`를 제외해요. 끝 슬래시(`/slides/cs329z/z01/`)로 들어가요.
