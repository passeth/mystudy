window.CS329Z_SPEC = {
  "session": "Z26",
  "lectureBadge": "L09 · Optimization · Part 2",
  "title": "반성으로 고치고, 점수로 밀기",
  "subtitle": "MIPROv2 지시 제안·TextGrad·GEPA·에이전트 SFT·PPO vs GRPO·R1",
  "oneLine": "개발 집합은 빼고, 프론티어만 뽑고, 내어 주는 건 하나",
  "openingSay": "지시를 직접 지어 내고, 가중치 최적화 GRPO까지 가요!",
  "endcardSay": "다음 편에서는 내가 둔 수에 코치가 붙는 온폴리시 증류예요!",
  "openingHighlights": [
    "MIPROv2: 코드·학습 표본만 보고 지시 제안, 개발 집합은 자물쇠",
    "TextGrad와 GEPA: 미분 대신 글 반성, 파레토 프론티어와 병합",
    "SFT·FireAct에서 PPO(4모델)와 가치 상자를 없앤 GRPO·DeepSeek-R1까지"
  ],
  "scenes": [
    {
      "id": "L01",
      "short": "코드만 요약",
      "room": "deep",
      "layout": "code_steps",
      "heading": "코드만 읽고 쓴 요약",
      "sub": "MIPROv2 지시 제안 1단계: 데이터 폴더를 열기 전에 프로그램 코드만 보고 요약",
      "tag": "프로그램 인식",
      "code": [
        "def classify_iris(ptl_len, ptl_wid, sep_len, sep_wid):",
        "  # 코드에서만 나온 요약:",
        "  # 꽃잎과 꽃받침 치수로 세 종 중 하나를 분류",
        "  # 종 이름 인쇄 그대로: setosa, versicolour, virginica"
      ],
      "steps": [
        {
          "label": "코드 요약",
          "detail": "입력 인자와 시그니처만 읽고 작업 목적을 기술"
        },
        {
          "label": "원문 보존",
          "detail": "인쇄된 철자 versicolour를 임의로 고치지 않음"
        },
        {
          "label": "순서 원칙",
          "detail": "아직 데이터 폴더에는 손대지 않은 순수 코드 요약"
        }
      ],
      "bottomBar": "접지된(Grounded) 지시 제안은 먼저 프로그램 코드 구조를 정확히 요약하는 데서 출발한다",
      "dot": [
        {
          "at": 2,
          "x": 1220,
          "y": 420,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "코드만 읽고 요약 카드를 적어요!"
        },
        {
          "at": 18,
          "x": 1220,
          "y": 600,
          "action": "underline",
          "ux0": 960,
          "uy0": 645,
          "ux1": 1580,
          "uy1": 645,
          "expr": "curious",
          "scale": 1.13,
          "say": "versicolour 철자는 원문 그대로!"
        }
      ]
    },
    {
      "id": "L02",
      "short": "개발집합 금지",
      "room": "teal",
      "layout": "bridge_compare",
      "heading": "개발 집합은 폴더 밖에",
      "sub": "데이터 인식 요약은 오직 학습 표본만 보고 작성 · 개발 집합을 넣으면 부정행위",
      "tag": "데이터 인식",
      "left": {
        "title": "학습 표본 (열림)",
        "badge": "지시 제안 입력",
        "color": "#0A9396",
        "items": [
          "종이 셋(setosa·versicolor·virginica)",
          "꽃잎(petal)이 종을 잘 가름",
          "꽃받침(sepal) 경향은 상대적으로 약함"
        ]
      },
      "right": {
        "title": "개발 집합 (자물쇠)",
        "badge": "넣으면 부정행위",
        "color": "#F26430",
        "items": [
          "지시 제안 프롬프트에서 완전 배제",
          "오로지 후보 평가 채점용으로만 보관",
          "질문: \"Is this correct? Can I improve this?\""
        ]
      },
      "bridge": "학습 표본으로 요약하고, 개발 집합은 평가에만 남겨 둔다",
      "bottomBar": "지시 제안기에 개발 집합을 보여 주면 평가 누수(부정행위)가 된다",
      "dot": [
        {
          "at": 3,
          "x": 1320,
          "y": 460,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "개발 집합 넣으면 부정행위 도장!"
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
          "say": "꽃잎 치수가 종을 가르는 핵심!"
        }
      ]
    },
    {
      "id": "L03",
      "short": "인쇄된 틀림",
      "room": "ice",
      "layout": "data_table",
      "heading": "표의 네 줄, 인쇄된 틀림",
      "sub": "슬라이드 헤더 인쇄 \"Pedal Length / Width\" (발화는 petal) · 오류 흔적도 원문 그대로 확인",
      "tag": "원본 표·오류 흔적",
      "headers": [
        "Sepal L/W",
        "Pedal(petal) L/W",
        "정답 종",
        "실행 흔적 메모"
      ],
      "rows": [
        {
          "cells": [
            "5.1 / 3.5",
            "1.4 / 0.2",
            "Iris-setosa",
            "흔적 오류: versicolor로 오분류"
          ]
        },
        {
          "cells": [
            "6.3 / 2.3",
            "4.4 / 1.3",
            "Iris-versicolor",
            "학습 표본 행 2"
          ]
        },
        {
          "cells": [
            "5.4 / 3.7",
            "1.5 / 0.2",
            "Iris-setosa",
            "학습 표본 행 3"
          ]
        },
        {
          "cells": [
            "6.9 / 3.1",
            "5.1 / 2.3",
            "Iris-virginica",
            "흔적(5.1,1.8,5.9,3.0): verginica / virginia"
          ]
        }
      ],
      "highlightRow": 0,
      "bottomBar": "오류 흔적(versicolor 오분류, verginica·virginia 오타)을 고치지 않고 그대로 관찰한다",
      "dot": [
        {
          "at": 3,
          "x": 1260,
          "y": 390,
          "action": "point",
          "expr": "curious",
          "scale": 1.13,
          "say": "틀린 라벨에 산호 동그라미!"
        },
        {
          "at": 20,
          "x": 960,
          "y": 630,
          "action": "underline",
          "ux0": 520,
          "uy0": 675,
          "ux1": 1460,
          "uy1": 675,
          "expr": "focused",
          "scale": 1.13,
          "say": "Pedal·verginica 인쇄 오류 그대로 봐요"
        }
      ]
    },
    {
      "id": "L04",
      "short": "팁 네 장",
      "room": "slate",
      "layout": "cards_grid",
      "cols": 4,
      "heading": "팁 네 장, 오늘은 덜 필요",
      "sub": "지시 생성 시 한 번에 하나씩 넣던 팁 4종 · 당시의 방법이며 최신 모델엔 덜 필요",
      "tag": "제안 팁 4종",
      "cards": [
        {
          "badge": "팁 1",
          "title": "창의적으로",
          "color": "#3FA7D6",
          "points": [
            "표현 다양성 유도",
            "오늘은 효과 약함"
          ]
        },
        {
          "badge": "팁 2 · 주목",
          "title": "고위험(High Stakes)",
          "color": "#F26430",
          "points": [
            "\"멸종 위기 종을 구하려면 cm로 정확히 예측하라\"",
            "당시 높은 점수로 앞으로 나옴"
          ]
        },
        {
          "badge": "팁 3",
          "title": "페르소나",
          "color": "#0A9396",
          "points": [
            "식물학자 등 역할 부여",
            "최신 모델에선 덜 필요"
          ]
        },
        {
          "badge": "팁 4",
          "title": "짧고 분명하게",
          "color": "#2EC4B6",
          "points": [
            "평범한 단계별 종 맞추기",
            "군더더기 줄이기"
          ]
        }
      ],
      "bottomBar": "각주: 당시(2024) 모델에서 쓰던 팁 기법이며, 오늘날 모델에서는 필요성이 크게 줄었다",
      "dot": [
        {
          "at": 3,
          "x": 740,
          "y": 460,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "멸종 위기 종 고위험 팁이 튀어나와요!"
        },
        {
          "at": 20,
          "x": 1320,
          "y": 520,
          "action": "underline",
          "ux0": 980,
          "uy0": 565,
          "ux1": 1680,
          "uy1": 565,
          "expr": "think",
          "scale": 1.13,
          "say": "오늘날 모델엔 이런 팁이 덜 필요해요"
        }
      ]
    },
    {
      "id": "L05",
      "short": "균등 믿음",
      "room": "deep",
      "layout": "flow_pipeline",
      "heading": "믿음은 균등에서 시작",
      "sub": "MIPROv2 3단계: 지시 1..N × 데모 집합 1..N 조합에 대한 베이지안 탐색",
      "tag": "베이지안 탐색",
      "steps": [
        {
          "num": "1",
          "title": "초기 믿음: 모두 균등",
          "detail": "Instruction 1..N, Demo Set 1..N 확률 막대가 같은 높이로 출발"
        },
        {
          "num": "2",
          "title": "조합 샘플링",
          "detail": "예: Instruction 1 + Demo Set 2를 선택"
        },
        {
          "num": "3",
          "title": "프롬프트 조립·평가",
          "detail": "선택한 지시와 데모를 classify_iris 프롬프트에 꽂아 채점 후 믿음 갱신"
        }
      ],
      "bottomBar": "균등 사전 믿음에서 시작해 채점 결과로 유망한 지시×데모 조합에 확률을 모은다",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 450,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "처음엔 모든 후보 믿음이 같아요!"
        },
        {
          "at": 20,
          "x": 1380,
          "y": 490,
          "action": "underline",
          "ux0": 1080,
          "uy0": 535,
          "ux1": 1680,
          "uy1": 535,
          "expr": "focused",
          "scale": 1.13,
          "say": "Instruction 1 + Demo Set 2를 꽂아요"
        }
      ]
    },
    {
      "id": "L06",
      "short": "미니배치→하나",
      "room": "teal",
      "layout": "flow_pipeline",
      "heading": "미니배치 다음에 전체, 내어 주는 건 하나",
      "sub": "num_batches 간격으로 전체 평가 확인 · 최종 반환은 혼합물이 아닌 단일 최고 조합",
      "tag": "평가 스케줄·반환",
      "steps": [
        {
          "num": "1",
          "title": "미니배치 빠른 채점",
          "detail": "매 반복마다 작은 배치로 후보 성능을 저렴하게 추정"
        },
        {
          "num": "2",
          "title": "주기적 전체 평가",
          "detail": "하이퍼파라미터 num_batches마다 상위 후보를 전체 집합으로 재검증"
        },
        {
          "num": "3",
          "title": "단일 최고 카드 반환",
          "detail": "슬라이드 62 예: Instruction 3 + Demo Set 2 한 장만 봉투에 담아 반환"
        }
      ],
      "bottomBar": "비용을 아끼려 미니배치로 훑되, 전체 평가로 검증해 최종 조합 딱 하나만 내어 준다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "num_batches마다 전체 평가 스위치!"
        },
        {
          "at": 20,
          "x": 1420,
          "y": 490,
          "action": "underline",
          "ux0": 1120,
          "uy0": 535,
          "ux1": 1700,
          "uy1": 535,
          "expr": "happy",
          "scale": 1.14,
          "say": "최종 봉투엔 카드 딱 한 장만 넣어요"
        }
      ]
    },
    {
      "id": "L07",
      "short": "평범 vs 멸종",
      "room": "ice",
      "layout": "bridge_compare",
      "heading": "평범한 문장과 멸종 문장",
      "sub": "최종 비교: 같은 데모(petal 1.5/0.1, sepal 5.2/4.1 → setosa)에 두 지시를 저울질",
      "tag": "최종 지시 비교",
      "left": {
        "title": "평범한 지시 문장",
        "badge": "기준 문장",
        "color": "#8FA7B2",
        "items": [
          "\"Given the petal and sepal dimensions in cm, predict the iris species.\"",
          "깔끔하지만 기준선 점수에 머묾",
          "같은 setosa 데모 사용"
        ]
      },
      "right": {
        "title": "멸종 위기 고위험 지시",
        "badge": "선택됨 (틸 테두리)",
        "color": "#0A9396",
        "items": [
          "멸종 위기 종을 구하는 상황 프레이밍",
          "센티미터 단위 정밀 예측 강조",
          "저울에서 승리해 프롬프트 창으로 채택"
        ]
      },
      "bridge": "같은 데모라도 지시 문장 선택이 최종 점수를 갈랐다",
      "bottomBar": "지시와 데모를 함께 최적화하고 최종 1장을 확정하는 MIPROv2의 완결 예시",
      "dot": [
        {
          "at": 3,
          "x": 1320,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.14,
          "say": "멸종 위기 지시가 저울에서 이겼어요!"
        },
        {
          "at": 18,
          "x": 1320,
          "y": 600,
          "action": "underline",
          "ux0": 1020,
          "uy0": 645,
          "ux1": 1620,
          "uy1": 645,
          "expr": "focused",
          "scale": 1.13,
          "say": "최종 지시 한 장을 창에 밀어 넣어요"
        }
      ]
    },
    {
      "id": "L08",
      "short": "질문 네 개",
      "room": "slate",
      "layout": "cards_grid",
      "cols": 2,
      "heading": "질문 네 개",
      "sub": "수업 중 Q&A 4가지 — 특히 평가 점수만 볼 때 발생하는 보상 해킹 경고",
      "tag": "Q&A · 보상 해킹",
      "cards": [
        {
          "badge": "Q1 · 핵심 경고",
          "title": "추론 논리가 틀렸는데 답만 맞으면?",
          "color": "#F26430",
          "points": [
            "사람이 흔적을 검수할 필요가 있음",
            "평가 점수만 보면 보상 해킹이 실제로 발생"
          ]
        },
        {
          "badge": "Q2",
          "title": "최신 모델에도 효과가 있나?",
          "color": "#0A9396",
          "points": [
            "팁 트릭은 덜 필요해도 숨은 형식·규칙 맞춤은 여전히 유효"
          ]
        },
        {
          "badge": "Q3",
          "title": "후보 분포를 주나, 하나를 주나?",
          "color": "#3FA7D6",
          "points": [
            "분포가 아니라 최종 최고 프롬프트 하나를 반환"
          ]
        },
        {
          "badge": "Q4",
          "title": "멀티암드 밴딧과 같은가?",
          "color": "#2EC4B6",
          "points": [
            "탐색·활용 구조는 닮았으나 지시×데모 조합의 베이지안 최적화"
          ]
        }
      ],
      "bottomBar": "가장 굵은 밑줄: 평가 점수만 보고 자동으로 돌리면 보상 해킹이 실제로 일어난다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 420,
          "action": "underline",
          "ux0": 220,
          "uy0": 465,
          "ux1": 900,
          "uy1": 465,
          "expr": "surprised",
          "scale": 1.14,
          "say": "보상 해킹이 실제로 일어나요!"
        },
        {
          "at": 20,
          "x": 1360,
          "y": 620,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "추론 흔적도 꼭 들여다봐야 해요"
        }
      ]
    },
    {
      "id": "L09",
      "short": "TextGrad",
      "room": "deep",
      "layout": "flow_pipeline",
      "heading": "화살표는 글이다",
      "sub": "TextGrad (Yuksekgonul et al. 2024, arXiv 2406.07496) · 미분 대신 텍스트 반성 역전파",
      "tag": "TextGrad",
      "steps": [
        {
          "num": "1",
          "title": "호출·도구 사슬 실행",
          "detail": "다단계 LLM 프로그램과 도구를 순방향 실행"
        },
        {
          "num": "2",
          "title": "평가 손실 = 글 반성",
          "detail": "\"이 응답은 무엇으로 나아지나?\" 자연어 피드백 생성"
        },
        {
          "num": "3",
          "title": "텍스트 역전파",
          "detail": "미분도 임베딩 기울기도 아닌 문장 피드백을 이전 프롬프트로 전달"
        }
      ],
      "bottomBar": "TextGrad는 수치 미분이 아니라 \"평가 점수에 대한 언어 모델의 반성 문장\"을 뒤로 보낸다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "excited",
          "scale": 1.14,
          "say": "미분 기호가 아니라 말풍선이 뒤로 가요!"
        },
        {
          "at": 20,
          "x": 1380,
          "y": 500,
          "action": "underline",
          "ux0": 1080,
          "uy0": 545,
          "ux1": 1680,
          "uy1": 545,
          "expr": "focused",
          "scale": 1.13,
          "say": "글로 된 반성이 곧 기울기 역할!"
        }
      ]
    },
    {
      "id": "L10",
      "short": "GEPA 파레토",
      "room": "teal",
      "layout": "data_table",
      "heading": "피투가 피일을 밀어 낸다",
      "sub": "GEPA (Agrawal et al. 2026, arXiv 2507.19457, ICLR 2026 · DSPy 내장) · 파레토 지배",
      "tag": "GEPA · 파레토 프론티어",
      "headers": [
        "후보 프롬프트",
        "Task 1",
        "Task 2",
        "Task 3",
        "프론티어 유지"
      ],
      "rows": [
        {
          "cells": [
            "P0 (초기)",
            "실패",
            "실패",
            "실패",
            "탈락"
          ]
        },
        {
          "cells": [
            "P1",
            "실패",
            "성공",
            "실패",
            "P2에 지배되어 탈락"
          ]
        },
        {
          "cells": [
            "P2 (prompt 2)",
            "실패",
            "성공",
            "성공",
            "유지 (P1을 지배)"
          ]
        },
        {
          "cells": [
            "P3 (prompt 3)",
            "성공",
            "실패",
            "실패",
            "유지 (Task 1 강점)"
          ]
        }
      ],
      "highlightRow": 2,
      "bottomBar": "파레토 지배(음성 오인식 Dominic = dominant): P2가 P1을 완전히 덮으므로 P1은 풀에서 빠진다",
      "dot": [
        {
          "at": 3,
          "x": 1180,
          "y": 510,
          "action": "point",
          "expr": "happy",
          "scale": 1.14,
          "say": "P2가 Task 2·3을 다 먹어 P1을 밀어내요!"
        },
        {
          "at": 20,
          "x": 1180,
          "y": 610,
          "action": "underline",
          "ux0": 460,
          "uy0": 655,
          "ux1": 1580,
          "uy1": 655,
          "expr": "focused",
          "scale": 1.13,
          "say": "P3는 Task 1 유일 승자라 살아남아요"
        }
      ]
    },
    {
      "id": "L11",
      "short": "돌연변이·병합",
      "room": "ice",
      "layout": "bridge_compare",
      "heading": "돌연변이와 합치기",
      "sub": "GEPA가 새 후보를 만드는 두 손 — 미니배치 개선 시에만 전체 평가 진행",
      "tag": "GEPA 진화 연산",
      "left": {
        "title": "1. 반성 돌연변이",
        "badge": "P0 → P1, P2",
        "color": "#0A9396",
        "items": [
          "파레토 프론티어에서 후보 추출",
          "미니배치 실행 → 지표 μ로 피드백",
          "프롬프트 어디를 고칠지 반성 후 수정"
        ]
      },
      "right": {
        "title": "2. 시스템 인식 병합",
        "badge": "모듈 결합",
        "color": "#3FA7D6",
        "items": [
          "이메일 추출 프롬프트는 후보 2에서",
          "이모지 프롬프트는 후보 3에서 조합",
          "미니배치 개선 시 전체 평가, 아니면 버림"
        ]
      },
      "bridge": "반성으로 개별 모듈을 고치고, 강한 모듈끼리 병합해 합친다",
      "bottomBar": "각주: 원 도식 화살표는 P0→P1, P2 돌연변이만 그려져 있으며 병합 화살표는 별도 개념",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 450,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "지표 μ 피드백으로 반성 돌연변이!"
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
          "say": "모듈별 강점을 하나로 병합해요"
        }
      ]
    },
    {
      "id": "L12",
      "short": "PAPILLON 사례",
      "room": "slate",
      "layout": "flow_pipeline",
      "heading": "주민번호는 로컬에만",
      "sub": "PAPILLON (Siyan et al. 2025, arXiv 2410.17127) · 로컬·원격 프라이버시 위임 파이프라인",
      "tag": "GEPA 적용 사례",
      "steps": [
        {
          "num": "1",
          "title": "로컬: 프라이버시 요청 생성",
          "detail": "주민번호 등 사적 정보를 걸러 원격용 요청으로 변환 (GEPA 최적화 대상)"
        },
        {
          "num": "2",
          "title": "원격: 일반 추론 수행",
          "detail": "Prompt 2는 원격 모델 영역 — 최적화하지 않고 그대로 사용"
        },
        {
          "num": "3",
          "title": "로컬: 최종 답변 재작성",
          "detail": "원격 응답과 로컬 사적 맥락을 합쳐 사용자에게 응답"
        }
      ],
      "bottomBar": "GEPA 진화 방향(정성): 개인정보 탐지·출력 분리·유형 금지·근거 엄격화 (기준 문장은 GEPA 논문 기준)",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.14,
          "say": "주민번호 카드는 로컬 칸에 꽉 붙잡아요!"
        },
        {
          "at": 20,
          "x": 960,
          "y": 510,
          "action": "underline",
          "ux0": 660,
          "uy0": 555,
          "ux1": 1260,
          "uy1": 555,
          "expr": "curious",
          "scale": 1.13,
          "say": "원격 Prompt 2는 건드리지 않아요"
        }
      ]
    },
    {
      "id": "L13",
      "short": "작은 파레토 풀",
      "room": "deep",
      "layout": "bridge_compare",
      "heading": "풀은 과제 수만큼",
      "sub": "일반 유전 알고리즘(~100개 집단)과 달리 GEPA는 파레토로 작은 풀 유지",
      "tag": "GEPA 효율성",
      "left": {
        "title": "일반 유전 알고리즘",
        "badge": "집단 ~100개",
        "color": "#8FA7B2",
        "items": [
          "보통 백 개 근처의 거대한 집단 유지",
          "평가 호출 비용이 기하급수적",
          "수업에서 미다룬 이름 하나: OptoPrime"
        ]
      },
      "right": {
        "title": "GEPA 파레토 풀",
        "badge": "작고 정예화된 풀",
        "color": "#0A9396",
        "items": [
          "평가 과제 수와 파레토 지배로 풀 축소",
          "살아남은 핵심 후보만 집중 탐색",
          "실무에서 여전히 자주 쓰이는 방법"
        ]
      },
      "bridge": "큰 집단 대신 파레토 정예 풀로 탐색 효율을 끌어올린다",
      "bottomBar": "벤치마크 수치 격자는 원문 빈칸 — 핵심은 작은 풀과 실무 활용도",
      "dot": [
        {
          "at": 3,
          "x": 1320,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "파레토로 작은 정예 풀만 유지해요!"
        },
        {
          "at": 18,
          "x": 560,
          "y": 520,
          "action": "underline",
          "ux0": 260,
          "uy0": 565,
          "ux1": 860,
          "uy1": 565,
          "expr": "think",
          "scale": 1.13,
          "say": "일반 유전 알고리즘 100개보다 훨씬 가벼워요"
        }
      ]
    },
    {
      "id": "L14",
      "short": "가중치 SFT",
      "room": "teal",
      "layout": "flow_pipeline",
      "heading": "맞는 토큰만 일",
      "sub": "여기서부터 가중치 최적화 · FLAN (arXiv 2210.11416) · 교차 엔트로피 지도 미세조정(SFT)",
      "tag": "가중치 최적화 · SFT",
      "steps": [
        {
          "num": "1",
          "title": "질문·정답 쌍 입력",
          "detail": "예: \"질소의 끓는점은?\" → 원하는 정답 토큰 시퀀스"
        },
        {
          "num": "2",
          "title": "원-핫 타깃 벡터",
          "detail": "어휘 중 데이터에 있는 정답 토큰만 1, 나머지 토큰은 전부 0"
        },
        {
          "num": "3",
          "title": "음의 로그확률 최소화",
          "detail": "정답 토큰 로그확률에 마이너스를 붙여 낮을수록 좋게 학습 (강의 2 연결)"
        }
      ],
      "bottomBar": "SFT의 본질: 원하는 답의 토큰 확률을 1로 밀어 올리는 교차 엔트로피 학습",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.14,
          "say": "맞는 토큰만 1, 나머지는 다 0!"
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
          "expr": "happy",
          "scale": 1.13,
          "say": "부호를 뒤집어 손실을 줄여요"
        }
      ]
    },
    {
      "id": "L15",
      "short": "에이전트 SFT",
      "room": "ice",
      "layout": "flow_pipeline",
      "heading": "교사가 푼 궤적",
      "sub": "에이전트 SFT · 여러 환경에서 교사 모델이 성공한 궤적만 추려 학생 가중치 갱신",
      "tag": "거절 샘플링 SFT",
      "steps": [
        {
          "num": "1",
          "title": "교사 에이전트 실행",
          "detail": "여러 환경에서 강한 교사 모델이 과제를 수행"
        },
        {
          "num": "2",
          "title": "검증 후 거절 추출",
          "detail": "테스트를 통과한 성공 궤적만 선별하고 실패는 폐기"
        },
        {
          "num": "3",
          "title": "학생 가중치 미세조정",
          "detail": "선별된 성공 궤적으로 학생 모델의 SFT 학습 수행"
        }
      ],
      "bottomBar": "성공한 교사 실행 궤적만 걸러내는 Rejection Sampling SFT가 에이전트 미세조정의 기본",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "검증을 통과한 성공 궤적만 남기고,"
        },
        {
          "at": 18,
          "x": 1420,
          "y": 490,
          "action": "underline",
          "ux0": 1120,
          "uy0": 535,
          "ux1": 1700,
          "uy1": 535,
          "expr": "focused",
          "scale": 1.13,
          "say": "학생 책상으로 밀어 가중치를 갱신해요"
        }
      ]
    },
    {
      "id": "L16",
      "short": "48바이트·교사거리",
      "room": "slate",
      "layout": "bridge_compare",
      "heading": "사십팔 바이트, 그리고 너무 먼 교사",
      "sub": "OpenThoughts Agent (Raoof et al. 2026, arXiv 2606.24855 인쇄 그대로) · 교사-학생 격차",
      "tag": "교사 선택 주의",
      "left": {
        "title": "교사 궤적 예시 (48바이트)",
        "badge": "터미널 과제",
        "color": "#0A9396",
        "items": [
          "현재 디렉터리 .example.com 파일(대소문자 무시, beta 제외)",
          "stdout·stderr 모두 캡처 후 명령·검증",
          "정확히 48바이트 확인 뒤 완료 선언"
        ]
      },
      "right": {
        "title": "너무 먼 교사의 함정",
        "badge": "핵심 교훈",
        "color": "#F26430",
        "items": [
          "최고 성능 모델이 항상 최고 교사는 아님",
          "교사 추론이 학생과 너무 멀면 못 배움",
          "학생이 따라 할 수 있는 거리의 교사가 유리"
        ]
      },
      "bridge": "학생이 소화할 수 있는 궤적을 만드는 교사가 최고의 교사",
      "bottomBar": "차트 축·크기 숫자는 원문 빈칸 · 핵심 교훈은 \"최고 모델 ≠ 최고 교사\"",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "48바이트 검증까지 깔끔한 교사 궤적!"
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
          "expr": "surprised",
          "scale": 1.14,
          "say": "하지만 교사가 너무 멀면 학생이 못 배워요!"
        }
      ]
    },
    {
      "id": "L17",
      "short": "FireAct 증류",
      "room": "deep",
      "layout": "flow_pipeline",
      "heading": "흔적만 있으면 되는 증류",
      "sub": "FireAct (Chen et al. 2023, arXiv 2310.05915) · 하드 증류(교사 궤적만으로 미세조정)",
      "tag": "FireAct · 하드 증류",
      "steps": [
        {
          "num": "1",
          "title": "세 전략 궤적 혼합",
          "detail": "GPT-4 교사로 CoT · ReAct · Reflection 실행 궤적 생성"
        },
        {
          "num": "2",
          "title": "오답 궤적 폐기",
          "detail": "틀린 궤적은 버리고 성공 흔적만 학습 풀에 보존"
        },
        {
          "num": "3",
          "title": "Llama2-13B 미세조정",
          "detail": "미세조정된 Llama2-13B가 프롬프트만 준 GPT-3.5를 능가"
        }
      ],
      "bottomBar": "교사 로그확률 없이도 성공 흔적(하드 증류)만으로 작은 학생이 더 큰 프롬프트 모델을 이긴다",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "CoT·ReAct·Reflection 셋을 섞어요!"
        },
        {
          "at": 20,
          "x": 1420,
          "y": 490,
          "action": "underline",
          "ux0": 1120,
          "uy0": 535,
          "ux1": 1700,
          "uy1": 535,
          "expr": "excited",
          "scale": 1.14,
          "say": "Llama2-13B가 GPT-3.5를 넘겼어요!"
        }
      ]
    },
    {
      "id": "L18",
      "short": "강화학습 롤아웃",
      "room": "teal",
      "layout": "flow_pipeline",
      "heading": "학생을 굴리고, 그룹으로 센다",
      "sub": "강화학습(RL) 전환: 교사 대신 학생 스스로 같은 과제를 여러 번 굴려 보상을 얻는다",
      "tag": "에이전트 RL 구조",
      "steps": [
        {
          "num": "1",
          "title": "학생 다중 롤아웃",
          "detail": "같은 과제를 여러 번 실행해 한 그룹(여러 샘플) 구성 · 배치에 다수 그룹"
        },
        {
          "num": "2",
          "title": "객관적 보상 판정",
          "detail": "코딩은 단위 테스트 통과 · 기대 파일이 있으면 정확 일치"
        },
        {
          "num": "3",
          "title": "LLM 심판 주의",
          "detail": "LLM 심판은 명확한 보상 할당 기준이 있을 때만 제한적으로 사용"
        }
      ],
      "bottomBar": "SFT는 교사가 풀고, RL은 학생이 직접 여러 번 부딪혀 테스트 보상을 받는다",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "이제 학생을 직접 여러 번 굴려요!"
        },
        {
          "at": 20,
          "x": 960,
          "y": 500,
          "action": "underline",
          "ux0": 660,
          "uy0": 545,
          "ux1": 1260,
          "uy1": 545,
          "expr": "happy",
          "scale": 1.13,
          "say": "단위 테스트가 가장 깔끔한 보상이에요"
        }
      ]
    },
    {
      "id": "L19",
      "short": "PPO 아픈 점 3",
      "room": "ice",
      "layout": "cards_grid",
      "cols": 2,
      "heading": "상자 넷, 아픈 점 셋",
      "sub": "DeepSeekMath (Shao et al., arXiv 2402.03300 · \"10쪽쯤에 묻힘\")에서 짚은 PPO의 부담",
      "tag": "PPO의 한계",
      "cards": [
        {
          "badge": "메모리 상자 넷",
          "title": "정책 · 기준 · 보상 · 가치",
          "color": "#F26430",
          "points": [
            "메모리에 거대 모델 4개를 동시에 상주",
            "가치(Value) 모델이 정책만큼 커서 메모리 압박 극심"
          ]
        },
        {
          "badge": "아픈 점 셋",
          "title": "무거운 학습과 토큰 연산",
          "color": "#0A9396",
          "points": [
            "① 메모리에 모델 4개 적재",
            "② 매 단계 모델 2개(정책+가치) 동시 학습",
            "③ 토큰마다 KL·가치·GAE 등 비싼 단계 반복"
          ]
        }
      ],
      "bottomBar": "출력 끝에만 보상이 나오는데 토큰마다 가치 모델을 학습하는 PPO는 너무 무겁다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 460,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "모델 넷을 메모리에 다 올려야 해요!"
        },
        {
          "at": 20,
          "x": 1360,
          "y": 520,
          "action": "underline",
          "ux0": 1020,
          "uy0": 565,
          "ux1": 1700,
          "uy1": 565,
          "expr": "think",
          "scale": 1.13,
          "say": "가치 모델이 선반을 휘게 만들어요"
        }
      ]
    },
    {
      "id": "L20",
      "short": "GRPO 그룹표준편차",
      "room": "slate",
      "layout": "bridge_compare",
      "heading": "그룹의 표준편차",
      "sub": "GRPO: 가치(Value) 모델을 완전히 없애고, 그룹 내 상대 점수로 어드밴티지 계산",
      "tag": "GRPO 핵심",
      "left": {
        "title": "가치 상자 삭제 (X)",
        "badge": "메모리·학습 경량화",
        "color": "#0A9396",
        "items": [
          "메모리엔 정책+기준만 (보상은 테스트 가능)",
          "학습 모델은 정책 딱 하나",
          "토큰 단위 연산은 KL만 남음"
        ]
      },
      "right": {
        "title": "그룹 상대 어드밴티지",
        "badge": "(보상 - 평균) / 표준편차",
        "color": "#3FA7D6",
        "items": [
          "한 프롬프트에서 출력 여러 개 생성",
          "그룹 평균보다 높으면 +, 낮으면 -",
          "전부 0점이면 어드밴티지도 0 (학습 신호 없음)"
        ]
      },
      "bridge": "가치 모델 대신 \"같은 문제 그룹의 평균과 표준편차\"가 기준선",
      "bottomBar": "그룹 전체가 다 틀리거나 다 맞으면 어드밴티지가 0이 되어 학습이 멈춘다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 450,
          "action": "point",
          "expr": "excited",
          "scale": 1.14,
          "say": "가치 상자를 선반에서 들어내 없애요!"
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
          "scale": 1.13,
          "say": "전부 0이면 어드밴티지도 0이에요"
        }
      ]
    },
    {
      "id": "L21",
      "short": "비 1·클립·KL",
      "room": "deep",
      "layout": "cards_grid",
      "cols": 4,
      "heading": "비 일과, 클립과 케이엘",
      "sub": "GRPO 목적 함수를 수식 기호 대신 4개 조각의 직관으로 분해",
      "tag": "GRPO 목적 함수",
      "cards": [
        {
          "badge": "조각 1",
          "title": "프롬프트·그룹 기댓값",
          "color": "#3FA7D6",
          "points": [
            "문제마다 뽑은 그룹 출력 전체의 평균"
          ]
        },
        {
          "badge": "조각 2",
          "title": "중요도 비 × 어드밴티지",
          "color": "#0A9396",
          "points": [
            "비 1.0 = 이전과 동일",
            ">1 더 흔해짐 · <1 덜 흔해짐"
          ]
        },
        {
          "badge": "조각 3",
          "title": "클립(Clip)",
          "color": "#F26430",
          "points": [
            "한 번에 너무 멀리 간 토큰 확률을 집게로 제한"
          ]
        },
        {
          "badge": "조각 4",
          "title": "KL 페널티",
          "color": "#2EC4B6",
          "points": [
            "기준 모델에서 너무 벗어나지 않게 붙잡음"
          ]
        }
      ],
      "bottomBar": "수식은 복잡해 보여도 \"좋았던 답 확률은 올리되, 클립과 KL로 과속을 막는다\"는 4조각",
      "dot": [
        {
          "at": 3,
          "x": 760,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "비 1.0이 저울의 수평선이에요!"
        },
        {
          "at": 20,
          "x": 1200,
          "y": 480,
          "action": "underline",
          "ux0": 1000,
          "uy0": 525,
          "ux1": 1420,
          "uy1": 525,
          "expr": "happy",
          "scale": 1.13,
          "say": "클립이 너무 멀리 간 토큰을 집게로 잡아요"
        }
      ]
    },
    {
      "id": "L22",
      "short": "DeepSeek-R1",
      "room": "teal",
      "layout": "flow_pipeline",
      "heading": "알엘만으로 나온 추론",
      "sub": "DeepSeek-R1 (arXiv 2501.12948) · R1-Zero에서 콜드스타트 SFT+RL 반복으로 R1 완성",
      "tag": "DeepSeek-R1 경로",
      "steps": [
        {
          "num": "1",
          "title": "Base → 순수 RL → R1-Zero",
          "detail": "SFT 없이 강화학습만으로 스스로 긴 추론 패턴 출현"
        },
        {
          "num": "2",
          "title": "콜드스타트 SFT",
          "detail": "깔끔한 추론 프롬프트·데이터를 뽑아 가독성과 형식 정리"
        },
        {
          "num": "3",
          "title": "SFT + RL 반복 → R1",
          "detail": "실무는 보통 SFT 다음 RL · 프론티어는 교사가 없어 RL 필수"
        }
      ],
      "bottomBar": "실무 격언: RL이 더 못하면 SFT부터 — 단, 최전선(프론티어) 모델은 교사가 없어 RL이 필수",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 450,
          "action": "point",
          "expr": "excited",
          "scale": 1.14,
          "say": "RL만으로 R1-Zero 추론이 나왔어요!"
        },
        {
          "at": 20,
          "x": 1420,
          "y": 490,
          "action": "underline",
          "ux0": 1120,
          "uy0": 535,
          "ux1": 1700,
          "uy1": 535,
          "expr": "focused",
          "scale": 1.13,
          "say": "실무는 보통 SFT 다음 RL 순서예요"
        }
      ]
    },
    {
      "id": "L23",
      "short": "현장 메모 3",
      "room": "ice",
      "layout": "bubbles_checklist",
      "heading": "개발 집합과 하나",
      "sub": "Z26을 현장에 옮길 때 절대 놓치지 말아야 할 핵심 메모 3가지",
      "tag": "현장 메모 셋",
      "bubbles": [
        {
          "speaker": "메모 1",
          "text": "\"지시 제안 프롬프트에는 개발 집합을 절대 넣지 않는다.\""
        },
        {
          "speaker": "메모 2",
          "text": "\"파레토에 지지 않는 정예 프롬프트만 풀에 남기고, 내어 주는 건 하나.\""
        }
      ],
      "checklist": [
        "평가 점수만 보고 돌리면 보상 해킹이 나므로 실행 흔적을 직접 점검한다",
        "가중치 RL에서는 가치 상자를 없앤 GRPO 그룹 평균선으로 메모리 부담을 줄인다",
        "최고 모델이 항상 최고 교사는 아니다 — 학생과 너무 먼 궤적은 피한다"
      ],
      "bottomBar": "개발 집합 격리 · 파레토 정예 풀 · 단일 반환 · 가치 모델 없는 GRPO",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 430,
          "action": "point",
          "expr": "focused",
          "scale": 1.14,
          "say": "개발 집합 폴더는 다시 문 밖에!"
        },
        {
          "at": 18,
          "x": 1260,
          "y": 580,
          "action": "underline",
          "ux0": 980,
          "uy0": 625,
          "ux1": 1560,
          "uy1": 625,
          "expr": "happy",
          "scale": 1.13,
          "say": "메모 세 개 모두 체크 완료!"
        }
      ]
    },
    {
      "id": "L24",
      "short": "다음은 내 수",
      "room": "deep",
      "layout": "hero_quote",
      "heading": "다음 편은 내 수",
      "sub": "Stanford CS329Z L09 Part 2 마무리 · 다음 편(Z27)은 온폴리시 증류와 자기 개선 하네스",
      "tag": "Z26 마무리",
      "quote": "개발 집합은 빼고, 프론티어만 뽑고, 내어 주는 건 하나.",
      "author": "반성으로 고치고, 점수로 밀기 → 다음 편은 체스판 옆 코치(온폴리시 증류)",
      "points": [
        "MIPROv2·TextGrad·GEPA로 프롬프트와 모듈을 반성·파레토 탐색으로 개선",
        "에이전트 SFT·FireAct에서 가치 모델 없는 GRPO와 DeepSeek-R1까지",
        "다음 편: 학생이 직접 둔 수에 토큰마다 교사가 코칭하는 온폴리시 증류"
      ],
      "bottomBar": "이제 빈 체스판을 다음 편으로 밀어 온폴리시 증류와 전략 선택을 마무리한다",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 440,
          "action": "point",
          "expr": "happy",
          "scale": 1.14,
          "say": "지시 한 장 딱 들고 마무리!"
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
          "say": "다음 편 체스 코칭에서 만나요!"
        }
      ]
    }
  ]
};
