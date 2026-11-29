---
id: X02
kind: 추가 자료 (우리 설명 영상)
title: "MCP가 이제 '일하는 법'까지 들고 옵니다 — Skills over MCP, Tasks, Elicitation"
source: Anthropic 글 (2026-11-24)
url: https://youtu.be/66fj0wLOpSw
our_video: https://youtu.be/66fj0wLOpSw
official_page: https://claude.com/ko/resources/articles/skills-over-mcp-tasks-and-more
published: 2026-11-30
length: "3:12"
language: 한국어
related_sessions: [S14, S15, S22, S28, S32]
added: 2026-11-30
---

# 추가 자료 X02 · MCP가 이제 '일하는 법'까지 들고 옵니다

> 비공식 학습 노트예요. Anthropic 글 "MCP servers can now ship skills, run tasks, and more with Claude"(2026-11-24)를 바탕으로 정리했어요.

**우리 설명 영상:** https://youtu.be/66fj0wLOpSw · 3분 12초
**원문:** https://claude.com/ko/resources/articles/skills-over-mcp-tasks-and-more

## 챕터
| 시간 | 내용 |
|---|---|
| 0:00 | 도입: 앱마다 붙은 챗봇 말고, 내 에이전트로 |
| 0:29 | 그동안 빠져 있던 것: 도구는 있는데 요령이 없다 |
| 0:58 | 스킬이 서버에 들어가면 좋은 점 |
| 1:29 | 같이 나온 기능: 맡기고, 확인받고, 파일 보내기 |
| 2:00 | 큰 그림과 조심할 점 |
| 2:39 | 그래서 우리 팀은 뭘 해 볼까? |

## 핵심 정리
1. **Skills over MCP (공개 베타).** MCP 서버가 도구 옆에 스킬을 함께 보내요. 서버 하나에 세 층이 들어가요: **Resources**(Claude가 가져다 쓸 맥락), **Tools**(Claude가 할 수 있는 행동), **Skills**(그 분야의 일하는 요령, 사용자·조직 맞춤).
2. **왜 좋은가.** Claude는 스킬을 필요할 때만 불러와 컨텍스트를 아껴요. 스킬은 서버와 함께 업데이트돼서 사용자가 따로 설치할 게 없어요. 예: Shopify(스토어 디자인·수정), HubSpot(고객 온보딩), Atlassian(조직 맥락 분석).
3. **Tasks (정식 출시).** 예전엔 도구 호출이 끝나야 다음으로 넘어갔어요. 이제 서버가 긴 작업이나 에이전트 루프를 돌리는 동안 Claude는 계속 일하다가, 결과가 준비되면 받아요.
4. **Elicitation (정식 출시).** 돈을 쓰거나 데이터를 지우는 일 앞에서 서버가 멈추고 양식이나 링크로 사용자 확인을 받은 뒤 이어가요. 예: Supabase(유료 프로젝트 생성·위험한 SQL 전 비용 확인), Railway(서비스 삭제 전 확인), GitHub(저장소 삭제 전 이름 입력).
5. **File Uploads (곧 출시).** PDF·스프레드시트·이미지를 컨텍스트 창을 거치지 않고 서버로 보내요.
6. **기반.** 이 기능들은 열린 MCP 스펙과 확장의 일부라 Claude 말고도 호환 클라이언트에서 동작해요. 도구 검색은 여러 서버 구성에서 도구 정의가 차지하는 컨텍스트를 85% 넘게 줄이고, MCP SDK 다운로드는 월 7억 회 이상, Claude용 MCP 커넥터는 1만 개 이상이에요.
7. **조심할 점.** 원격 서버가 보낸 지시를 에이전트가 따르게 되므로, 위험한 작업엔 확인 받기를 켜고, 관리자가 승인한 서버만 쓰고(Enterprise Managed Auth), 팀에 퍼뜨리기 전에 직접 써 보세요.

## 우리 코스와 연결
| 세션 | 연결 지점 |
|---|---|
| S14 내장 도구와 Skills | 스킬이 이제 서버에서도 온다 |
| S15 MCP와 컨텍스트 관리 | 도구 검색·필요할 때만 불러오기로 컨텍스트 절약 |
| S22 skills·MCP·hooks | 로컬 스킬 vs 서버가 보내는 스킬 |
| S28 MCP 구조 | Tools·Resources에 Skills가 더해진 서버 구조 |
| S32 Skill이란 | 스킬의 "필요할 때만 펼치기" 원리 |

## 확인 문제
1. MCP 서버의 세 층(Resources, Tools, Skills)은 각각 무엇인가요?
2. 스킬이 서버와 함께 업데이트되면 사용자에게 무엇이 좋아지나요?
3. Tasks가 생기기 전과 후, Claude가 오래 걸리는 도구 호출을 다루는 방식은 어떻게 다른가요?
4. Elicitation은 어떤 순간에 쓰나요? 예를 하나 들어 보세요.

<details><summary>정답과 해설</summary>

1. Resources는 Claude가 가져다 쓸 맥락, Tools는 Claude가 할 수 있는 행동, Skills는 그 분야의 일하는 요령(사용자·조직 맞춤)이에요.
2. 따로 찾아 설치할 필요가 없고, 옛 버전을 쓸 걱정이 줄어요. 개발사가 서버에서 고치면 연결된 모든 클라이언트가 새 스킬을 받아요.
3. 전에는 도구 호출이 끝나야 다음으로 넘어갔어요. 이제는 서버에 넘겨 두고 Claude는 다른 일을 계속하다가 결과가 준비되면 받아요.
4. 돈을 쓰거나 데이터를 지우는 것처럼 사용자 승인이 필요한 작업 전에요. 예: GitHub 서버는 저장소를 지우기 전에 사용자가 저장소 이름을 직접 입력하게 해요.
</details>

## 출처
- Anthropic, "MCP servers can now ship skills, run tasks, and more with Claude" (2026-11-24). https://claude.com/ko/resources/articles/skills-over-mcp-tasks-and-more
- 참고 영상(관점·주의점): Rob Shocks, "Stop Building App Agents Claude Says Do This" (Switch Dimension, 2026-11-27). https://youtu.be/eQparZNB1g4
