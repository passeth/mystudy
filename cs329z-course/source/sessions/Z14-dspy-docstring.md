---
id: Z14
lecture: L05
title: "DSPy: 독스트링 한 줄이 시험 100%가 되기까지"
minutes: 17
source_slides: "28–51 (29·35·45는 백업 표지. 클래스는 Z13에서 한 번 봤으므로 여기서는 짧게 되짚음)"
source_video: "https://youtu.be/q0Q-Hy8TTps?t=1215 (약 20:15부터 약 42:21, LangGraph 표지 직전)"
status: draft
our_video: https://youtu.be/ekJERSbxsNk
---

# Z14. DSPy: 독스트링 한 줄이 시험 100%가 되기까지

> Stanford CS329Z "Engineering AI Agents" (Fall 2026) 5강 "Frameworks & Orchestration"의 가운데를 우리말로 정리한 학습 노트예요. 비공식 학습 자료이고, 사실의 기준은 원본 슬라이드와 강의 영상이에요. 말하는 사람은 Michael Ryan이에요. Z13이 시그니처로 칸을 잠갔다면, 이 세션은 그 칸을 모듈로 잇고, 지표가 있을 때 지시문만 바꿔 작은 모델의 시험이 100%가 되는 장면을 봐요. 가중치는 그대로예요.

## 오늘의 목표
- ChainOfThought가 출력 앞에 reasoning을 두어, 나머지 칸을 말하기 전에 생각하게 한다는 것을 예로 말할 수 있다.
- 모듈의 `forward`와 파이썬 if가 "없으면 넣지 않는다"를 정하면 그것이 워크플로라는 것을 구분할 수 있다.
- 이름은 채점하지 않고, 날짜·시작·길이의 exact match만 본다는 지표를 적을 수 있다.
- Gemma 3 12B가 55%에서 지시문만 바뀌어 시험 20통을 100%로 맞히고, 그 최적화는 학습 30통만 봤다는 것을 말할 수 있다.

## 핵심 정리

### 1. 클래스는 이미 잠겨 있다. 오늘은 생각부터 (슬라이드 28–30)
Z13의 ExtractEvent를 한 번만 되짚어요. 입력은 email 하나. 출력은 event_name, date, start(desc "24-hour clock"), duration_minutes. 없으면 None. 독스트링 "Extract event details from an email."이 시스템 프롬프트 역할이에요.
메일 "We have a meeting scheduled for this Friday, October 9th at 10 AM PST." Predict 출력은 meeting, 2026-10-09, 10:00, duration None.
[20:15] 기본 Predict와 다른 추론이 필요할 때가 있어요. `extract_cot = dspy.ChainOfThought(ExtractEvent)`. 같은 메일인데 Prediction 맨 앞에 reasoning이 붙어요. 내용은 메일이 그 금요일 열 시 회의라고 말한다는 요약. OCR은 문장 끝을 잘라요.
순서가 중요해요 [20:35]. 모델이 먼저 reasoning을 내고, 그다음 나머지 필드를 내요. CoT가 하는 일은 추론용 출력 칸을 하나 더 두는 거예요.
- 비유: 답안지 첫 칸에 "왜"를 쓰게 한 뒤, 날짜 칸을 열어요.

### 2. 이모지는 말로만 치아. 독스트링은 필드가 아니다 (슬라이드 31)
`class PickEmoji(dspy.Signature)`. 독스트링 "Pick one emoji that best represents a calendar event." 입력 event_name, 출력 emoji, desc "exactly one emoji character". `pick_emoji = dspy.ChainOfThought(PickEmoji)`.
입력 "Dentist". reasoning은 치과 예약이니 치과 이모지. 강사는 [21:22] tooth emoji라고만 해요. OCR 글리프는 그림 문자 오인이라 단정하지 않아요.
질문 [21:30]. 왜 시스템 프롬프트를 `prompt` 필드로 두지 않나. 강사는 설계를 좌우한 사람은 아니고 옵티마이저 쪽이었다고 해요. 이어서 구조적 이유가 나와요. 모듈당 시스템 프롬프트는 하나고, 코드를 읽을 때 이 시그니처가 무슨 일인지 보여요. 데이터클래스는 필드를 읽어 입출력을 갈라요. 시스템 프롬프트를 그냥 필드로 두면 `system_prompt: float`처럼 타입을 잘못 넣을 수 있고, 어댑터가 모든 필드의 타입을 검사해야 해요. 독스트링이면 시스템 프롬프트는 구조적으로 하나예요. 질문한 사람은 실행 코드와 문서의 경계가 흐리다고 하고, 강사도 그 점이 헷갈린다는 데 동의해요.
- 비유: 설명서를 양식의 칸으로 넣으면, 누군가 그 칸에 숫자를 적을 수 있어요. 표지 문장으로 두면 칸이 아니에요.

### 3. forward라는 이름, 그리고 그의 if (슬라이드 32–34)
`class UpdateCalendarFromEmail(dspy.Module)`.
- `__init__`에서 extract와 pick_emoji를 둘 다 ChainOfThought로 초기화.
- `forward(self, email: str)`. 이 이름이어야 해요. PyTorch에서 왔어요 [24:15].
- 이름·날짜·시작 중 하나라도 None이면 `status="no event found in email"`, event는 None.
- 아니면 이모지를 고르고 `tinycal.add_event`. duration이 None이면 tinycal이 1시간으로 봐요. status는 "added to calendar".
이 if는 강사의 결정이지 라이브러리 규칙이 아니에요 [24:32]. 구멍도 있을 수 있다고 해요.
두 통 [25:46].
- 금요일 10월 9일 10시 → added. event id `c5d03fe2`, title meeting, 2026-10-09, 10:00. 이모지 글리프는 OCR이 깨뜨려요.
- "Thanks for sending the slides, they look great!" → event None, no event found.
주간 보기 Oct 4–10, 2026. 금 10:00–11:00 Meeting. 나머지 요일은 no events. 달리기 전 금요일은 비어 있었어요.
- 비유: 두 상자를 한 기계에 넣고, 출구 앞에서 사람이 정한 갈림길을 세워요.

### 4. 데이터 50통. 말로 읽은 메일과 0번 행은 다른 통 (슬라이드 35–38)
[26:30] 옵티마이저는 강사가 가장 잘 아는 부분. 약 2년 전 연구. 방금까지는 GPT-5.4 Nano. 작고 열린 가중치 모델도 이 과제를 하나.
데이터는 세 기둥의 데이터 칸이에요. 그럴듯한 합성 메일 50통, `data/emails.json`.
말로 보여 준 예 [27:18]: "Dear Professor, thesis committee meeting, 한 시간." 골드 이름은 thesis committee meeting이라고 말해요. 슬라이드에 인쇄된 0번 행은 다른 메일이에요. "Appointment reminder: haircut with Jesse on Wednesday, October 28, 2026 at 2:45pm. It will run for one hour. The Cut Shop." 골드 event_name haircut, date 2026-10-28, start 14:45, duration_minutes 60. 두 통을 하나로 합치지 않아요.
이름은 채점하지 않아요 [27:37]. 날짜, 시작, 길이만 맞으면 돼요.
`dspy.Example(**row).with_inputs("email")`. 입력은 email, 나머지는 라벨. `random.Random(0).shuffle`. train 30, test 20.

### 5. 점수는 0 또는 1 (슬라이드 39–40)
`event_metric`. 필수 인자는 gold, pred. trace 등은 선택. 노트북이 캐시돼 있어 시그니처를 지금 바꾸지 않겠다고 해요.
checks 세 개.
- `str(pred.date) == gold.date`
- `str(pred.start)[:5] == gold.start`
- `pred.duration_minutes == gold.duration_minutes`
`score = float(all(checks.values()))`라 0 또는 1. 틀린 필드는 `Wrong > ...`, 전부 맞으면 `All fields correct.` 피드백은 선택이고, GEPA가 반성 모델에 보여 줘요. 비교 자체는 파이썬이에요.
`dspy.Evaluate(devset=testset, metric=event_metric, num_threads=8)`. 여기서는 평가기를 만들기만 해요. 호출해야 점수가 나와요.
큰 모델. `extract_big = dspy.Predict(ExtractEvent)`, 기본 LM은 gpt-5.4-nano. 시험 20.00 / 20 = 100.0%. 로그 `2026/10/03 22:30:20`. 셀은 약 0.7초로 찍혀 있어요.

### 6. 지시문만 바뀌고 가중치는 그대로 (슬라이드 41–44)
작은 모델. `dspy.LM("openrouter/google/gemma-3-12b-it", max_tokens=1024, temperature=0)`. `extract_small.set_lm(small_lm)`. 강사는 "SetLM or something"이라고도 말하지만, 이 슬라이드의 메서드는 `set_lm`이에요.
최적화 전 11.00 / 20 = 55.0%. 로그 `2026/10/03 22:45:14`. 셀 0.1초는 캐시된 평가로 보여요. 그때의 지시는 독스트링 한 줄, extract event details from the email.
GEPA. `dspy.GEPA(metric=event_metric, max_metric_calls=100, reflection_lm=dspy_llm, num_threads=8)`. `gepa.compile(extract_small, trainset=trainset)`. 큰 모델이 작은 모델의 실수를 반성하고, 튜닝되는 것은 작은 모델. 알고리즘은 약 2주 뒤. 롤아웃하고, 반성하고, 프롬프트를 고쳐요.
시간을 하나로 못 박지 않아요. 주석은 약 3분. 말은 0.6초가 아니고 5분쯤, 캐시해서 강의가 빨라요. 셀은 1.5초(평가 후 셀은 0.2초로도 읽힘). 캐시 때문이에요.
이후 시험 20.00 / 20 = 100.0%. 인쇄 "small model before: 55.0% after: 100.0%". 바뀐 것은 지시문뿐이에요. 로그 `2026/10/03 22:30:22`는 before 로그 22:45:14보다 일러요. 스크린샷 시계가 실행 순서가 아니에요.
보이는 지시문의 앞부분.
- 메일 한 통에서 일정 하나.
- 이름 예: Phone Interview, Q3 budget review, haircut with Jesse.
- 날짜 예, 시작 예. 시간대가 없으면 UTC +00:00.
- event_name은 짧은 제목, 보낸 사람보다 활동. date는 YYYY-MM-DD. start는 HH:MM:SS 또는 HH:MM:SS+00:00. duration은 지정됐을 때만 정수, 아니면 null.
"Extraction rules and pitfalls (must follow):"에서 슬라이드가 잘려요. 뒷문장을 만들지 않아요.
학습 셋에서 최적화했고, 100%는 시험 셋이에요 [32:25].
토큰. 이 실행의 정확한 수는 강사도 몰라요. 말은 "수백 번, 대략 백만 토큰 규모, 예산에 달림." 슬라이드의 확정 예산은 `max_metric_calls=100`뿐이에요.
과적합 질문. 이번 프롬프트에는 예제가 안 들어갔어요. 어떤 옵티마이저는 인컨텍스트 예제를 넣어요. train/dev/test 습관은 가중치 학습과 같아요. 이것은 학습 셋만 봤어요.
캐시. 같은 입력, 같은 하이퍼파라미터면 디스크의 같은 출력. 캐시를 안 남기면 결정적이지 않고 다른 프롬프트가 나와요.
- 비유: 시험지를 바꾸지 않고 채점 기준의 설명서만 다시 썼더니, 같은 학생이 만점이 된 거예요. 답안지의 잉크(가중치)는 그대로예요.

### 7. 평가가 원하는 것을 재지 않으면 가짜 승리 (슬라이드 44 질문)
[34:21] 프롬프트가 탈옥처럼 아무 단어가 된 적. 약 2년 전, 다른 사람이 수학에 쓴 옵티마이저가 "You are a captain on a Starfleet" 같은 상황을 넣었고 수학 점수는 올랐어요. 임의의 단어는 아니었어요. 지금은 덜하지만 이상한 프롬프트는 여전히 가능해요.
[35:12] 프롬프트가 존재하는지보다 시험이 중요해요. 지표와 데이터가 원하는 것을 재야 해요. 평가가 좋으면 이상한 프롬프트도 좋은 프롬프트일 수 있어요. 평가가 뚫리면 원하지 않는 프롬프트가 이겨요.
- 예: 선장 놀이를 시켰더니 수학이 올랐다면, 그 평가는 수학을 잰 거예요. 선장 놀이를 원했던 게 아니면, 점수는 승리가 아니에요.

### 8. 한 줄 ReAct, 그리고 메일을 변수로 읽는 RLM (슬라이드 45–51)
지금까지는 워크플로예요. 호출 순서가 파이썬에 있어요. 모델이 도구를 고르게 하려면 `dspy.ReAct("request → summary", tools=tinycal.TOOLS)`. 1강에서 Diyi가 소개했고, 다음 월요일에 다시 깊게 가르쳐요. 시그니처는 손 흔드는 수준이라 더 잘 쓸 수 있다고 해요. 도구는 호출 가능한 함수고 각자 시그니처가 있어요.
요청: 2026-10-07 오후, 강의 뒤에 John과 30분 커피. 그 주 강의마다 책 이모지. 강사는 book emoji라고만 해요. 글리프는 단정하지 않아요.
달력 Oct 4–10, 2026.
- CS329Z Lecture, Oct 5, 13:30–14:50
- CS329Z Lecture, Oct 7, 13:30–14:50
- Coffee with John, Oct 7, 15:00–15:30
- 금 10:00 meeting은 앞 모듈이 넣은 것이 남아 있어요.
ReAct 궤적(슬라이드 49, 1강 그림). Apple Remote. Thought, Search, Observation. Finish의 마지막 괄호는 슬라이드에서 닫히지 않아요. `Finish[keyboard function keys`. 크레딧은 ReAct 논문 https://arxiv.org/pdf/2210.03629 .
RLM. 메일을 `=====`로 이어 inbox 변수. `dspy.RLM("inbox, question > event_names: list[str], dates: list[str]", max_iters=8)`. 질문: Gates 건물의 일정. 출력 "The thesis defense for Wei Zhang", "Monday, December 7, 2026". 50통이라 작은 모델의 맥락을 넘기지는 않아요. 백만 통을 상상해 달라고 해요. 모델은 메일을 전부 읽지 않아요. inbox 변수를 받고 코드 환경에서 부릅니다. Gates를 grep했을 수 있어요. REPL에 프롬프트를 변수로 두고 그 위에서 도구를 호출해요. RLM은 2강.
슬라이드 50의 그림은 긴 책을 Chapter로 자르는 RLM이에요. 하위 응답에 silver flask, Herod의 반지. 크레딧 URL은 49장과 같은 ReAct 논문 번호예요. 그 크레딧이 맞다고 단정하지 않아요. 강사는 RLM을 2강, ReAct를 1강이라고 해요.
요약. 시그니처는 계약, 모듈은 조립. 예로 Predict, ChainOfThought, BestOfN. BestOfN은 오늘 안 보여 줬어요. 이름만. 가중치 옵티마이저도 이름만. 접근할 수 있으면 있다고 말해요. 에이전트 모듈은 ReAct와 RLM. 이번 teacher는 GPT-5.4 Nano.
- 비유: 워크플로는 레시피가 순서를 적고, ReAct는 셰프가 도구를 고르고, RLM은 두꺼운 책을 펼치지 않고 목차에서 필요한 장만 찢어 읽어요.

## 원본 슬라이드 지도
| 슬라이드 | 한 줄 요약 | 이 세션에서 |
|---|---|---|
| 28 | ExtractEvent. 금요일 10시, duration None | 되짚기 |
| 29 | Modules 백업 표지 | 장면 전환 |
| 30 | ChainOfThought. reasoning이 먼저 | 핵심 1 |
| 31 | PickEmoji. tooth emoji. 독스트링이 필드가 아닌 이유 | 핵심 2 |
| 32 | Module. forward. if는 강사의 규칙 | 핵심 3 |
| 33–34 | 두 통. 금요일은 생기고, 슬라이드 칭찬은 빈손 | 핵심 3 |
| 35–36 | 옵티마이저. 작은 모델도 되나 | 핵심 4 |
| 37 | 50통. 인쇄 0번은 haircut. 말은 다른 메일 | 핵심 4 |
| 38 | train 30 / test 20. Random(0) | 핵심 4 |
| 39 | exact match. 이름은 채점 밖. 점수 0 또는 1 | 핵심 5 |
| 40 | gpt-5.4-nano. 20/20 = 100% | 핵심 5 |
| 41 | Gemma 3 12B. 11/20 = 55%. set_lm | 핵심 6 |
| 42 | GEPA. 예산 100. 시간은 하나로 안 고정 | 핵심 6 |
| 43 | 이후 100%. 지시문만. 로그 시각은 순서 아님 | 핵심 6 |
| 44 | 잘린 지시문. 학습만 봄. 스타트렉. 캐시 | 핵심 6–7 |
| 45 | Agents 백업 표지 | 장면 전환 |
| 46–47 | ReAct 한 줄. 책 이모지와 커피 15:00 | 핵심 8 |
| 48 | RLM. Gates, Wei Zhang, 12월 7일 | 핵심 8 |
| 49 | Apple Remote. Finish 괄호가 안 닫힘 | 핵심 8 |
| 50 | RLM 그림. 크레딧 URL은 ReAct 논문 번호 | 핵심 8 |
| 51 | 요약. BestOfN과 가중치 옵티마이저는 이름만 | 핵심 8 |

## 교수 강의에서 건질 말
- [20:35] reasoning이 먼저고, 그다음 나머지 필드다. 생각하게 하려고 칸을 하나 더 둔다.
- [22:20] 독스트링으로 두면 시스템 프롬프트는 구조적으로 하나다. 필드로 두면 타입을 잘못 넣을 수 있다.
- [24:15] 메서드 이름은 forward다. PyTorch에서 왔다.
- [24:32] 없으면 달력에 넣지 않겠다는 것은 자신의 결정이다. 라이브러리 규칙이 아니다.
- [27:37] 이름은 채점하지 않는다. 날짜, 시작, 길이만 맞으면 된다.
- [31:05] 최적화 전 지시는 독스트링 한 줄이었다.
- [31:38] 로컬에서 따라 하면 0.6초가 아니다. 캐시해서 강의가 빠르다. 5분쯤 걸릴 수 있다.
- [31:57] 바뀐 것은 지시문뿐이다.
- [32:25] 학습 셋에서 최적화했고, 100%는 시험 셋이다.
- [33:26] 학습 셋만 봤다. 가중치를 학습할 때와 같은 습관이 필요하다.
- [33:57] 캐시를 안 남기면 다른 프롬프트가 나온다.
- [35:12] 지표와 데이터가 원하는 것을 재야 한다. 평가가 뚫리면 원하지 않는 프롬프트가 이긴다.
- [36:00] 지금까지는 워크플로다. 호출 순서가 파이썬에 있다.
- [39:20] 이 예에서 모델은 메일을 전부 읽지 않는다. inbox 변수를 코드에서 부른다.

## 용어 사전
| 용어 | 풀이 |
|---|---|
| ChainOfThought | 출력 앞에 reasoning을 붙여, 나머지 칸 전에 말하게 하는 모듈 |
| 독스트링 | 클래스 설명. DSPy에서는 시스템 프롬프트. 입출력 필드가 아님 |
| Module / forward | 시그니처와 파이썬 로직을 조립. 진입 메서드 이름은 forward |
| exact match | 이 지표에서는 날짜, 시작 앞 다섯 글자, 길이가 골드와 모두 같음. 0 또는 1 |
| GEPA | 오늘 쓴 프롬프트 옵티마이저. 예산 max_metric_calls=100. 알고리즘은 이후 강의 |
| set_lm | 모듈의 언어 모델을 갈아끼우는 메서드. 강사는 이름을 흐리게 말함 |
| teacher | 반성에 쓰는 모델. 이번 실행은 gpt-5.4-nano |
| dspy.ReAct | 도구를 모델이 고르게 하는 한 줄 에이전트 모듈 |
| RLM | 긴 입력을 변수로 두고 코드 환경에서 자르는 모듈. 모델이 전체를 읽지 않을 수 있음 |
| BestOfN | 요약에 이름이 있을 뿐. 오늘은 동작을 안 보여 줌 |

## 확인 문제

**1. (객관식)** ChainOfThought가 Predict와 다른 점은?
(a) 가중치를 학습한다 (b) reasoning 칸을 앞에 두어 나머지 출력 전에 생각하게 한다 (c) 도구를 모델이 고른다 (d) 시험 셋을 본다

<details><summary>정답과 해설</summary>

(b). 같은 금요일 메일의 날짜·시작·길이는 Predict와 같아요. 앞에 이유가 붙어요.
</details>

**2. (객관식)** 시스템 프롬프트를 독스트링에 두는 구조적 이유로 강의 뒤에 나온 말은?
(a) 필드보다 짧아서 (b) 필드로 두면 타입을 잘못 넣을 수 있고, 독스트링이면 시스템 프롬프트가 하나다 (c) 옵티마이저가 필드는 못 고친다 (d) PyTorch 규칙

<details><summary>정답과 해설</summary>

(b). 강사는 그 설계를 자신이 좌우하지 않았다고 해요. 문서가 실행의 일부가 되는 점은 헷갈린다고 동의해요.
</details>

**3. (객관식)** "이름·날짜·시작이 없으면 넣지 않는다"는 누구의 규칙인가?
(a) DSPy 라이브러리의 고정 규칙 (b) 이 모듈을 짠 강사의 파이썬 if (c) tinycal이 모든 None을 거절 (d) 시험 셋의 채점

<details><summary>정답과 해설</summary>

(b). 강사는 자신의 결정이고 구멍도 있을 수 있다고 해요. duration만 None이면 1시간 기본으로 넣어요.
</details>

**4. (객관식)** 채점하는 필드는?
(a) event_name만 (b) date, start의 앞 다섯 글자, duration_minutes. 이름은 자유 텍스트 (c) 메일 본문 전체 (d) 이모지

<details><summary>정답과 해설</summary>

(b). 점수는 셋이 모두 맞으면 1, 아니면 0이에요. 말로 읽은 메일과 인쇄된 haircut 행은 다른 예예요.
</details>

**5. (객관식)** Gemma가 55%에서 100%가 됐을 때 바뀐 것은?
(a) 가중치 (b) 시험 셋의 정답 (c) 지시문. 최적화는 학습 30통만 봤다 (d) temperature를 1로

<details><summary>정답과 해설</summary>

(c). temperature는 0, max_tokens는 1024로 작은 모델을 잡았어요. 100%는 시험 20통이에요.
</details>

**6. (객관식)** GEPA 실행 시간을 강의가 하나로 고정하나?
(a) 0.6초 (b) 셀의 1.5초가 공식 (c) 아니요. 주석 약 3분, 말 약 5분, 셀은 캐시라 짧다 (d) 백만 토큰이 시간이다

<details><summary>정답과 해설</summary>

(c). 확정된 예산은 max_metric_calls=100이에요. 이 실행의 정확한 토큰 수는 강사도 몰라요.
</details>

**7. (서술)** "You are a captain on a Starfleet" 일화가 평가에 대해 말하는 것.

<details><summary>정답과 해설</summary>

약 2년 전 수학 과제에서 이상한 상황 프롬프트가 점수를 올렸어요. 평가가 원하는 것을 재면 이상한 프롬프트도 좋을 수 있어요. 평가가 뚫리면 원하지 않는 프롬프트가 이겨요.
</details>

**8. (서술)** RLM이 50통을 다루는 방식이 Predict와 다른 점.

<details><summary>정답과 해설</summary>

inbox라는 변수로 메일을 넘기고, 모델이 코드 환경에서 그 변수를 부릅니다. 전부를 읽지 않아요. Gates를 grep했을 수 있어요. 답으로 말한 것은 Wei Zhang의 논문 심사, 2026년 12월 7일 월요일이에요. 50통은 맥락을 넘기지 않고, 백만 통은 상상의 크기예요.
</details>

**9. (서술, 상황형)** 작은 모델이 시험 100%라고 해서 바로 배포하려 합니다. 두 가지를 확인하라고 하세요.

<details><summary>정답과 해설</summary>

예시 답: "최적화는 학습 30통만 봤는지, 그리고 지표가 이름까지 맞춰야 하는 일인지 보세요. 이 점수는 날짜·시작·길이만 본 시험 20통이에요. 캐시를 끄면 지시문이 달라질 수 있고, 평가가 원하는 것과 어긋나면 만점은 가짜 승리가 돼요."
</details>

## 읽기 자료 안내
- Khattab 외, "DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines." ICLR 2024. https://arxiv.org/abs/2310.03714
  - 왜 읽나: 선언한 호출을 파이프라인으로 컴파일하고, 데이터와 지표로 개선한다는 논문의 뼈대예요.
  - 어디부터: 시그니처, 모듈, teleprompter(옵티마이저) 절. 이 세션의 GEPA, Gemma 3 12B, 55%에서 100%, 예산 100은 2026년 강의 노트북이지 2024년 논문의 표가 아니에요.
- ReAct 궤적의 원 논문: Yao 외, https://arxiv.org/abs/2210.03629 . 슬라이드 50의 RLM 그림이 이 URL을 달고 있어도, 그 번호는 ReAct 논문이에요. 출처가 맞다고 읽지 마세요.
- BestOfN과 가중치 옵티마이저는 문서에 이름이 있을 뿐, 이 노트는 동작을 설명하지 않아요.

## FDE·실무 관점
- 좁은 추출 과제에서 작은 모델과 지시문 최적화가 큰 모델을 따라잡는 장면은, 고객 과제에서도 "가중치를 꼭 열어야 하나"를 먼저 묻게 해요. 조건은 지표가 원하는 필드를 재는 것입니다. 이름은 자유인데 고객은 이름을 원하면, 이 100%는 그 고객의 승리가 아니에요.
- 캐시된 데모의 1초대를 지연 약속으로 옮기지 마세요. 강의는 캐시 때문에 짧아 보인다고 말해요. 같은 입력·같은 설정이 아니면 지시문 자체가 달라질 수 있어요.
- 독스트링에 과제 필수만 넣고 자잘한 규칙은 옵티마이저에 맡기라는 권고는, 손으로 프롬프트를 끝없이 늘리기 전에 평가 셋이 있는지를 확인하라는 말과 같아요. 평가가 없으면 선장 프롬프트도 승리로 남아요.
- ReAct 한 줄로 넘어가는 순간 호출 순서는 모델 쪽으로 가요. 워크플로의 if로 막던 "없으면 넣지 않는다"가 도구 선택 실수로 바뀔 수 있어요. 그 평가는 다음이 아니라 같은 지표로 다시 걸어야 해요.

## 다음 세션 예고
Z15 "LangGraph, 하네스, Temporal과 관측"에서는 같은 분기를 상태와 간선으로 다시 그리고, 같은 모델도 하네스에 따라 성적이 갈리는 장면을 봐요. 오래 도는 일은 기록과 재시도가 필요해요.

## 출처
- 강의 슬라이드: Stanford CS329Z Lecture 5 "Frameworks & Orchestration" (Michael Ryan), https://web.stanford.edu/class/cs329z/slides/lecture05.pdf — 이 세션은 PDF 순서 28–51.
- 강의 영상: https://youtu.be/q0Q-Hy8TTps (약 20:15–약 42:21)
- 코드: https://github.com/cs329z/lecture5-frameworks
- 논문: Khattab 외, ICLR 2024, https://arxiv.org/abs/2310.03714 . ReAct: https://arxiv.org/abs/2210.03629
- 확인 필요로 남긴 것: 이모지 글리프는 강사가 tooth emoji, book emoji라고만 해서 문자로 단정하지 않았어요. 말로 읽은 메일과 인쇄된 0번 행(haircut)은 다른 통으로 뒀어요. GEPA 시간은 주석·말·셀이 달라 하나로 고정하지 않았어요. 로그 시각은 스크린샷 순서예요. 지시문은 "Extraction rules and pitfalls"에서 잘려 뒤를 복원하지 않았어요. 이 실행의 정확한 토큰 수는 몰라요. 슬라이드 50의 크레딧 URL이 RLM 그림의 출처인지는 확인하지 않았어요. BestOfN과 가중치 옵티마이저는 이름만 적었어요. 저장소 노트북을 슬라이드와 한 줄씩 대조하지는 않았어요.
