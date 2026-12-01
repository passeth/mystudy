<!-- 봇 원본 README에서 커리큘럼 표·원본 링크만 옮긴 공개용 스냅샷 (scripts/sync-cs329z.mjs 가 만들어요. 직접 고치지 마세요) -->
# Stanford CS329Z "Engineering AI Agents" 한국어 스터디 — 커리큘럼

- 원본: https://cs329z.stanford.edu/ (Fall 2026, Diyi Yang · Michael Ryan · John Yang)
- 비공식 한국어 학습 자료예요. 스탠퍼드 대학교나 강사진이 만들거나 검토한 자료가 아니고, 사실의 기준은 원본 슬라이드와 강의 영상이에요.

| 주 | 강의 | 세션 | 제목(가제) |
|---|---|---|---|
| 1 | L01 What Are Agentic Systems | Z01 | AI 에이전트는 2023년에 태어나지 않았다 — 역사와 지금 |
| | | Z02 | 에이전트 해부도: 생각하고, 기억하고, 도구를 쓴다 |
| | | Z03 | 워크플로 vs 에이전트, 컴파운드 AI, 남은 과제 |
| 2 | L02 LLMs for Builders | Z04 | 언어 모델은 다음 토큰의 확률표다 (디코딩) |
| | | Z05 | 어텐션은 다시 보기, 선형은 요약 카드 (어텐션·학습 파이프라인) |
| | | Z06 | 추론은 두 속도, 문맥은 설계 (테스트 타임 스케일링·구조화 출력·컨텍스트 엔지니어링) |
| 2 | L03 RAG | Z07 | 유창함 옆에 증거를 붙이다 |
| | | Z08 | 무엇을 저장하고 어떻게 찾나 (청킹·HNSW) |
| | | Z09 | 점수, 그리고 검색을 행동으로 (BM25·DPR·ColBERT·Agentic RAG) |
| 3 | L04 Tool Use & Function Calling | Z10 | 문서를 더 넣어도 가운데를 못 읽는다 — 왜 도구인가 |
| | | Z11 | 도구 호출을 배우는 법과 수천 개 API (Toolformer·Gorilla·ToolLLM) |
| | | Z12 | REST에서 함수 호출, MCP까지 — 그리고 평가 |
| 3 | L05 Frameworks & Orchestration | Z13 | 데이터·시스템·평가, 세 기둥이 모일 때 |
| | | Z14 | DSPy: 독스트링 한 줄이 시험 100%가 되기까지 |
| | | Z15 | LangGraph, 하네스, Temporal과 관측 |
| 4 | L06 Agent Design Patterns | Z16 | 워크플로 패턴 다섯 가지 |
| | | Z17 | 생각하고 행동하기: ReAct·Reflexion·CodeAct·ReWOO |
| | | Z18 | 창을 비우고도 일을 잊지 않기 — 컨텍스트 관리와 Pi |
| 4 | L07 Agent Memory | Z19 | 기억 네 칸: 작업·일화·의미·절차 |
| | | Z20 | 기억을 짓는 네 가지 패턴 (스킬 라이브러리·MemGPT·반성·유지) |
| | | Z21 | 기억을 재는 법과 열린 문제 |
| 5 | L08 Multi-Agent Systems | Z22 | 하나를 둘로 나누기 전에 |
| | | Z23 | 메시지와 공유 장부: 오케스트레이션 패턴 |
| | | Z24 | 왜 둘이 혼자보다 못할 때가 있나 |
| 5 | L09 Optimization | Z25 | 어느 프롬프트가 나은지는 돌려 봐야 안다 |
| | | Z26 | 반성해서 고치고(GEPA), 가중치로 밀기(GRPO) |
| | | Z27 | 자기 궤적을 코치받고, 평가를 맡기기 |
| 6 | L10 Guest: Terminal-Bench | Z28 | 코드를 읽던 시대가 끝난다 |
| | | Z29 | 과제 하나가 폴더다 |
| | | Z30 | 영수증이 있는 점수 |
| 6 | L11 What Data Do Agents Need | Z31 | 텍스트는 교과서지 실험대가 아니다 |
| | | Z32 | 에이전트 데이터를 만드는 다섯 가지 |
| | | Z33 | 데이터가 몰래 가르치는 것 |
| 7 | L12 Data Selection & Quality | Z34 | 만드는 일은 싸고, 남기는 일이 어렵다 |
| | | Z35 | 가끔 풀려야 배운다 |
| | | Z36 | 통과는 시연이 아니고, 많음과 좋음은 축이 다르다 |
| 7 | L13 Evaluation & Benchmark Design | Z37 | 재지 않으면 나아졌는지 모른다 |
| | | Z38 | 과제 하나와 돌리는 법 하나 |
| | | Z39 | 좋은 벤치, 믿을 만한 점수 |
| 8 | L14 Fireside Chat: Andrew Ng | Z40 | 80%는 빠르고, 그다음 1%가 일이다 |
| | | Z41 | 정답이 있는 일과 판단이 필요한 일 |
| | | Z42 | 누가 코드를 보고, 누가 판단하나 |
| 8 | L15 LLM-as-Judge | Z43 | 무엇을 믿을 수 있나 — 채점기 세 종류 |
| | | Z44 | 채점기가 사람을 닮아 가는 과정 |
| | | Z45 | 궤적을 채점하고 숫자를 고른다 |
| 9 | L16 Guest: SWE-bench | Z46 | 문제와 정답이 이미 저장소에 붙어 있었다 |
| | | Z47 | 하루짜리 아이디어, 한 계절의 진흙 |
| | | Z48 | 하네스는 가벼워지고, 점수의 권위는 사람 눈에 |
| 9 | L17 Agent Safety & Guardrails | Z49 | 출력이 실행되는 순간 — 위협 모델 |
| | | Z50 | 채점기의 구멍, 그리고 남의 문장(프롬프트 인젝션) |
| | | Z51 | 담합·오용, 그리고 설계로 막기 |

아직 공개되지 않은 강의(Coding Agents, Personal Agents, Final Demos)는 공개되면 L18~ 로 추가.
