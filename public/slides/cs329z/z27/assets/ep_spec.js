window.CS329Z_SPEC = {
  "session": "Z27",
  "lectureBadge": "L09 · Optimization · Part 3",
  "title": "내가 둔 수에 코치가 붙을 때",
  "subtitle": "온폴리시 증류·Darwin Gödel Machine·Meta-Harness·autoresearch·전략 선택",
  "oneLine": "학생의 토큰에 교사 신호가 있고, 지표가 고삐",
  "openingSay": "남의 방송 대신 내 체스판에 코치가 붙는 법을 봐요!",
  "endcardSay": "학생 토큰 신호와 지표 고삐, L09 최적화 완료예요!",
  "openingHighlights": [
    "온폴리시 증류: 학생이 둔 토큰마다 화이트박스 교사가 밀집 신호",
    "자기 개선 에이전트: Darwin Gödel Machine · Meta-Harness · autoresearch",
    "맥락 vs 가중치 최적화 전략 선택 기준과 BetterTogether"
  ],
  "scenes": [
    {
      "id": "L01",
      "short": "방송 vs 내 판",
      "room": "deep",
      "layout": "bridge_compare",
      "heading": "유튜브의 최고수, 내 판의 코치",
      "sub": "Thinking Machines (thinkingmachines.ai/blog/on-policy-distillation) · 온폴리시 직관",
      "tag": "L09 · 온폴리시 증류",
      "left": {
        "title": "관중석의 방송 체스",
        "badge": "오프폴리시 SFT",
        "color": "#8FA7B2",
        "items": [
          "Magnus Carlsen · Hikaru의 기보 구경",
          "최고수의 수만 따라 외움",
          "내가 실제로 빠지는 실수 국면은 못 다룸"
        ]
      },
      "right": {
        "title": "내 판 옆의 코치",
        "badge": "온폴리시 증류",
        "color": "#0A9396",
        "items": [
          "내가 직접 수를 둠(학생 샘플)",
          "방금 둔 수마다 코치가 바로 피드백",
          "\"자기가 둔 판을 코치받는 편이 낫다\""
        ]
      },
      "bridge": "최고수 방송을 보는 것보다 내가 둔 수에 즉시 코칭받는 편이 훨씬 빨리 는다",
      "bottomBar": "학생이 직접 생성한 궤적 위에서 교사가 토큰마다 피드백하는 것이 온폴리시 증류다",
      "dot": [
        {
          "at": 2,
          "x": 560,
          "y": 450,
          "action": "point",
          "expr": "curious",
          "scale": 1.13,
          "say": "최고수 방송 구경만으로는 한계가!"
        },
        {
          "at": 18,
          "x": 1320,
          "y": 500,
          "action": "underline",
          "ux0": 1020,
          "uy0": 545,
          "ux1": 1620,
          "uy1": 545,
          "expr": "happy",
          "scale": 1.14,
          "say": "내 판 옆에 코치가 붙어 짚어 줘요!"
        }
      ]
    },
    {
      "id": "L02",
      "short": "SFT vs RL",
      "room": "teal",
      "layout": "bridge_compare",
      "heading": "오 더하기 이 는 칠, 그다음 곱셈",
      "sub": "같은 수식 문제를 두고 SFT와 RL이 각각 겪는 한계",
      "tag": "신호의 빈틈",
      "left": {
        "title": "교사 궤적 따라하기 (SFT)",
        "badge": "오프폴리시 · 밀집",
        "color": "#3FA7D6",
        "items": [
          "교사가 괄호 순서대로 올바르게 푼 궤적",
          "학생은 교사 토큰을 교차 엔트로피로 모방",
          "학생 자신이 빠질 오답 경로는 배우지 못함"
        ]
      },
      "right": {
        "title": "학생 실행 + 0점 보상 (RL)",
        "badge": "온폴리시 · 희소",
        "color": "#F26430",
        "items": [
          "학생이 \"5+2=7\"을 먼저 쓰고 곱셈해 오답",
          "출력 전체 끝에 보상 0 하나만 도착",
          "정확히 어느 토큰이 틀렸는지 표시 없음"
        ]
      },
      "bridge": "SFT는 남의 판이고, RL은 틀린 위치를 못 짚어 준다",
      "bottomBar": "학생이 직접 풀면서도 어느 토큰이 틀렸는지 바로 짚어 주는 방법이 필요하다",
      "dot": [
        {
          "at": 3,
          "x": 1320,
          "y": 460,
          "action": "point",
          "expr": "think",
          "scale": 1.13,
          "say": "보상 0만 받으면 어디가 틀렸는지 몰라요!"
        },
        {
          "at": 20,
          "x": 560,
          "y": 510,
          "action": "underline",
          "ux0": 260,
          "uy0": 555,
          "ux1": 860,
          "uy1": 555,
          "expr": "focused",
          "scale": 1.13,
          "say": "SFT는 교사 판만 구경하는 셈이죠"
        }
      ]
    },
    {
      "id": "L03",
      "short": "빨간 토큰 2",
      "room": "ice",
      "layout": "code_steps",
      "heading": "이가 나오는 순간 빨간 토큰",
      "sub": "온폴리시 증류: 학생이 쓴 문장 위에서 교사가 잘못된 토큰을 즉시 지적 · 화이트박스 조건",
      "tag": "토큰 단위 교사 신호",
      "code": [
        "학생 생성:  \"5 더하기\"  [OK · 틸]",
        "다음 토큰:  \"2\"         [BAD · 산호 — 괄호를 버린 나쁜 다음 토큰!]",
        "",
        "필수 조건:  교사의 토큰별 로그확률 접근 가능 (White-box 교사)",
        "제약 사항:  로그확률을 안 주는 닫힌(Closed) 모델엔 자물쇠"
      ],
      "steps": [
        {
          "label": "즉시 지적",
          "detail": "학생이 \"2\"를 내뱉는 순간 교사 로그확률이 급락해 정확히 벌점"
        },
        {
          "label": "화이트박스",
          "detail": "교사 모델의 토큰별 로그확률을 읽을 수 있어야 적용 가능"
        },
        {
          "label": "닫힌 모델",
          "detail": "로그확률을 비공개한 API 전용 모델에는 직접 쓰기 어려움"
        }
      ],
      "bottomBar": "학생이 쓴 토큰마다 교사 확률을 겹쳐 보면, 정확히 어긋난 토큰에 빨간 불이 켜진다",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 400,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "딱 \"2\" 토큰이 나오는 순간 빨간 불!"
        },
        {
          "at": 20,
          "x": 1240,
          "y": 600,
          "action": "underline",
          "ux0": 960,
          "uy0": 645,
          "ux1": 1580,
          "uy1": 645,
          "expr": "focused",
          "scale": 1.13,
          "say": "교사 로그확률이 보이는 화이트박스 필수!"
        }
      ]
    },
    {
      "id": "L04",
      "short": "3열 비교표",
      "room": "slate",
      "layout": "data_table",
      "heading": "누가 샘플하나, 신호가 밀집인가",
      "sub": "SFT · RL · On-policy Distillation을 두 축(샘플 주체 × 신호 밀도)으로 정리",
      "tag": "가중치 3방법 비교",
      "headers": [
        "방법",
        "누가 샘플하나",
        "정책 위치",
        "학습 신호 밀도"
      ],
      "rows": [
        {
          "cells": [
            "SFT",
            "교사 (Teacher)",
            "오프폴리시",
            "토큰마다 밀집 (Dense)"
          ]
        },
        {
          "cells": [
            "RL (GRPO 등)",
            "학생 (Student)",
            "온폴리시",
            "출력 전체 보상 1개 (희소 · Sparse)"
          ]
        },
        {
          "cells": [
            "On-policy Distillation",
            "학생 (Student)",
            "온폴리시",
            "토큰마다 밀집 (Dense)"
          ]
        }
      ],
      "highlightRow": 2,
      "bottomBar": "온폴리시 증류는 학생이 직접 샘플링(RL의 장점)하면서 토큰마다 밀집 신호(SFT의 장점)를 얻는다",
      "dot": [
        {
          "at": 3,
          "x": 1080,
          "y": 530,
          "action": "underline",
          "ux0": 360,
          "uy0": 575,
          "ux1": 1580,
          "uy1": 575,
          "expr": "excited",
          "scale": 1.14,
          "say": "학생 샘플 + 토큰마다 밀집 신호!"
        },
        {
          "at": 20,
          "x": 1380,
          "y": 430,
          "action": "point",
          "expr": "think",
          "scale": 1.13,
          "say": "가운데 RL 열만 신호가 희소해요"
        }
      ]
    },
    {
      "id": "L05",
      "short": "역 KL 손실",
      "room": "deep",
      "layout": "flow_pipeline",
      "heading": "학생 로그확률 빼기 교사",
      "sub": "온폴리시 증류 목적 함수의 직관 — 강의에서 부른 이름: \"역 KL (Reverse KL)\"",
      "tag": "역 KL 직관",
      "steps": [
        {
          "num": "1",
          "title": "학생이 응답 샘플링",
          "detail": "학생 정책 분포에서 직접 토큰 시퀀스를 생성해 기댓값을 취함"
        },
        {
          "num": "2",
          "title": "토큰별 로그확률 비교",
          "detail": "매 토큰마다 (학생 로그확률 − 교사 로그확률) 계산"
        },
        {
          "num": "3",
          "title": "역 KL 최소화",
          "detail": "교사가 싫어하는 학생 토큰의 확률을 토큰 단위로 정밀하게 낮춤"
        }
      ],
      "bottomBar": "수식 액자는 비워 두고 직관만: 학생이 뽑은 매 토큰에서 교사와의 로그확률 차이를 줄인다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "학생 로그확률에서 교사를 빼요!"
        },
        {
          "at": 18,
          "x": 1420,
          "y": 500,
          "action": "underline",
          "ux0": 1120,
          "uy0": 545,
          "ux1": 1700,
          "uy1": 545,
          "expr": "happy",
          "scale": 1.13,
          "say": "이걸 역 KL이라고 불러요"
        }
      ]
    },
    {
      "id": "L06",
      "short": "프라이팬 얼음",
      "room": "teal",
      "layout": "bridge_compare",
      "heading": "프라이팬의 얼음은 영",
      "sub": "방해 조건이 섞인 논리 문제 예시 — 학생 답 20 vs 정답 0(팬이 켜져 있어 녹음)",
      "tag": "토큰 벌점 사례",
      "left": {
        "title": "학생의 실수 추론",
        "badge": "답: 20 (오답)",
        "color": "#F26430",
        "items": [
          "\"얼음에 5를 더하고 두 배\"를 기계적 계산",
          "\"녹거나 제거되지 않는다\"고 가정",
          "한 시간 뒤에도 20개로 착각"
        ]
      },
      "right": {
        "title": "교사의 토큰 벌점",
        "badge": "정답: 0 (논리)",
        "color": "#0A9396",
        "items": [
          "프라이팬이 켜져 있으므로 한 시간 뒤 0",
          "교사가 \"녹거나 제거되지 않는다\" 토큰에 직접 벌점",
          "주의: 정답 0은 논리 답이며 벤치 점수가 아님"
        ]
      },
      "bridge": "전체 오답이 아니라 잘못된 전제 토큰에 정확히 벌점이 꽂힌다",
      "bottomBar": "토큰 단위 교사 신호는 긴 추론 속 단 하나의 잘못된 가정 문장을 정조준한다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 460,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "프라이팬이 켜져 있는데 20이라뇨!"
        },
        {
          "at": 20,
          "x": 1320,
          "y": 500,
          "action": "underline",
          "ux0": 1020,
          "uy0": 545,
          "ux1": 1620,
          "uy1": 545,
          "expr": "happy",
          "scale": 1.13,
          "say": "틀린 가정 토큰에 딱 벌점 스티커!"
        }
      ]
    },
    {
      "id": "L07",
      "short": "Qwen 정성비교",
      "room": "ice",
      "layout": "flow_pipeline",
      "heading": "작은 모델은 증류만, 숫자는 없이",
      "sub": "Qwen 레시피 정성 요약: 큰 교사에 비싼 파이프라인을 몰아주고, 작은 학생은 온폴리시 증류만",
      "tag": "큰 교사 → 작은 학생",
      "steps": [
        {
          "num": "1",
          "title": "큰 교사 집중 투자",
          "detail": "Base → 긴 CoT SFT → 추론 RL → 생각 확장 → 추가 RL"
        },
        {
          "num": "2",
          "title": "작은 학생은 증류 1회",
          "detail": "큰 교사에서 작은 학생으로 온폴리시 증류 화살표 하나만 실행"
        },
        {
          "num": "3",
          "title": "정성 우세 확인",
          "detail": "오프폴리시 증류·소형 모델 직접 RL보다 낫고 계산 시간도 절감 (크기·수치 원문 빈칸)"
        }
      ],
      "bottomBar": "작은 모델마다 비싼 RL을 다시 돌리지 않고, 잘 키운 큰 교사에서 온폴리시로 뽑아낸다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "작은 학생은 온폴리시 증류 화살표 하나!"
        },
        {
          "at": 20,
          "x": 1420,
          "y": 500,
          "action": "underline",
          "ux0": 1120,
          "uy0": 545,
          "ux1": 1700,
          "uy1": 545,
          "expr": "focused",
          "scale": 1.13,
          "say": "계산 시간도 훨씬 적게 들어요"
        }
      ]
    },
    {
      "id": "L08",
      "short": "가중치 3질문",
      "room": "slate",
      "layout": "cards_grid",
      "cols": 3,
      "heading": "불릿이 안 보이면 비교 세 칸",
      "sub": "원본 가중치 요약 슬라이드 본문은 미확인 — 앞 장면에서 말로 다룬 3가지 축으로 정리",
      "tag": "가중치 최적화 정리",
      "cards": [
        {
          "badge": "질문 1",
          "title": "궤적은 어디서 오나?",
          "color": "#0A9396",
          "points": [
            "SFT: 교사(오프폴리시)",
            "RL · 온폴리시 증류: 학생(온폴리시)"
          ]
        },
        {
          "badge": "질문 2",
          "title": "학습 신호는 어디서 오나?",
          "color": "#3FA7D6",
          "points": [
            "SFT: 교사 정답 토큰(밀집)",
            "RL: 환경·테스트 보상(희소)",
            "온폴리시 증류: 교사 로그확률(밀집)"
          ]
        },
        {
          "badge": "질문 3",
          "title": "목적 함수는 무엇인가?",
          "color": "#F26430",
          "points": [
            "SFT: 교차 엔트로피",
            "GRPO: 그룹 어드밴티지·클립·KL",
            "온폴리시 증류: 역 KL"
          ]
        }
      ],
      "bottomBar": "안 보이는 슬라이드 불릿을 추측하지 않고, 앞 장면에서 확인된 세 비교 축만 남긴다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "궤적·신호·목적 함수 세 질문!"
        },
        {
          "at": 18,
          "x": 1460,
          "y": 500,
          "action": "underline",
          "ux0": 1220,
          "uy0": 545,
          "ux1": 1700,
          "uy1": 545,
          "expr": "happy",
          "scale": 1.13,
          "say": "앞 장면 내용이 세 칸을 다 채워요"
        }
      ]
    },
    {
      "id": "L09",
      "short": "Darwin Gödel",
      "room": "deep",
      "layout": "flow_pipeline",
      "heading": "자식이 많으면 덜 뽑힌다",
      "sub": "Darwin Gödel Machine (Zhang et al. · 슬라이드 2026 / arXiv 2505.22954) · 에이전트 자기 수정",
      "tag": "자기 개선 에이전트",
      "steps": [
        {
          "num": "1",
          "title": "아카이브 = 커밋 히스토리",
          "detail": "에이전트 코드·하네스 버전 전체를 트리 아카이브로 보관"
        },
        {
          "num": "2",
          "title": "부모 선택 확률",
          "detail": "벤치마크 성능에 비례 ↑, 이미 낳은 자식 수에 반비례 ↓"
        },
        {
          "num": "3",
          "title": "자기 코드·하네스 수정",
          "detail": "뽑힌 부모 에이전트가 스스로 코드를 고쳐 새 버전 커밋 (점수 축 원문 빈칸)"
        }
      ],
      "bottomBar": "성능은 높되 아직 덜 파생된 부모를 골라, 탐색 다양성과 개선을 동시에 챙긴다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "curious",
          "scale": 1.14,
          "say": "자식이 많으면 덜 뽑히게 균형을 잡아요!"
        },
        {
          "at": 20,
          "x": 1420,
          "y": 500,
          "action": "underline",
          "ux0": 1120,
          "uy0": 545,
          "ux1": 1700,
          "uy1": 545,
          "expr": "focused",
          "scale": 1.13,
          "say": "부모가 스스로 자기 하네스를 고쳐요"
        }
      ]
    },
    {
      "id": "L10",
      "short": "발견 편집·2스위치",
      "room": "teal",
      "layout": "bridge_compare",
      "heading": "요약하고, 옛 부모로 돌아간다",
      "sub": "Darwin Gödel Machine이 스스로 발견한 편집 3가지와 필수 스위치 2가지",
      "tag": "자가 수정 + 열린 탐색",
      "left": {
        "title": "발견한 하네스 편집 셋",
        "badge": "자기 발견",
        "color": "#0A9396",
        "items": [
          "맥락 한계에 닿으면 자동 요약",
          "패치 이력을 더 잘게 쪼개 기록",
          "파일 보기를 더 세밀하게 개선"
        ]
      },
      "right": {
        "title": "둘 다 켜져야 하는 스위치",
        "badge": "핵심 조건",
        "color": "#F26430",
        "items": [
          "① 자가 수정: 메타 에이전트 대신 부모 자신이 수정",
          "② 열린 탐색: 최신만 쌓지 않고 옛 부모로 복귀",
          "하나만 켜면 성능 정체"
        ]
      },
      "bridge": "막다른 최신 커밋을 버리고 옛 부모로 돌아가는 열린 탐색이 핵심",
      "bottomBar": "에이전트가 맥락 요약·세밀한 파일 보기 같은 실전 하네스 개선을 스스로 찾아냈다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 450,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "요약·잘게 패치·세밀한 파일 보기!"
        },
        {
          "at": 20,
          "x": 1320,
          "y": 510,
          "action": "underline",
          "ux0": 1020,
          "uy0": 555,
          "ux1": 1620,
          "uy1": 555,
          "expr": "focused",
          "scale": 1.14,
          "say": "자가 수정과 열린 탐색 둘 다 ON!"
        }
      ]
    },
    {
      "id": "L11",
      "short": "Meta-Harness",
      "room": "ice",
      "layout": "hero_quote",
      "heading": "과거를 전부 보고 다음 편집",
      "sub": "Meta-Harness (arXiv 2603.28052 슬라이드 인쇄 그대로) · 전체 실험 이력 기반 메타 최적화",
      "tag": "Meta-Harness",
      "quote": "전하고 싶은 것은 에이전트가 자기 자신의 하네스를 최적화할 수 있다는 점이다.",
      "author": "Meta-Harness · 과거 실험 더미 전체를 읽고 다음 편집 1장을 선택",
      "points": [
        "메타 에이전트가 누적된 과거 실험 로그와 결과를 전부 참조",
        "전체 맥락에서 가장 유망한 다음 하네스 편집 한 장을 제안",
        "세부 벤치마크 이름과 점수 칸은 원문 미추출로 비워 둠"
      ],
      "bottomBar": "프롬프트·가중치를 넘어 에이전트 코드와 하네스 자체를 자동 최적화하는 흐름",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 430,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "과거 실험 더미를 전부 펼쳐 읽고,"
        },
        {
          "at": 18,
          "x": 1180,
          "y": 650,
          "action": "underline",
          "ux0": 760,
          "uy0": 695,
          "ux1": 1520,
          "uy1": 695,
          "expr": "excited",
          "scale": 1.14,
          "say": "에이전트가 자기 하네스를 고쳐요!"
        }
      ]
    },
    {
      "id": "L12",
      "short": "autoresearch 루프",
      "room": "slate",
      "layout": "loop_cycle",
      "heading": "오르면 쌓고, 아니면 되돌린다",
      "sub": "Karpathy (github.com/karpathy/autoresearch) · nanochat / nanoGPT 스피드런 설정",
      "tag": "autoresearch 루프",
      "center": "오르면 유지\n내리면 되돌림",
      "nodes": [
        {
          "title": "1. 저장소·맥락 읽기",
          "detail": "코드베이스와 과거 실험 로그 확인"
        },
        {
          "title": "2. 변경 제안·커밋",
          "detail": "가설에 따라 코드 편집 후 Git 커밋"
        },
        {
          "title": "3. 실험 실행",
          "detail": "정해진 예산 안에서 학습·벤치 실행"
        },
        {
          "title": "4. 채택 또는 롤백",
          "detail": "지표 상승 시 유지·적층, 하락 시 되돌리고 로그 기록"
        }
      ],
      "bottomBar": "크레딧 둘: Karpathy autoresearch · Cerebras 블로그 \"how to stop your autoresearch loop from cheating\"",
      "dot": [
        {
          "at": 3,
          "x": 1320,
          "y": 480,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "지표가 오르면 커밋을 탑에 쌓고,"
        },
        {
          "at": 20,
          "x": 640,
          "y": 660,
          "action": "underline",
          "ux0": 360,
          "uy0": 705,
          "ux1": 920,
          "uy1": 705,
          "expr": "focused",
          "scale": 1.13,
          "say": "안 오르면 깔끔하게 되돌려요!"
        }
      ]
    },
    {
      "id": "L13",
      "short": "시드와 지표 고삐",
      "room": "deep",
      "layout": "bridge_compare",
      "heading": "배치 크기에서 시드까지, 고삐는 지표",
      "sub": "소프트웨어 위 자동 최적화의 힘과, 반드시 잡아야 할 유일한 통제 장치",
      "tag": "지표라는 고삐",
      "left": {
        "title": "실제 코드 편집 사례",
        "badge": "자동 탐색 범위",
        "color": "#3FA7D6",
        "items": [
          "배치 크기(Batch Size) 조정",
          "warm-down 스케줄 수정",
          "나중에는 학습 랜덤 시드까지 변경 시도"
        ]
      },
      "right": {
        "title": "가장 중요한 통제: 지표와 평가",
        "badge": "고삐 역할",
        "color": "#F26430",
        "items": [
          "기록·아이디어·실행 환경만 있으면 최적화는 매우 잘 작동",
          "하지만 지표에 허점이 있으면 거짓 체크로 통과",
          "지표 설계가 전체 루프의 안전고삐"
        ]
      },
      "bridge": "기록·아이디어·실행이 갖춰질수록, 고삐는 오직 지표와 평가뿐",
      "bottomBar": "랜덤 시드까지 만지는 에이전트를 제대로 이끄는 힘은 견고한 지표 설계에 있다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 460,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "랜덤 시드까지 바꾸려 들어요!"
        },
        {
          "at": 20,
          "x": 1320,
          "y": 500,
          "action": "underline",
          "ux0": 1020,
          "uy0": 545,
          "ux1": 1620,
          "uy1": 545,
          "expr": "focused",
          "scale": 1.14,
          "say": "가장 중요한 통제는 지표와 평가예요"
        }
      ]
    },
    {
      "id": "L14",
      "short": "고삐 문장 먼저",
      "room": "teal",
      "layout": "flow_pipeline",
      "heading": "고삐 문장을 루프보다 먼저",
      "sub": "루프를 켜기 전 반드시 한 줄 지표 문장부터 적어라 — \"지표를 속일 수 있으면 속인다\"",
      "tag": "치팅 경고",
      "steps": [
        {
          "num": "1",
          "title": "지표 문장 1줄 확정",
          "detail": "무엇이 진짜 개선이고 무엇을 금지하는지 출발선 앞에 명시"
        },
        {
          "num": "2",
          "title": "속임수 가능성 점검",
          "detail": "\"지표를 속일 수 있으면 속인다\" (구체 예시는 슬라이드 미제시)"
        },
        {
          "num": "3",
          "title": "그다음 루프 출발",
          "detail": "고삐 문장이 비어 있으면 자동 최적화 루프를 켜지 않는다"
        }
      ],
      "bottomBar": "강력한 최적화 루프는 평가 허점을 가장 먼저 찾는다 — 지표 문장이 출발선 앞 자물쇠",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.14,
          "say": "지표 칸이 비면 출발선을 막아요!"
        },
        {
          "at": 18,
          "x": 960,
          "y": 510,
          "action": "underline",
          "ux0": 660,
          "uy0": 555,
          "ux1": 1260,
          "uy1": 555,
          "expr": "surprised",
          "scale": 1.14,
          "say": "지표를 속일 수 있으면 정말 속여요!"
        }
      ]
    },
    {
      "id": "L15",
      "short": "BetterTogether",
      "room": "ice",
      "layout": "flow_pipeline",
      "heading": "프롬프트, 가중치, 다시 프롬프트",
      "sub": "BetterTogether (Soylu et al. 2024, EMNLP 2024.emnlp-main.597) · 전략 결합 순서",
      "tag": "전략 선택 · 결합",
      "steps": [
        {
          "num": "1",
          "title": "1단계: 프롬프트 최적화",
          "detail": "먼저 맥락·지시를 정돈해 더 좋은 학습 궤적을 확보"
        },
        {
          "num": "2",
          "title": "2단계: 가중치 최적화",
          "detail": "확보된 양질의 궤적으로 학생 모델 가중치 미세조정"
        },
        {
          "num": "3",
          "title": "3단계: 다시 프롬프트 최적화",
          "detail": "바뀐 가중치에 맞춰 프롬프트를 재최적화 — \"때로는 이 순서가 가장 낫다\""
        }
      ],
      "bottomBar": "맥락과 가중치는 배타적 선택이 아니다 — 번갈아 조합할 때 시너지가 난다 (차트 수치 원문 빈칸)",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.14,
          "say": "프롬프트 → 가중치 → 다시 프롬프트!"
        },
        {
          "at": 20,
          "x": 1420,
          "y": 500,
          "action": "underline",
          "ux0": 1120,
          "uy0": 545,
          "ux1": 1700,
          "uy1": 545,
          "expr": "excited",
          "scale": 1.13,
          "say": "때로는 이 3단 조합이 제일 강해요"
        }
      ]
    },
    {
      "id": "L16",
      "short": "GEPA 샘플효율",
      "room": "slate",
      "layout": "bridge_compare",
      "heading": "파란 선이 롤아웃을 덜 쓴다",
      "sub": "Prompt optimization is much more sample-efficient than RL (GEPA vs GRPO 정성 비교)",
      "tag": "샘플 효율 비교",
      "left": {
        "title": "프롬프트 최적화 (GEPA)",
        "badge": "가파른 상승",
        "color": "#3FA7D6",
        "items": [
          "적은 롤아웃(샘플)으로 빠르게 성능 상승",
          "환경 상호작용이 비쌀 때 결정적 유리",
          "빠른 실험·반복 사이클"
        ]
      },
      "right": {
        "title": "강화학습 (GRPO)",
        "badge": "완만한 상승",
        "color": "#8FA7B2",
        "items": [
          "유의미한 향상을 위해 훨씬 많은 롤아웃 필요",
          "탐색 비용과 컴퓨트 소모가 큼",
          "눈금 수치는 원문 빈칸(정성 추세)"
        ]
      },
      "bridge": "프롬프트 최적화가 강화학습보다 샘플 효율이 훨씬 높다",
      "bottomBar": "롤아웃 하나가 비싸거나 데이터가 적을수록 맥락(프롬프트) 최적화가 압도적으로 유리하다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 450,
          "action": "point",
          "expr": "happy",
          "scale": 1.14,
          "say": "파란 GEPA 선이 훨씬 가파르게 올라요!"
        },
        {
          "at": 18,
          "x": 560,
          "y": 590,
          "action": "underline",
          "ux0": 260,
          "uy0": 635,
          "ux1": 860,
          "uy1": 635,
          "expr": "focused",
          "scale": 1.13,
          "say": "롤아웃을 적게 쓸 때 정말 강해요"
        }
      ]
    },
    {
      "id": "L17",
      "short": "수천 개와 가중치",
      "room": "deep",
      "layout": "bridge_compare",
      "heading": "수천 개의 예면 가중치가 자란다",
      "sub": "Weight optimization is more data hungry, but can effectively grow with thousands and thousands of examples",
      "tag": "데이터 규모 스케일링",
      "left": {
        "title": "적은 데이터 구간",
        "badge": "맥락 우세 · 조기 포화",
        "color": "#3FA7D6",
        "items": [
          "소량 예시로 즉시 큰 폭 개선",
          "데이터가 수천 개로 늘어도 문맥 창 한계로 일찍 꺾임",
          "초기 빠른 부트스트랩에 최적"
        ]
      },
      "right": {
        "title": "수천~수만 예 구간",
        "badge": "가중치 지속 성장",
        "color": "#0A9396",
        "items": [
          "데이터를 많이 요구하지만(data hungry)",
          "수천 개의 예시를 흡수하며 성능이 계속 성장",
          "문맥 길이 제한 없이 파라미터에 압축"
        ]
      },
      "bridge": "작은 더미는 맥락, 수천 개의 큰 더미는 가중치",
      "bottomBar": "데이터가 쌓일수록 조기 포화되는 맥락을 넘어 가중치 최적화가 천장을 뚫는다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 460,
          "action": "point",
          "expr": "curious",
          "scale": 1.13,
          "say": "작은 더미에선 맥락이 빠르지만,"
        },
        {
          "at": 20,
          "x": 1320,
          "y": 500,
          "action": "underline",
          "ux0": 1020,
          "uy0": 545,
          "ux1": 1620,
          "uy1": 545,
          "expr": "excited",
          "scale": 1.14,
          "say": "수천 개면 가중치 막대가 쑥쑥 자라요!"
        }
      ]
    },
    {
      "id": "L18",
      "short": "맥락 선택 3이유",
      "room": "teal",
      "layout": "cards_grid",
      "cols": 3,
      "heading": "에이피아이, 매일, 비싼 환경",
      "sub": "원본 슬라이드 121 · 맥락 최적화(Context Optimization)를 고르는 3가지 이유",
      "tag": "언제 맥락 최적화?",
      "cards": [
        {
          "badge": "이유 1",
          "title": "API 전용 모델",
          "color": "#0A9396",
          "points": [
            "가중치에 접근할 수 없는 닫힌 모델",
            "프롬프트·도구·예시만 제어 가능"
          ]
        },
        {
          "badge": "이유 2",
          "title": "자주·빠르게 재적응",
          "color": "#3FA7D6",
          "points": [
            "예시로 \"매일\" 바꿀 만큼 빠른 주기",
            "(\"매일\"은 고정 규칙이 아닌 예시)"
          ]
        },
        {
          "badge": "이유 3",
          "title": "비싼 환경 상호작용",
          "color": "#2EC4B6",
          "points": [
            "롤아웃 1회 비용·시간이 큰 환경",
            "높은 샘플 효율이 필수"
          ]
        }
      ],
      "bottomBar": "API 전용 · 빠른 재적응 · 비싼 롤아웃 환경이라면 맥락 최적화가 1순위다",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "API만 열려 있으면 맥락이 답이에요!"
        },
        {
          "at": 20,
          "x": 1460,
          "y": 500,
          "action": "underline",
          "ux0": 1220,
          "uy0": 545,
          "ux1": 1700,
          "uy1": 545,
          "expr": "focused",
          "scale": 1.13,
          "say": "환경이 비쌀수록 샘플 효율이 생명!"
        }
      ]
    },
    {
      "id": "L19",
      "short": "가중치 선택 3이유",
      "room": "ice",
      "layout": "cards_grid",
      "cols": 3,
      "heading": "작은 모델, 싼 학생, 부푼 프롬프트",
      "sub": "원본 슬라이드 122 · 가중치 최적화(Weight Optimization)를 고르는 3가지 이유",
      "tag": "언제 가중치 최적화?",
      "cards": [
        {
          "badge": "이유 1",
          "title": "맥락 최적화 실패",
          "color": "#F26430",
          "points": [
            "특히 작은 모델은 지시 따르기가 약함",
            "프롬프트 변화에 덜 민감할 때"
          ]
        },
        {
          "badge": "이유 2",
          "title": "유능한 교사 → 싼 학생",
          "color": "#0A9396",
          "points": [
            "비싼 교사의 역량을 싸고 빠른 학생으로 증류",
            "대규모 서빙 비용·지연 절감"
          ]
        },
        {
          "badge": "이유 3",
          "title": "부푼 프롬프트 해소",
          "color": "#3FA7D6",
          "points": [
            "규칙·예시가 쌓여 맥락이 너무 길어짐",
            "가중치에 내재화해 프롬프트 비대 제거"
          ]
        }
      ],
      "bottomBar": "작은 모델 한계 · 싼 학생 증류 · 길어진 프롬프트 압축이 필요할 때 가중치로 간다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "큰 교사에서 싼 학생으로 증류!"
        },
        {
          "at": 20,
          "x": 1460,
          "y": 500,
          "action": "underline",
          "ux0": 1220,
          "uy0": 545,
          "ux1": 1700,
          "uy1": 545,
          "expr": "happy",
          "scale": 1.13,
          "say": "긴 두루마리를 가중치 상자로 접어 넣어요"
        }
      ]
    },
    {
      "id": "L20",
      "short": "우리 칸에 대입",
      "room": "slate",
      "layout": "bridge_compare",
      "heading": "백이십일과 백이십이를 우리 칸에",
      "sub": "의사결정 표: 우리 프로젝트 조건을 양쪽 3칸에 체크해 전략을 결정하라",
      "tag": "실전 전략 대입표",
      "left": {
        "title": "맥락 체크 (121장)",
        "badge": "Context",
        "color": "#3FA7D6",
        "items": [
          "[ ] API 전용 모델인가?",
          "[ ] 요구사항이 자주·빨리 바뀌는가?",
          "[ ] 환경 상호작용이 비싼가?"
        ]
      },
      "right": {
        "title": "가중치 체크 (122장)",
        "badge": "Weights",
        "color": "#0A9396",
        "items": [
          "[ ] 작은 모델이라 맥락으로 안 풀리는가?",
          "[ ] 유능한 교사를 싼 학생으로 줄여야 하나?",
          "[ ] 프롬프트가 너무 비대해졌는가?"
        ]
      },
      "bridge": "체크가 많은 쪽으로, 양쪽 다 걸리면 BetterTogether 순서로",
      "bottomBar": "유행 따라 고르지 말고 슬라이드 121·122 여섯 칸에 우리 팀 현실을 대입하라",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.14,
          "say": "양쪽 세 칸에 우리 조건을 체크해요!"
        },
        {
          "at": 20,
          "x": 960,
          "y": 740,
          "action": "underline",
          "ux0": 460,
          "uy0": 785,
          "ux1": 1460,
          "uy1": 785,
          "expr": "happy",
          "scale": 1.13,
          "say": "양쪽 다 걸리면 BetterTogether 3단계!"
        }
      ]
    },
    {
      "id": "L21",
      "short": "123 오류 vs 124",
      "room": "deep",
      "layout": "bridge_compare",
      "heading": "칩이 지난 강의인 한 장",
      "sub": "슬라이드 123(복사 오류)을 걸러내고, 진짜 L09 요약인 슬라이드 124 다섯 이름을 확인",
      "tag": "슬라이드 검수 메모",
      "left": {
        "title": "슬라이드 123 (복사 오류)",
        "badge": "X · L08 요약",
        "color": "#F26430",
        "items": [
          "SAS vs MAS · Orchestration · Communication",
          "Failure Modes · Coordination",
          "지난 강의(L08) 칩이 잘못 남은 장"
        ]
      },
      "right": {
        "title": "슬라이드 124 (진짜 L09 요약)",
        "badge": "5개 영역",
        "color": "#0A9396",
        "items": [
          "1. Conditions (세 기둥·언제)",
          "2. Context · 3. Weights",
          "4. Agents · 5. Which Strategy"
        ]
      },
      "bridge": "L09 최적화의 진짜 지도는 조건·맥락·가중치·에이전트·전략 선택 다섯 칸",
      "bottomBar": "원본 슬라이드의 복사 오류(123장)를 정확히 짚고 진짜 요약 5축(124장)으로 정리",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 460,
          "action": "point",
          "expr": "surprised",
          "scale": 1.13,
          "say": "123장은 지난 강의 복사 오류예요!"
        },
        {
          "at": 20,
          "x": 1320,
          "y": 500,
          "action": "underline",
          "ux0": 1020,
          "uy0": 545,
          "ux1": 1620,
          "uy1": 545,
          "expr": "happy",
          "scale": 1.14,
          "say": "124장의 다섯 이름이 진짜 요약이에요"
        }
      ]
    },
    {
      "id": "L22",
      "short": "월요일 게스트",
      "room": "teal",
      "layout": "hero_quote",
      "heading": "월요일 카드는 읽지 않는다",
      "sub": "슬라이드 끝의 \"다음 월요일\" 터미널 벤치 게스트 예고 · 수업에서 읽지 않고 넘긴 장",
      "tag": "슬라이드 예고 메모",
      "quote": "강력한 자동 최적화 루프 앞에서도, 우리가 들고 나갈 것은 지표라는 고삐와 두 전략 선택표다.",
      "author": "다음 월요일 터미널 벤치 예고는 슬라이드에만 존재 (구두 미낭독)",
      "points": [
        "슬라이드 2의 터미널 벤치 공지와 같은 예고 카드",
        "읽지 않은 예고 대신 오늘 챙긴 지표 고삐·121/122 비교표를 책상 위에 남김",
        "이제 L09 최적화 3부작을 한 문장으로 닫는다"
      ],
      "bottomBar": "예고 카드는 조용히 뒤집어 두고, 지표 고삐와 전략 선택표를 손에 쥔다",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 440,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "게스트 카드는 읽지 않고 조용히 옆에!"
        },
        {
          "at": 18,
          "x": 1180,
          "y": 650,
          "action": "underline",
          "ux0": 760,
          "uy0": 695,
          "ux1": 1520,
          "uy1": 695,
          "expr": "happy",
          "scale": 1.13,
          "say": "지표 고삐와 전략 표를 챙겨요"
        }
      ]
    },
    {
      "id": "L23",
      "short": "한 줄 닫기",
      "room": "deep",
      "layout": "hero_quote",
      "heading": "한 줄로 닫기",
      "sub": "Stanford CS329Z L09 Optimization 3부작 완료",
      "tag": "Z27 마무리",
      "quote": "학생의 토큰에 교사 신호가 있고, 지표가 고삐.",
      "author": "내가 둔 수에 코치가 붙을 때 · L09 최적화 완료",
      "points": [
        "온폴리시 증류: 학생이 직접 둔 토큰마다 화이트박스 교사의 역 KL 밀집 신호",
        "Darwin Gödel Machine · Meta-Harness · autoresearch — 치팅을 막는 고삐는 지표",
        "맥락(121장) vs 가중치(122장) vs BetterTogether — 우리 조건에 대입해 선택"
      ],
      "bottomBar": "세 기둥에서 시작해 맥락·가중치·자기 개선 하네스까지 L09 최적화 전 구간 정리 완료",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 440,
          "action": "point",
          "expr": "happy",
          "scale": 1.14,
          "say": "내가 둔 수에 코치가 붙을 때!"
        },
        {
          "at": 18,
          "x": 1220,
          "y": 650,
          "action": "underline",
          "ux0": 760,
          "uy0": 695,
          "ux1": 1520,
          "uy1": 695,
          "expr": "excited",
          "scale": 1.14,
          "say": "L09 최적화 3부작 완주했어요!"
        }
      ]
    }
  ]
};
