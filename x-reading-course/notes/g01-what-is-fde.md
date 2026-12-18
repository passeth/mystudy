---
id: G1
group: G
title: "FDE는 왜 혼자 만드는 사람의 일이 됐나"
summary: "고객 회사 안에 들어가 문제를 찾고 고쳐 주는 FDE를 다뤄요. 만드는 값이 싸지자 돈이 '무엇이 고장 났는지 찾는 일'로 옮겨 갔다는 이야기예요."
author: "Ayman"
handle: "@aymanbaig"
url: https://x.com/aymanbaig/status/2132875186861162940
posted: 2026-12-15T16:27:26Z
checked: "2026년 12월 18일"
primary: ["원문 아티클|https://x.com/i/article/2132150141197185024", "Anthropic 플레이북|https://claude.com/blog/how-anthropics-engineers-turn-ideas-into-ai-agents", "Fortune 기사|https://fortune.com/2026/09/03/forward-deployed-engineers-fast-growing-six-figure-silicon-valley-job-integrate-ai-with-customers-tech-careers-palantir/", "OpenWorks 안내|https://openai.com/openworks/"]
---

작은 회사에 AI를 들여 주는 일을 해 온 Ayman이 X에 올린 긴 글 **'FDE for SMB 101'**을 노트 다섯 개로 나눴어요. 이 노트는 그 첫째로, FDE가 무엇이고 왜 이제 혼자 만드는 사람에게 기회가 됐는지 다뤄요. 다음 노트는 [G2: 고객이 갇힌 함정](/t/x-reading/g02-smb-trap)이에요.

{주장: 글쓴이에 따르면 글쓴이 팀은 작은 회사 100곳 넘게 일을 해 주고 500곳 넘게 살펴봤어요.}

## 읽은 범위

- X 글과 거기 걸린 아티클 본문을 **전체** 읽었어요. 노트 다섯 개가 아티클을 앞에서부터 차례로 나눠 다뤄요.
- 이 노트는 아티클의 앞부분, FDE의 뜻과 '방에서 혼자 만드는 사람' 부분이에요.
- 아티클에 붙은 그림은 싣지 않았어요. 글쓴이가 자기 일을 알리는 문구도 옮기지 않았어요.
- 숫자는 Fortune 기사, Anthropic 글, OpenAI 안내 페이지, 지역 방송 기사로 확인했어요. Palantir 블로그는 웹 아카이브 사본으로 읽었어요.

## 왜 배울 만한가

- FDE 이야기는 대부분 큰 회사 이야기예요. 이 글은 **직원 몇 명인 회사**에서 같은 일을 어떻게 하는지 보여 줘요.
- "AI가 다 만들어 주는데 사람은 왜 필요하지?"라는 물음에 답 하나를 줘요.
- Claude FDE 코스에서 배운 유스케이스 고르기, 파일럿, 정착을 작은 회사 크기로 다시 볼 수 있어요.

## 핵심 정리

### FDE는 고객 회사 안에서 만드는 사람이에요

**FDE**(Forward Deployed Engineer)는 고객 회사 안에 들어가 그 자리에서 만들어 내놓는 엔지니어예요. 우리말로는 '현장에 나가 있는 엔지니어'쯤 돼요.

글쓴이는 이 역할을 처음 만든 회사로 Palantir를 들고, Palantir의 설명을 이렇게 옮겨요.

| 누구 | 무엇을 | 누구에게 |
|---|---|---|
| 보통 엔지니어 | 기능 하나를 | 많은 고객에게 |
| FDE | 여러 기능을 | 고객 한 곳에 |

다만 Palantir 블로그는 이 사람들이 맨땅에서 만들기보다 **이미 있는 Palantir 플랫폼을 고객에 맞춰 설정**한다고 적어요. 글쓴이처럼 혼자 일하는 사람에게는 그런 플랫폼이 없어요. 이 차이는 [G5](/t/x-reading/g05-handover-pricing-30-days)에서 다시 나와요.

글쓴이의 한 줄 정리는 "컨설턴트 모자를 쓴 개발자"예요. 겉으로는 그렇지만 속의 일은 진짜라고 해요. **한 사람이 문제를 찾고, 고칠 것을 만들고, 사무실이 실제로 쓸 때까지 남아요.**

### 큰 AI 회사도 사람을 보내요

OpenAI와 Anthropic도 FDE를 둬요. 모델은 이미 누구나 쓸 수 있는데도 사람을 고객 사무실에 보내요.

- Fortune 기사(2026년 9월)에 따르면, 'forward-deployed'가 들어간 채용 공고가 2026년 1~8월에 한 해 전 같은 때보다 **1000% 넘게** 늘었어요.
- 공고에 적힌 연봉의 가운데값은 **18만 8천 달러가 넘었어요.** 두 숫자 모두 채용 자료 회사 Lightcast의 값이에요.

왜 그 돈을 낼까요? 글쓴이는 그 까닭을 Anthropic FDE 팀이 12월 7일에 낸 플레이북에서 찾아요. **큰 회사**에서 에이전트를 운영까지 가져가는 절차를 적은 글인데, 이렇게 말해요. "만드는 일 자체가 가장 오래 걸리는 경우는 드물다(the build itself is rarely the long pole)." 오래 걸리는 것은 환경 준비, 시스템 접근, 전문가의 시간, 범위 정하기, 승인이라고 적혀 있어요.

Claude FDE 코스의 추가 자료 [X01: Kevin Bai의 FDE 101](/t/claude-fde/x01-fde-101-kevin-bai)도 FDE가 무엇을 하는지 다뤄요. 큰 회사 쪽 이야기라 이 글과 견줘 보기 좋아요.

### 만드는 값이 싸지자 돈이 옮겨 갔어요

글쓴이에 따르면 2년 전만 해도 회사에 맞춘 고객 관리 프로그램(CRM)을 만들려면 수십만 달러와 몇 달이 들었어요. 그래서 아주 큰 회사만 가질 수 있었어요. 지금은 코딩 AI를 쓰는 열아홉 살이, 개발 회사가 어떤 기술을 쓸지 정하는 사이에 같은 것을 만든다고 해요.

글쓴이가 보는 그 뒤의 흐름은 이래요.

1. 사장마다 AI 대행사 수십 곳에게서 연락을 받아요.
2. 다들 시연(데모)을 들고 오고, 시연은 다 비슷해 보여요. 그래서 **시연은 이제 값어치가 없어요.**
3. 만드는 값이 0에 가까워져도 돈은 사라지지 않아요. AI가 찍어 낼 수 없는 쪽으로 옮겨 가요.

그쪽이 바로 **회사 안에 들어가 무엇이 고장 났는지 알아내는 사람**이에요. 글쓴이의 말로는, AI는 설명한 것이면 무엇이든 만들지만 회사 안의 누구도 무엇이 고장 났는지 설명하지 못한다는 거예요.

### 큰 회사의 FDE는 작은 회사에 갈 수 없어요

글쓴이의 셈은 간단해요. 연봉 20만 달러인 엔지니어 한 명을 고객 다섯 곳쯤에 나누면, 아무것도 만들기 전에 한 곳에 4만 달러 안팎이 들어요. 작은 회사가 낼 수 없는 돈이에요.

글쓴이는 OpenAI의 **OpenWorks**를 이 빈자리에 대한 답으로 봐요. 2026년 11월 23일(미국 시각)에 시작했어요.

- 동네의 AI 실력자를 'OpenWorks 파트너'로 뽑아 **한 달에 최대 8천 달러**를 줘요.
- 파트너는 한 달에 며칠을 동네 작은 회사와 함께 일하고, 한 달에 한 번 워크숍을 열어요.
- 작은 회사는 **돈을 내지 않아요.** 지금은 미국 20개 도시에서 시범으로 해요.
- 사장이 AI를 직접 쓰게 돕는 무료 실습 지원이에요. 대상은 독립적으로 소유된 미국 작은 회사이고, 소프트웨어 회사, 벤처 투자를 받은 회사, 사모펀드가 가진 회사는 빠져요. 참여한 회사는 ChatGPT Business를 3개월 동안 무료로 써요.
- 파트너 모집 글은 소프트웨어·AI 컨설팅 회사도 하던 일과 함께 지원하라고 권해요.

글쓴이는 이것을 가장 큰 AI 회사가 이 일에 값을 매긴 것으로 읽어요. 그 돈을 받을 사람은 동네에서 만들 줄 아는 사람, 곧 **방에서 혼자 만드는 사람**(bedroom builder)일 가능성이 높다고 해요.

### 정리하면

글쓴이의 주장을 정리하면, 만드는 일은 싸졌고 문제를 찾아 실제로 쓰게 만드는 일이 비싸졌어요. 큰 회사는 FDE를 사고, 작은 회사는 그 일을 해 줄 동네 사람이 필요해요. 그 작은 회사가 어떤 곳인지는 [G2](/t/x-reading/g02-smb-trap)에서 봐요.

## 써먹어 보기

한 회사를 정해 'AI가 찍어 낼 수 있는 것'과 '사람이 들어가야 알 수 있는 것'을 나눠 봐요.

1. 가상의 회사를 하나 떠올려요. 이 노트에서는 직원 6명인 동네 인테리어 회사 '한결인테리어'를 지어냈어요.
2. 종이를 반으로 접어 왼쪽에 **AI가 만들 수 있는 것**을 적어요.
3. 오른쪽에 **회사 안에 들어가야 알 수 있는 것**을 적어요.
4. 오른쪽 칸이 FDE가 값을 받는 일이에요. 오른쪽이 비어 있으면 아직 회사를 모르는 거예요.

| AI가 만듦 | 들어가야 앎 |
|---|---|
| 견적서 화면 | 견적이 왜 사흘씩 밀리나 |
| 일정 알림 문자 | 자재 값은 누구 머릿속에 있나 |
| 고객 목록 | 어떤 고객을 먼저 챙기나 |

## 사실과 주장

- [확인] Fortune(2026년 9월 3일, 미국 시각)은 Lightcast 자료를 들어, 'forward-deployed' 엔지니어 채용 공고가 2026년 1~8월에 한 해 전 같은 기간보다 1000% 넘게 늘었다고 썼어요. 공고 연봉의 가운데값은 18만 8천 달러가 넘었고, 보통 소프트웨어 엔지니어는 약 14만 5천 달러였어요.
- [확인] Anthropic 플레이북 "How Anthropic's engineers turn ideas into AI agents"(Abby Sticha, 2026년 12월 7일)에 "the build itself is rarely the long pole"가 그대로 있어요. 오래 걸리는 것으로 환경 준비, 시스템 접근, 전문가 시간, 범위 정하기, 승인 다섯 가지를 꼽아요. 글쓴이는 이 가운데 접근과 승인 둘만 옮겼어요.
- [확인] OpenWorks 안내 페이지에 파트너 지원금 '최대 월 8천 달러', 작은 회사는 무료, 20개 도시 시범이 적혀 있어요. 대상은 독립적으로 소유된 미국 작은 회사이고 소프트웨어·SaaS 회사, 벤처 투자를 받은 회사, 사모펀드가 가진 회사는 빠지며, 참여한 회사는 ChatGPT Business를 3개월 무료로 써요. 시작 날짜는 페이지에 없어요. 지역 방송 Live 5 News가 11월 23일 월요일(미국 시각)에 시작했다고 보도했어요.
- [확인] Fortune 기사는 OpenAI와 Anthropic이 FDE 자리를 뽑고 있다고 적었어요. Anthropic 플레이북은 자사 FDE 팀이 쓴 글이에요.
- [확인] Palantir 블로그 'A Day in the Life of a Palantir Forward Deployed Software Engineer'(웹 아카이브 사본)에 '보통 엔지니어는 기능 하나를 많은 고객에게, FDSE는 여러 기능을 고객 한 곳에'라는 설명이 있어요. 다만 Palantir의 FDSE는 이미 있는 Palantir 플랫폼을 고객에 맞춰 설정하는 사람으로 적혀 있어요.
- [주장] 2년 전 맞춤 CRM이 수십만 달러였다는 것, 엔지니어 한 명을 나누면 한 곳에 4만 달러 안팎이라는 셈은 글쓴이의 어림이에요. 대행사가 넘쳐 시연이 값어치를 잃고 돈이 '문제 찾기'로 옮겨 갔다는 흐름도 글쓴이의 주장이에요.
- [주장] 작은 회사 100곳 넘게 작업, 500곳 넘게 살펴봄, 이 일로 번 돈 55만 달러 남짓은 글쓴이의 말뿐이에요.

## 확인 문제

1. 글쓴이가 말하는 FDE의 일에 가장 가까운 것은?
   - (a) 같은 기능을 되도록 많은 회사에 판다
   - (b) 한 회사 안에서 문제를 찾고, 고치고, 실제로 쓸 때까지 남는다
   - (c) AI 모델을 새로 훈련한다
2. Anthropic 플레이북이 꼽은 '오래 걸리는 것'이 아닌 것은?
   - (a) 시스템 접근
   - (b) 승인
   - (c) 코드를 짜는 시간
3. 글쓴이가 시연은 이제 값어치가 없다고 한 까닭은?
   - (a) 만드는 값이 싸져 누구나 비슷한 시연을 들고 오기 때문에
   - (b) 사장들이 화면을 보지 않기 때문에
   - (c) 시연이 법으로 막혔기 때문에
4. OpenWorks에서 작은 회사는 얼마를 내나요? 글쓴이는 이 사실을 어떻게 읽나요?
5. 친구가 "AI가 다 만들어 주니 개발자 일은 끝났어"라고 해요. 이 글을 바탕으로 한두 문장으로 답해 봐요.

## 정답과 해설

1. (b). 고객 한 곳에 여러 기능을 만들어 주는 사람이에요. 글쓴이는 여기에 '쓸 때까지 남는다'를 힘주어 말해요.
2. (c). 플레이북은 만드는 일이 가장 오래 걸리는 경우는 드물다고 해요. 환경 준비, 접근, 전문가 시간, 범위, 승인이 더 오래 걸려요.
3. (a). 글쓴이가 보기에 만드는 값이 0에 가까워지자 시연이 흔해졌어요. 돈은 문제를 찾아내는 쪽으로 옮겨 간다고 해요.
4. 예시 답: 돈을 내지 않아요. OpenAI가 파트너에게 한 달 최대 8천 달러를 줘요. 글쓴이는 가장 큰 AI 회사가 이 일에 값을 매긴 것으로 보고, 그 돈은 동네에서 만들 줄 아는 사람에게 간다고 읽어요.
5. 예시 답: 만드는 일은 싸졌지만, 회사 안에 들어가 무엇이 고장 났는지 알아내고 실제로 쓰게 만드는 일은 AI가 대신하지 못해요. 돈은 그쪽으로 옮겨 가고 있어요.

## 출처

날짜는 따로 적지 않으면 한국 시각이에요.

- 원문 글: Ayman(@aymanbaig), X, 2026년 12월 16일. https://x.com/aymanbaig/status/2132875186861162940
- 원문 아티클: Ayman, "FDE for SMB 101 (full guide from 100+ overhauls)", X 아티클, 2026년 12월 16일. https://x.com/i/article/2132150141197185024
- Fortune, 현장에 엔지니어를 보내는 일자리에 관한 기사(Preston Fore), 2026년 9월 4일. https://fortune.com/2026/09/03/forward-deployed-engineers-fast-growing-six-figure-silicon-valley-job-integrate-ai-with-customers-tech-careers-palantir/
- Anthropic, "How Anthropic's engineers turn ideas into AI agents"(Abby Sticha), 2026년 12월 7일. https://claude.com/blog/how-anthropics-engineers-turn-ideas-into-ai-agents
- OpenAI, OpenWorks 안내. https://openai.com/openworks/
- Palantir 블로그, "A Day in the Life of a Palantir Forward Deployed Software Engineer", 웹 아카이브 사본. https://web.archive.org/web/2024/https://blog.palantir.com/a-day-in-the-life-of-a-palantir-forward-deployed-software-engineer-45ef2de257b1
- Live 5 News, "New OpenAI program offering free AI training to Charleston small businesses", 2026년 11월 24일. https://www.live5news.com/2026/11/23/new-openai-program-offering-free-ai-training-charleston-small-businesses/
- 함께 볼 노트: Claude FDE 코스 [X01](/t/claude-fde/x01-fde-101-kevin-bai)
