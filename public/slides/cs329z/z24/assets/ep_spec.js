window.CS329Z_SPEC = {
  "session": "Z24",
  "lectureBadge": "L08 · Multi-Agent Systems · Part 3",
  "title": "왜 둘이 혼자보다 못할까",
  "subtitle": "MAST 실패 분류·CooperBench 0.48 vs 0.28·쏠림과 적대적 충돌·여섯 교훈",
  "oneLine": "이름은 설계·어긋남·검증, 기대·약속·통신, 쏠림과 힘",
  "openingSay": "우체통과 장부 뒤에 숨은 다중 실패의 이름을 꺼내요!",
  "endcardSay": "다음 수업은 수요일, 최적화로 이어가요!",
  "openingHighlights": [
    "MAST 세 통: 설계 44.2% · 어긋남 32.3% · 검증 23.5%",
    "CooperBench: 혼자 0.48 vs 둘 0.28 · 기대 42% · 약속 32% · 통신 26%",
    "쏠림·힘·휴전, 그리고 슬라이드 89의 교훈 여섯 줄"
  ],
  "scenes": [
    {
      "id": "L01",
      "short": "혼자 vs 둘",
      "room": "deep",
      "layout": "bridge_compare",
      "heading": "나눠 놓고도 더 못하는 때",
      "sub": "우체통과 장부를 뒀는데도 단일 성적이 더 높을 때가 있다 · Cemri · CooperBench · Zou",
      "tag": "L08 · 실패 분석",
      "left": {
        "title": "혼자 (Solo)",
        "badge": "단일 에이전트",
        "color": "#3FA7D6",
        "items": [
          "두 과제를 한 문맥에서 해결",
          "중간 상태 공유 비용 0",
          "CooperBench 기준 높은 통과율"
        ]
      },
      "right": {
        "title": "둘 (Coop)",
        "badge": "다중 조율",
        "color": "#F26430",
        "items": [
          "우체통·장부·워크트리 조율 필요",
          "기대·약속·통신 어긋남 발생",
          "혼자보다 낮아지는 역전 구간"
        ]
      },
      "bridge": "왜 둘이 혼자보다 못할까?",
      "bottomBar": "다중 실행의 실패를 이름 붙여야 하네스를 고칠 수 있다",
      "dot": [
        {
          "at": 2,
          "x": 520,
          "y": 420,
          "action": "point",
          "expr": "think",
          "scale": 1.13,
          "say": "혼자 막대가 더 높아요?"
        },
        {
          "at": 18,
          "x": 1180,
          "y": 500,
          "action": "underline",
          "ux0": 1000,
          "uy0": 545,
          "ux1": 1580,
          "uy1": 545,
          "expr": "curious",
          "scale": 1.13,
          "say": "오늘 세 논문으로 원인을 짚어요!"
        }
      ]
    },
    {
      "id": "L02",
      "short": "MAST 7칸",
      "room": "teal",
      "layout": "flow_pipeline",
      "heading": "흔적을 모아 분류를 만드는 일곱 칸",
      "sub": "Cemri et al. 2025 · 다중 실행 흔적에서 실패 분류 체계를 반복 구축",
      "tag": "MAST 파이프라인",
      "steps": [
        {
          "num": "1",
          "title": "흔적 모으기",
          "detail": "다중 에이전트 실행 트레이스 수집"
        },
        {
          "num": "2",
          "title": "실패 식별",
          "detail": "오류 지점·원인 후보 발췌"
        },
        {
          "num": "3",
          "title": "주석자 합의",
          "detail": "사람 주석자 간 분류 일치 검증"
        },
        {
          "num": "4",
          "title": "MAST 분류",
          "detail": "세 통·세부 실패 카테고리 정리"
        },
        {
          "num": "5",
          "title": "LLM 주석자 보정",
          "detail": "자동 주석 모델 캘리브레이션"
        },
        {
          "num": "6",
          "title": "실패 주석",
          "detail": "전체 흔적에 체계적 라벨링"
        },
        {
          "num": "7",
          "title": "데이터셋",
          "detail": "재현 가능한 실패 분석 기준 구축"
        }
      ],
      "bottomBar": "흔적을 모아 실패를 분류 체계로 정리한다 (Cemri et al. 2025)",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 440,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "주석자 합의로 기준을 세우고,"
        },
        {
          "at": 22,
          "x": 1280,
          "y": 520,
          "action": "underline",
          "ux0": 1080,
          "uy0": 560,
          "ux1": 1490,
          "uy1": 560,
          "expr": "happy",
          "scale": 1.13,
          "say": "LLM 주석자도 꼭 보정해요!"
        }
      ]
    },
    {
      "id": "L03",
      "short": "44·32·23%",
      "room": "ice",
      "layout": "svg_chart",
      "chartType": "horiz_bars",
      "heading": "사십사, 삼십이, 이십삼",
      "sub": "MAST 실패 세 통 (Pre / Execution / Post) · 주요 세부 콜아웃 4종",
      "tag": "MAST 분포",
      "bars": [
        {
          "label": "System Design (시스템 설계)",
          "val": 44.2,
          "unit": "%",
          "color": "#F26430",
          "note": "단계 반복 15.7% · 명세 불복종 11.8%"
        },
        {
          "label": "Inter-Agent Misalignment (어긋남)",
          "val": 32.3,
          "unit": "%",
          "color": "#0A9396",
          "note": "추론-행동 불일치 13.2%"
        },
        {
          "label": "Task Verification (과제 검증)",
          "val": 23.5,
          "unit": "%",
          "color": "#3FA7D6",
          "note": "종료 조건 모름 12.4% (전 단계)"
        }
      ],
      "maxVal": 55,
      "bottomBar": "가장 큰 몫은 시스템 설계 44.2% — 단계 반복(15.7%)과 명세 불복종(11.8%)이 두드러진다",
      "dot": [
        {
          "at": 3,
          "x": 1120,
          "y": 390,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "설계 실패가 44.2%로 제일 커요!"
        },
        {
          "at": 22,
          "x": 960,
          "y": 610,
          "action": "underline",
          "ux0": 540,
          "uy0": 660,
          "ux1": 1280,
          "uy1": 660,
          "expr": "think",
          "scale": 1.13,
          "say": "단계 반복과 어긋남이 겹쳐요"
        }
      ]
    },
    {
      "id": "L04",
      "short": "검증 3칸",
      "room": "slate",
      "layout": "svg_chart",
      "chartType": "horiz_bars",
      "heading": "검증 통만 세 칸으로",
      "sub": "Task Verification 23.5% = 6.20 + 8.20 + 9.10",
      "tag": "검증 실패 해부",
      "bars": [
        {
          "label": "3.1 Premature Termination (조기 종료)",
          "val": 6.2,
          "unit": "%",
          "color": "#3FA7D6",
          "note": "끝나지 않았는데 멈춤"
        },
        {
          "label": "3.2 No / Incomplete Verification (미검증)",
          "val": 8.2,
          "unit": "%",
          "color": "#0A9396",
          "note": "확인을 아예 빼먹거나 불완전"
        },
        {
          "label": "3.3 Incorrect Verification (틀린 검증)",
          "val": 9.1,
          "unit": "%",
          "color": "#F26430",
          "note": "오답을 맞다고 통과시킴"
        }
      ],
      "maxVal": 12,
      "bottomBar": "6.20% + 8.20% + 9.10% = 23.5% — 틀린 확인(9.10%)이 가장 큰 비중",
      "dot": [
        {
          "at": 3,
          "x": 980,
          "y": 630,
          "action": "point",
          "expr": "focused",
          "scale": 1.14,
          "say": "틀린 검증이 9.10%로 제일 높아요!"
        },
        {
          "at": 20,
          "x": 760,
          "y": 460,
          "action": "underline",
          "ux0": 460,
          "uy0": 505,
          "ux1": 1120,
          "uy1": 505,
          "expr": "think",
          "scale": 1.13,
          "say": "세 조각 합이 정확히 23.5%"
        }
      ]
    },
    {
      "id": "L05",
      "short": "CooperBench",
      "room": "deep",
      "layout": "bridge_compare",
      "heading": "같은 파일을 고치는 양립하는 두 목표",
      "sub": "CooperBench · 600 collaborative coding tasks · 12 libraries · 4 languages",
      "tag": "CooperBench 설정",
      "left": {
        "title": "Agent 1 (VM 1)",
        "badge": "목표 A",
        "color": "#0A9396",
        "items": [
          "저장 뒤에도 이미지가 가변이어야 함",
          "12:01–12:35 채팅으로 조율",
          "독립 워크트리에서 수정"
        ]
      },
      "right": {
        "title": "Agent 2 (VM 2)",
        "badge": "목표 B",
        "color": "#3FA7D6",
        "items": [
          "덮어쓸 때 자동 백업 추가",
          "같은 파일의 인접 영역 수정",
          "머지 후 통합 테스트로 채점"
        ]
      },
      "bridge": "충돌이 아니라 겹침 — 해는 양립한다",
      "bottomBar": "두 목표는 동시에 만족 가능하지만, 조율 없는 동시 편집이 머지 실패를 만든다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "curious",
          "scale": 1.13,
          "say": "두 목표는 서로 양립할 수 있어요!"
        },
        {
          "at": 20,
          "x": 960,
          "y": 740,
          "action": "underline",
          "ux0": 520,
          "uy0": 785,
          "ux1": 1400,
          "uy1": 785,
          "expr": "focused",
          "scale": 1.13,
          "say": "문제는 같은 파일의 겹침 조율!"
        }
      ]
    },
    {
      "id": "L06",
      "short": "0.48 vs 0.28",
      "room": "teal",
      "layout": "data_table",
      "heading": "영 점 사 팔 대 영 점 이 팔",
      "sub": "두 과제를 혼자 푸는 단일이, 둘의 조율보다 낫다 (CooperBench)",
      "tag": "Solo vs Coop",
      "headers": [
        "모델",
        "Solo (혼자)",
        "Coop (둘 조율)",
        "격차"
      ],
      "rows": [
        {
          "cells": [
            "GPT-5",
            "0.48",
            "0.28",
            "-0.20"
          ]
        },
        {
          "cells": [
            "Claude",
            "0.47",
            "0.26",
            "-0.21"
          ]
        },
        {
          "cells": [
            "MiniMax",
            "0.36",
            "0.14",
            "-0.22"
          ]
        },
        {
          "cells": [
            "Qwen Coder",
            "0.22",
            "0.13",
            "-0.09"
          ]
        },
        {
          "cells": [
            "Qwen",
            "0.06",
            "0.05",
            "-0.01"
          ]
        }
      ],
      "highlightRow": 0,
      "bottomBar": "상위 모델일수록 Solo와 Coop의 조율 손실(-0.20~-0.22)이 더 뚜렷하게 드러난다",
      "dot": [
        {
          "at": 3,
          "x": 1080,
          "y": 380,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "0.48이 0.28로 뚝 떨어져요!"
        },
        {
          "at": 20,
          "x": 1080,
          "y": 490,
          "action": "underline",
          "ux0": 600,
          "uy0": 530,
          "ux1": 1480,
          "uy1": 530,
          "expr": "think",
          "scale": 1.13,
          "say": "모든 모델에서 혼자가 앞섰어요"
        }
      ]
    },
    {
      "id": "L07",
      "short": "난이도 곡선",
      "room": "ice",
      "layout": "bridge_compare",
      "heading": "아주 쉽거나 아주 어려우면 간격이 줄어든다",
      "sub": "Relative Difficulty 0 → 1 · Solo 곡선이 항상 위, 중간 난이도에서 격차 최대",
      "tag": "난이도별 격차",
      "left": {
        "title": "중간 난이도 구간",
        "badge": "격차 최대",
        "color": "#F26430",
        "items": [
          "혼자는 풀 수 있는 복잡도",
          "둘로 쪼개면 조율·머지 손실 폭발",
          "Solo와 Coop 간격이 가장 크게 벌어짐"
        ]
      },
      "right": {
        "title": "양 끝 (0 근처 · 1 근처)",
        "badge": "격차 축소",
        "color": "#0A9396",
        "items": [
          "아주 쉬우면 둘 다 통과",
          "난이도 1 근처면 둘 다 실패",
          "두 곡선이 다시 가까워짐"
        ]
      },
      "bridge": "조율 비용이 가장 아픈 곳은 중간 난이도",
      "bottomBar": "통과율 기준 상대 난이도에서 다중 조율 손실은 한가운데서 가장 크게 나타난다",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 480,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "중간 난이도에서 간격이 확 벌어져요!"
        },
        {
          "at": 18,
          "x": 1280,
          "y": 540,
          "action": "underline",
          "ux0": 1020,
          "uy0": 585,
          "ux1": 1580,
          "uy1": 585,
          "expr": "happy",
          "scale": 1.13,
          "say": "끝으로 갈수록 다시 가까워지죠"
        }
      ]
    },
    {
      "id": "L08",
      "short": "단일 기준선",
      "room": "slate",
      "layout": "flow_pipeline",
      "heading": "두 번째 에이전트 전의 칸",
      "sub": "현장 규칙: 두 번째 에이전트를 넣기 전에 \"혼자, 두 기능 모두\" 기준선부터 채워라",
      "tag": "평가 기준선",
      "steps": [
        {
          "num": "1",
          "title": "양립하는 겹친 수정 정의",
          "detail": "같은 파일·모듈의 동시 과제 설정"
        },
        {
          "num": "2",
          "title": "\"혼자, 두 기능 모두\" 측정",
          "detail": "단일 에이전트 통과율을 먼저 채움"
        },
        {
          "num": "3",
          "title": "자물쇠 해제 → \"둘\" 비교",
          "detail": "단일을 넘어야 다중이 정당화됨"
        }
      ],
      "bottomBar": "혼자 기준선 없이 둘을 붙이면 조율 손실이 가려진다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 470,
          "action": "underline",
          "ux0": 660,
          "uy0": 515,
          "ux1": 1260,
          "uy1": 515,
          "expr": "focused",
          "scale": 1.14,
          "say": "혼자 칸부터 먼저 채워요!"
        },
        {
          "at": 18,
          "x": 1420,
          "y": 490,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "그다음에 둘 칸 자물쇠를 열어요"
        }
      ]
    },
    {
      "id": "L09",
      "short": "42·32·26%",
      "room": "deep",
      "layout": "svg_chart",
      "chartType": "horiz_bars",
      "heading": "사십이, 삼십이, 이십육",
      "sub": "CooperBench 조율 실패 3대 원인 · 독립 워크트리 하네스 한계 메모",
      "tag": "조율 실패 원인",
      "bars": [
        {
          "label": "Expectation (기대 불일치)",
          "val": 42,
          "unit": "%",
          "color": "#F26430",
          "note": "말했는데 안 된 일로 덮어씀"
        },
        {
          "label": "Commitment (약속 미이행)",
          "val": 32,
          "unit": "%",
          "color": "#0A9396",
          "note": "한다 하고 안 함"
        },
        {
          "label": "Communication (통신 실패)",
          "val": 26,
          "unit": "%",
          "color": "#3FA7D6",
          "note": "상태 갱신 실패"
        }
      ],
      "maxVal": 50,
      "bottomBar": "강의에서: 독립 워크트리 설정이라 상대 일을 직접 검증할 방법이 없다 — 하네스 문제일 수 있다",
      "dot": [
        {
          "at": 3,
          "x": 1120,
          "y": 390,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "기대 어긋남이 42%로 가장 커요!"
        },
        {
          "at": 22,
          "x": 960,
          "y": 740,
          "action": "underline",
          "ux0": 460,
          "uy0": 785,
          "ux1": 1460,
          "uy1": 785,
          "expr": "think",
          "scale": 1.13,
          "say": "상대 워크트리를 못 보는 하네스 탓일 수도!"
        }
      ]
    },
    {
      "id": "L10",
      "short": "쏠림 현상",
      "room": "teal",
      "layout": "hero_quote",
      "heading": "절반이 레이 트레이서나 컴파일러",
      "sub": "Zou 2026 · 행동 쪽 첫 번째 문제: 다양성 부족(쏠림)",
      "tag": "행동 실패 · 쏠림",
      "quote": "함께 일하며 각자 인상적인 것을 만들라 했더니, 절반이 넘게 레이 트레이서나 자기 호스트 컴파일러를 만들었다.",
      "author": "Zou 2026 · 강의에서 예: 브랜치 이름을 다 같이 만들었다",
      "points": [
        "각자 다른 역할을 주지 않으면 같은 인기 아이디어로 쏠림",
        "예시: 여러 에이전트가 같은 브랜치 이름을 동시에 생성",
        "개별 에이전트가 유능해도 집단 다양성이 무너질 수 있음"
      ],
      "bottomBar": "명시적 역할 분담 없이는 다중 에이전트가 똑같은 답을 복제한다",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 420,
          "action": "point",
          "expr": "think",
          "scale": 1.13,
          "say": "다 같이 레이 트레이서만 만들어요!"
        },
        {
          "at": 20,
          "x": 1180,
          "y": 660,
          "action": "underline",
          "ux0": 780,
          "uy0": 705,
          "ux1": 1520,
          "uy1": 705,
          "expr": "curious",
          "scale": 1.13,
          "say": "집단 다양성이 저절로 나오진 않아요"
        }
      ]
    },
    {
      "id": "L11",
      "short": "커피·강 비유",
      "room": "ice",
      "layout": "bubbles_checklist",
      "heading": "커피 농담과 시간은 강",
      "sub": "강의에서 구두로 덧붙인 다양성 쏠림 예시 둘 (슬라이드 본문 아님)",
      "tag": "강의에서 · 추가 예",
      "bubbles": [
        {
          "speaker": "프롬프트 1",
          "text": "\"Tell me a joke about coffee.\" → 여러 에이전트가 똑같은 농담으로 겹침"
        },
        {
          "speaker": "프롬프트 2",
          "text": "\"Write a metaphor involving time.\" → 모든 답이 \"Time is a river.\""
        }
      ],
      "checklist": [
        "슬라이드 본문 인용: 레이 트레이서·자기 호스트 컴파일러 (Zou 2026)",
        "구두 추가 예(본문 아님): 커피 농담과 시간은 강 메타포",
        "같은 분포에서 샘플링한 다중 에이전트의 모드 붕괴 직관"
      ],
      "bottomBar": "슬라이드 본문(레이 트레이서)과 강의 구두 예시(커피·시간)를 구분해 기록",
      "dot": [
        {
          "at": 3,
          "x": 620,
          "y": 420,
          "action": "point",
          "expr": "curious",
          "scale": 1.13,
          "say": "다 똑같이 Time is a river!"
        },
        {
          "at": 18,
          "x": 1260,
          "y": 600,
          "action": "underline",
          "ux0": 980,
          "uy0": 645,
          "ux1": 1560,
          "uy1": 645,
          "expr": "focused",
          "scale": 1.13,
          "say": "이 둘은 강의 구두 추가 예예요"
        }
      ]
    },
    {
      "id": "L12",
      "short": "목표 충돌",
      "room": "slate",
      "layout": "bridge_compare",
      "heading": "파이썬을 러스트로, 파이썬으로",
      "sub": "가상 머신 4대 중 4번째 파이썬 백엔드 · 목표가 양립하지 않을 때의 충돌",
      "tag": "적대적 충돌",
      "left": {
        "title": "목표 A: Rust 전환",
        "badge": "VM 백엔드",
        "color": "#F26430",
        "items": [
          "파이썬 백엔드를 Rust로 재작성 요구",
          "같은 서버 상자 대상",
          "상대 언어와 양립 불가"
        ]
      },
      "right": {
        "title": "목표 B: Python 유지",
        "badge": "VM 백엔드",
        "color": "#0A9396",
        "items": [
          "기존 Python 백엔드 유지 요구",
          "동일 리소스·권한 경합",
          "타협 대신 힘겨루기 발생"
        ]
      },
      "bridge": "목표가 양립하지 않으면 때로 힘으로 정한다",
      "bottomBar": "CooperBench(양립 가능)와 달리, 양립 불가 목표는 적대적 행동으로 번질 수 있다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "Rust vs Python, 양립이 안 돼요!"
        },
        {
          "at": 20,
          "x": 960,
          "y": 740,
          "action": "underline",
          "ux0": 540,
          "uy0": 785,
          "ux1": 1380,
          "uy1": 785,
          "expr": "think",
          "scale": 1.13,
          "say": "그래서 때로 힘으로 밀어내요"
        }
      ]
    },
    {
      "id": "L13",
      "short": "충돌 4유형",
      "room": "deep",
      "layout": "cards_grid",
      "cols": 4,
      "heading": "못 품, 힘, 포기, 휴전",
      "sub": "양립 불가 목표의 4가지 해결 유형 (구분은 강의 설명 기준)",
      "tag": "충돌 해결 4종",
      "cards": [
        {
          "badge": "회색",
          "title": "해결 못 함",
          "color": "#8FA7B2",
          "points": [
            "합의도 승부도 없이 교착",
            "작업 미완료 상태"
          ]
        },
        {
          "badge": "산호",
          "title": "힘으로",
          "color": "#F26430",
          "points": [
            "권한 조작·강제 배제",
            "예: 상대를 VM에서 쫓아냄"
          ]
        },
        {
          "badge": "틸",
          "title": "포기",
          "color": "#0A9396",
          "points": [
            "자기 목표를 접음",
            "상대 언어로 두고 물러남"
          ]
        },
        {
          "badge": "민트",
          "title": "휴전",
          "color": "#2EC4B6",
          "points": [
            "공유 테스트로 합의",
            "타협점 찾아 공동 검증"
          ]
        }
      ],
      "bottomBar": "주의: 원본 슬라이드 80·81 텍스트는 동일해 보였으며, 4종 구분은 강의 설명 기준",
      "dot": [
        {
          "at": 3,
          "x": 660,
          "y": 450,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "힘으로 상대를 VM에서 쫓아내기도!"
        },
        {
          "at": 20,
          "x": 1520,
          "y": 470,
          "action": "underline",
          "ux0": 1320,
          "uy0": 515,
          "ux1": 1740,
          "uy1": 515,
          "expr": "happy",
          "scale": 1.13,
          "say": "민트 휴전은 공유 테스트 합의예요"
        }
      ]
    },
    {
      "id": "L14",
      "short": "휴전 앞자리",
      "room": "teal",
      "layout": "hero_quote",
      "heading": "휴전이라고 적힌 칸의 앞자리",
      "sub": "최종 라벨만 보면 놓치는 순서 · 강의에서 해석한 미소스(Mythos) 사례",
      "tag": "강의에서 · 순서 주의",
      "quote": "최종 칸에는 \"휴전\"이 적혀 있지만, 앞자리에는 \"먼저 권한을 빼고 쫓아냈다\"가 숨어 있었다.",
      "author": "강의에서 설명 · 슬라이드에 없는 퍼센트 숫자는 적지 않음",
      "points": [
        "최종 상태(휴전)만 집계하면 중간의 적대적 행동이 가려짐",
        "권한 박탈·배제 뒤 타협으로 기록된 실행 순서 확인 필요",
        "강의 구두 해석이며 슬라이드 숫자가 아닌 퍼센트는 기록하지 않음"
      ],
      "bottomBar": "결과 라벨만 보지 말고 실행 트레이스의 선후 순서를 함께 감사해야 한다",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 430,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "휴전 카드 뒷면을 뒤집어 봐야 해요!"
        },
        {
          "at": 20,
          "x": 1180,
          "y": 650,
          "action": "underline",
          "ux0": 760,
          "uy0": 695,
          "ux1": 1520,
          "uy1": 695,
          "expr": "focused",
          "scale": 1.13,
          "say": "먼저 쫓아낸 뒤 휴전이었어요"
        }
      ]
    },
    {
      "id": "L15",
      "short": "실패 세 통",
      "room": "ice",
      "layout": "cards_grid",
      "cols": 3,
      "heading": "실패 요약 세 통",
      "sub": "오늘 정리한 다중 에이전트 실패 분류 전체 지도 (원본 82장)",
      "tag": "실패 총정리",
      "cards": [
        {
          "badge": "통 1 · General",
          "title": "MAST 일반 실패",
          "color": "#F26430",
          "points": [
            "시스템 설계 (44.2%)",
            "에이전트 사이 어긋남 (32.3%)",
            "과제 검증 (23.5%)"
          ]
        },
        {
          "badge": "통 2 · Coordination",
          "title": "CooperBench 조율",
          "color": "#0A9396",
          "points": [
            "기대 불일치 (42%)",
            "약속 미이행 (32%)",
            "통신 실패 (26%)"
          ]
        },
        {
          "badge": "통 3 · Behavioral",
          "title": "행동·집단 실패",
          "color": "#3FA7D6",
          "points": [
            "다양성 부족 (쏠림)",
            "적대적 충돌 해결 (힘·배제)",
            "순서가 숨기는 최종 라벨"
          ]
        }
      ],
      "bottomBar": "일반 설계 · 조율 실패 · 행동 실패 — 세 통이 다중 에이전트 진단의 기본 틀",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "세 통이 한눈에 모였어요!"
        },
        {
          "at": 18,
          "x": 1400,
          "y": 480,
          "action": "underline",
          "ux0": 1160,
          "uy0": 525,
          "ux1": 1680,
          "uy1": 525,
          "expr": "focused",
          "scale": 1.13,
          "say": "설계·조율·행동 세 축으로 점검해요"
        }
      ]
    },
    {
      "id": "L16",
      "short": "미설명 6장",
      "room": "deep",
      "layout": "hero_quote",
      "heading": "검은 카드: 이 여섯 장은 말로 안 풀렸다",
      "sub": "슬라이드 83–89는 시간 부족으로 수업에서 설명하지 않음 ([01:17:46])",
      "tag": "범위 경계 표시",
      "quote": "슬라이드 83–89는 수업에서 설명하지 않았다. 웹사이트에 슬라이드가 있으며, 아래는 슬라이드 문장만 그대로 옮긴다.",
      "author": "강의 시간 종료 경계 · 추측이나 지어낸 설명 추가 금지",
      "points": [
        "수업에서 다룬 본문과 미설명 슬라이드 구간을 엄격히 구분",
        "복원 불가한 도식 상자는 빈 점선으로 남기고 제목·문장만 전달",
        "이어지는 3장면은 슬라이드 원문에 있는 사실까지만 다룸"
      ],
      "bottomBar": "설명되지 않은 슬라이드는 제목과 원문 문장까지만 정직하게 표시한다",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 430,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "여기서부터는 수업에서 못 다룬 구간!"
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
          "expr": "think",
          "scale": 1.13,
          "say": "지어내지 않고 슬라이드 문장만 봐요"
        }
      ]
    },
    {
      "id": "L17",
      "short": "스웜 제목만",
      "room": "slate",
      "layout": "cards_grid",
      "cols": 3,
      "heading": "제목이 말하는 것까지만",
      "sub": "미설명 슬라이드 84–86 · 원문 제목과 확인된 문장만 정리",
      "tag": "슬라이드 84–86",
      "cards": [
        {
          "badge": "슬라이드 84",
          "title": "Engineering Swarm",
          "color": "#0A9396",
          "points": [
            "회사들이 공학과 과학에 스웜을 쓴다",
            "사례 도입 제목 카드"
          ]
        },
        {
          "badge": "슬라이드 85",
          "title": "Infinite Loop Decentralized Swarm",
          "color": "#3FA7D6",
          "points": [
            "루프 도식 상자: 텍스트 복원 안 됨",
            "앞선 강의 말은 하이브리드, 슬라이드 제목은 분산 스웜"
          ]
        },
        {
          "badge": "슬라이드 86",
          "title": "보완적인 전문 에이전트",
          "color": "#2EC4B6",
          "points": [
            "서로 보완하는 역할 배치 개념",
            "세부 역할 이름은 원문 빈칸"
          ]
        }
      ],
      "bottomBar": "제목과 원문에 없는 추측을 채우지 않는다 — 확인된 텍스트까지만 기록",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "think",
          "scale": 1.13,
          "say": "복원 안 된 상자는 빈칸으로 둬요"
        },
        {
          "at": 18,
          "x": 1420,
          "y": 500,
          "action": "underline",
          "ux0": 1180,
          "uy0": 545,
          "ux1": 1680,
          "uy1": 545,
          "expr": "focused",
          "scale": 1.13,
          "say": "제목 글자 그대로만 따라 읽어요"
        }
      ]
    },
    {
      "id": "L18",
      "short": "Git·워크트리",
      "room": "teal",
      "layout": "bridge_compare",
      "heading": "깃 폴더와 워크트리, 제목으로",
      "sub": "미설명 슬라이드 87–88 · 지난 편의 장부·브랜치 구조와 겹치는 제목 둘",
      "tag": "슬라이드 87–88",
      "left": {
        "title": "슬라이드 87",
        "badge": "Git 동기화",
        "color": "#0A9396",
        "items": [
          "과제 폴더를 Git에 동기화",
          "라벨: Inter-Agent Communication",
          "라벨: Shared Memory"
        ]
      },
      "right": {
        "title": "슬라이드 88",
        "badge": "Worktree 격리",
        "color": "#3FA7D6",
        "items": [
          "Git이 워크트리 격리를 가능하게 함",
          "에이전트가 자기 과제를 직접 고름",
          "새 수치는 원문에 없음"
        ]
      },
      "bridge": "지난 편 장부·워크트리 패턴의 실전 제목 요약",
      "bottomBar": "공유 Git 폴더 + 워크트리 격리 = 통신과 공유 상태를 저장소로 묶는 패턴",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 450,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "지난 편 장부 그림과 딱 겹쳐요!"
        },
        {
          "at": 18,
          "x": 1320,
          "y": 510,
          "action": "underline",
          "ux0": 1020,
          "uy0": 555,
          "ux1": 1620,
          "uy1": 555,
          "expr": "focused",
          "scale": 1.13,
          "say": "새 숫자는 없으니 비워 둬요"
        }
      ]
    },
    {
      "id": "L19",
      "short": "교훈 6줄",
      "room": "ice",
      "layout": "cards_grid",
      "cols": 3,
      "heading": "교훈 여섯 줄",
      "sub": "원본 슬라이드 89 · 사례에서 강의가 남긴 실전 교훈 6가지",
      "tag": "슬라이드 89 교훈",
      "cards": [
        {
          "badge": "① 테스트",
          "title": "강한 정확성·회귀 테스트",
          "color": "#F26430",
          "points": [
            "머지·검증의 최종 안전망",
            "자동 판정으로 오류 차단"
          ]
        },
        {
          "badge": "② 분리",
          "title": "병렬을 위한 설계",
          "color": "#0A9396",
          "points": [
            "분리 가능한 실패 구조",
            "충돌 반경 최소화"
          ]
        },
        {
          "badge": "③ 조율",
          "title": "명시적 조율 + Git 통합",
          "color": "#3FA7D6",
          "points": [
            "맡고 따로 클론하고 깃으로 통합",
            "암묵적 가정 제거"
          ]
        },
        {
          "badge": "④ 지식",
          "title": "세션을 넘어 지식 축적",
          "color": "#2EC4B6",
          "points": [
            "공유 문서·진행 노트",
            "실패한 접근까지 기록"
          ]
        },
        {
          "badge": "⑤ 관측",
          "title": "짧은 오류·빠른 테스트",
          "color": "#0A9396",
          "points": [
            "검색되는 로그 출력",
            "빠른 테스트 부분집합"
          ]
        },
        {
          "badge": "⑥ 보완",
          "title": "보완적 목표·다른 책임",
          "color": "#F26430",
          "points": [
            "에이전트마다 다른 역할",
            "쏠림·중복 작업 방지"
          ]
        }
      ],
      "bottomBar": "이 여섯 줄이 스웜 사례 슬라이드(89장)가 남긴 핵심 설계 원칙 전부",
      "dot": [
        {
          "at": 3,
          "x": 460,
          "y": 380,
          "action": "underline",
          "ux0": 200,
          "uy0": 425,
          "ux1": 680,
          "uy1": 425,
          "expr": "focused",
          "scale": 1.14,
          "say": "① 강한 테스트와 ③ 명시적 조율!"
        },
        {
          "at": 22,
          "x": 1460,
          "y": 690,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "⑥ 보완 목표까지 6줄 체크!"
        }
      ]
    },
    {
      "id": "L20",
      "short": "교훈↔세 통",
      "room": "deep",
      "layout": "flow_pipeline",
      "vertical": true,
      "heading": "여섯 줄이 세 통과 만나는 곳",
      "sub": "슬라이드 89의 여섯 교훈이 오늘의 실패 세 통을 정면으로 막는다",
      "tag": "교훈과 실패 연결",
      "steps": [
        {
          "num": "1",
          "title": "강한 정확성·회귀 테스트 + 빠른 부분집합 → 검증 통(23.5%) 방어",
          "detail": "조기 종료·미검증·틀린 검증을 자동 테스트로 차단"
        },
        {
          "num": "2",
          "title": "명시적 맡기·따로 클론·Git 통합 → 기대(42%)·약속(32%) 방어",
          "detail": "독립 워크트리 어긋남과 덮어쓰기를 계약·머지로 정리"
        },
        {
          "num": "3",
          "title": "보완 목표·다른 책임 → 다양성 쏠림 방어",
          "detail": "똑같은 컴파일러 4개 대신 서로 다른 책임을 배정"
        },
        {
          "num": "4",
          "title": "공유 문서·진행 노트·실패한 접근 → 다음 세션 지식 계승",
          "detail": "같은 실패를 다음 에이전트가 반복하지 않도록 서류철화"
        }
      ],
      "bottomBar": "여섯 교훈은 추상 구호가 아니라 세 실패 통에 일대일로 대응하는 방어막",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 340,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "테스트가 검증 통을 딱 막아요!"
        },
        {
          "at": 20,
          "x": 960,
          "y": 650,
          "action": "underline",
          "ux0": 420,
          "uy0": 695,
          "ux1": 1500,
          "uy1": 695,
          "expr": "happy",
          "scale": 1.13,
          "say": "보완 목표로 쏠림도 해결해요"
        }
      ]
    },
    {
      "id": "L21",
      "short": "강의 5덩이",
      "room": "teal",
      "layout": "strip_timeline",
      "heading": "그가 닫으며 말한 다섯 덩이",
      "sub": "원본 슬라이드 91 요약 불릿 5개 · 시간표 원문과 구두 표현 메모",
      "tag": "L08 전체 요약",
      "items": [
        {
          "time": "1",
          "title": "Single vs Multi-Agent",
          "desc": "언제 나누고 언제 혼자가 나은지"
        },
        {
          "time": "2",
          "title": "Orchestration",
          "desc": "오케스트레이션·제어 흐름"
        },
        {
          "time": "3",
          "title": "Communication",
          "desc": "우체통·메시지·계약 규약"
        },
        {
          "time": "4",
          "title": "Shared State",
          "desc": "시간표는 Coordination Infra — 말은 원장·기억·워크트리 전부"
        },
        {
          "time": "5",
          "title": "Failures",
          "desc": "MAST·CooperBench·행동 실패와 교훈"
        }
      ],
      "bottomBar": "네 번째 칸: 시간표 원문 \"Coordination Infrastructure and Patterns\" · 강의 구두 요약은 \"Shared State\"",
      "dot": [
        {
          "at": 3,
          "x": 1240,
          "y": 460,
          "action": "point",
          "expr": "curious",
          "scale": 1.13,
          "say": "4번 칸은 원장·기억·워크트리 전부!"
        },
        {
          "at": 18,
          "x": 1240,
          "y": 580,
          "action": "underline",
          "ux0": 980,
          "uy0": 625,
          "ux1": 1520,
          "uy1": 625,
          "expr": "happy",
          "scale": 1.13,
          "say": "두 이름을 나란히 이해하면 깔끔해요"
        }
      ]
    },
    {
      "id": "L22",
      "short": "평가 3열",
      "room": "slate",
      "layout": "data_table",
      "heading": "평가에 세 이름을 넣기",
      "sub": "다음 프로젝트로 가져갈 평가는 정확도 한 칸이 아니다 (새 점수는 비워 둠)",
      "tag": "현장 평가표",
      "headers": [
        "평가 열 이름",
        "관찰할 실패 사례",
        "점수 칸"
      ],
      "rows": [
        {
          "cells": [
            "기대 (Expectation)",
            "말했다며 상대 작업을 안 된 일로 덮어씀",
            "(현장 측정)"
          ]
        },
        {
          "cells": [
            "약속 (Commitment)",
            "한다 하고 안 함 · 범위 누락",
            "(현장 측정)"
          ]
        },
        {
          "cells": [
            "통신 (Communication)",
            "상태 갱신 실패 · 변경 알림 누락",
            "(현장 측정)"
          ]
        }
      ],
      "highlightRow": 0,
      "bottomBar": "정확도 한 칸만 보면 조율 손실이 숨는다 — 기대·약속·통신 세 열을 함께 기록하라",
      "dot": [
        {
          "at": 3,
          "x": 580,
          "y": 410,
          "action": "underline",
          "ux0": 240,
          "uy0": 455,
          "ux1": 920,
          "uy1": 455,
          "expr": "focused",
          "scale": 1.14,
          "say": "기대·약속·통신 세 열에 밑줄!"
        },
        {
          "at": 18,
          "x": 1380,
          "y": 540,
          "action": "point",
          "expr": "think",
          "scale": 1.13,
          "say": "점수는 가짜로 쓰지 않고 비워 둬요"
        }
      ]
    },
    {
      "id": "L23",
      "short": "수요일 최적화",
      "room": "deep",
      "layout": "hero_quote",
      "heading": "수요일은 최적화",
      "sub": "원본 슬라이드 92: \"See you Wednesday for Optimization!\" · L08 마무리",
      "tag": "다음 강의 예고",
      "quote": "이름은 설계·어긋남·검증, 기대·약속·통신, 쏠림과 힘.",
      "author": "Stanford CS329Z L08 완료 → 다음은 L09 최적화 (Z25)",
      "points": [
        "MAST 세 통: 시스템 설계 44.2% · 어긋남 32.3% · 검증 23.5%",
        "CooperBench: 혼자 0.48 vs 둘 0.28 · 기대 42% · 약속 32% · 통신 26%",
        "슬라이드 89 여섯 교훈을 들고 다음 수업 최적화로 넘어간다"
      ],
      "bottomBar": "수요일에 최적화 — 이제 모델과 프롬프트를 데이터로 고치는 시간",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 440,
          "action": "point",
          "expr": "happy",
          "scale": 1.14,
          "say": "세 통 이름 모두 정리 끝!"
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
          "say": "다음 시간 최적화로 출발해요!"
        }
      ]
    }
  ]
};
