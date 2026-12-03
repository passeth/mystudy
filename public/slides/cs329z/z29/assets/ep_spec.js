window.CS329Z_SPEC = {
  "session": "Z29",
  "lectureBadge": "L10 · Evaluations & Terminal-Bench · Part 2",
  "title": "고양이 발가락 열여덟 개는 시험이 아니다",
  "subtitle": "터미널 벤치 과제 해부·Harbor 폴더 구조·채점기 3종·보상 해킹 격리",
  "oneLine": "과제는 폴더이고, 채점은 결과이며, 채점기는 격리된다",
  "openingSay": "이제 진짜 에이전트 시험지, 터미널 과제 폴더를 열어 봐요!",
  "endcardSay": "다음 편에서는 점수 한 칸을 열어 영수증을 확인해요!",
  "openingHighlights": [
    "단일 턴 퀴즈(고양이 발가락 18개) vs 환경·궤적 에이전트 평가",
    "Harbor 폴더 단위: instruction.md · Dockerfile · solve.sh · test.sh",
    "거짓 양성·거짓 음성, 3종 채점기, 그리고 에이전트 컨테이너 파괴 격리"
  ],
  "scenes": [
    {
      "id": "L01",
      "short": "과제 폴더 열기",
      "room": "deep",
      "layout": "flow_pipeline",
      "heading": "문제지 한 장이 폴더라면",
      "sub": "지난 편 비어 있던 Evaluator 명찰을 채우는 실제 단위 — \"과제 폴더\"",
      "tag": "L10 · 과제 폴더",
      "steps": [
        {
          "num": "1",
          "title": "지시 (Instruction)",
          "detail": "에이전트가 무엇을 달성해야 하는지 명세"
        },
        {
          "num": "2",
          "title": "환경 (Environment)",
          "detail": "파일·도구·프로세스가 담긴 재현 가능 컨테이너"
        },
        {
          "num": "3",
          "title": "테스트 (Tests)",
          "detail": "종료 후 환경 상태를 검증하는 채점 스크립트"
        }
      ],
      "bottomBar": "에이전트 시험지는 질문 1줄이 아니라 지시·환경·테스트 3칸이 묶인 폴더다",
      "dot": [
        {
          "at": 2,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "curious",
          "scale": 1.13,
          "say": "문제지가 종이가 아니라 폴더예요!"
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
          "scale": 1.14,
          "say": "지시·환경·테스트 세 칸으로 열려요"
        }
      ]
    },
    {
      "id": "L02",
      "short": "왜 터미널인가",
      "room": "teal",
      "layout": "bridge_compare",
      "heading": "콘솔 대신 쪽지",
      "sub": "원본 31장 · 왜 GUI 콘솔 대신 터미널(CLI)이 에이전트 평가의 공통 분모인가",
      "tag": "강의에서 · 터미널",
      "left": {
        "title": "웹 콘솔 GUI",
        "badge": "클릭·버튼 의존",
        "color": "#8FA7B2",
        "items": [
          "수많은 화면과 메뉴·버튼 클릭 필요",
          "UI 레이아웃이 바뀌면 쉽게 깨짐",
          "재현과 자동 채점이 번거로움"
        ]
      },
      "right": {
        "title": "터미널 CLI 명령",
        "badge": "텍스트 인터페이스",
        "color": "#0A9396",
        "items": [
          "예: aws ec2 run-instances",
          "컴퓨터의 거의 모든 작업을 텍스트로 제어",
          "LLM 에이전트에게 가장 자연스럽고 재현 가능한 인터페이스"
        ]
      },
      "bridge": "터미널은 컴퓨터 위의 거의 모든 실무로 통하는 범용 텍스트 관문",
      "bottomBar": "GUI 클릭 대신 터미널 명령으로 추상화하면 재현성·표현력·채점 자동화가 동시에 열린다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 460,
          "action": "point",
          "expr": "think",
          "scale": 1.13,
          "say": "GUI 버튼에선 자꾸 길을 잃어요!"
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
          "say": "터미널 명령 블록은 깔끔하게 재현돼요"
        }
      ]
    },
    {
      "id": "L03",
      "short": "규모 표제 4개",
      "room": "ice",
      "layout": "cards_grid",
      "cols": 4,
      "heading": "표제 네 개만 빠르게",
      "sub": "Terminal-Bench 생태계 규모 표제 4장 · 히트맵 세부 셀 대신 확인된 숫자만",
      "tag": "Terminal-Bench 규모",
      "cards": [
        {
          "badge": "모델 채택",
          "title": "64 model cards",
          "color": "#0A9396",
          "points": [
            "헤드라인·모델 카드·시스템 카드 등재"
          ]
        },
        {
          "badge": "기여자",
          "title": "171 contributors",
          "color": "#3FA7D6",
          "points": [
            "커뮤니티 기반 실무 과제 구축"
          ]
        },
        {
          "badge": "오픈소스",
          "title": "1k+ GitHub",
          "color": "#2EC4B6",
          "points": [
            "공개 저장소와 재현 가능한 과제"
          ]
        },
        {
          "badge": "커뮤니티",
          "title": "5k+ Discord",
          "color": "#F26430",
          "points": [
            "핵심 채널 이름: Harbor"
          ]
        }
      ],
      "bottomBar": "표제 4개로 보는 채택 규모 — 그리고 다음 생태계 채널의 이름 Harbor에 밑줄",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "64개 모델 카드와 171명 기여자!"
        },
        {
          "at": 18,
          "x": 1520,
          "y": 500,
          "action": "underline",
          "ux0": 1320,
          "uy0": 545,
          "ux1": 1740,
          "uy1": 545,
          "expr": "focused",
          "scale": 1.14,
          "say": "Discord의 Harbor 채널을 기억하세요!"
        }
      ]
    },
    {
      "id": "L04",
      "short": "runs vs downloads",
      "room": "slate",
      "layout": "bridge_compare",
      "heading": "배지와 축이 다른 말",
      "sub": "성급하게 숫자를 베끼지 않는 검수 태도 — 배지 \"runs\" vs 세로축 \"downloads\"",
      "tag": "데이터 검수 주의",
      "left": {
        "title": "상단 배지 표기",
        "badge": "runs",
        "color": "#3FA7D6",
        "items": [
          "차트 위 배지에는 \"runs\"로 표시",
          "실행 횟수 의미의 라벨"
        ]
      },
      "right": {
        "title": "세로축 제목 표기",
        "badge": "downloads",
        "color": "#F26430",
        "items": [
          "같은 차트 세로축은 \"downloads\"",
          "두 지표는 같지 않으므로 하나로 단정 안 함",
          "흐린 끝점 자릿수는 억지로 읽지 않음"
        ]
      },
      "bridge": "라벨이 어긋난 차트 끝점은 추측해 읽지 않고 \"하나로 고르지 않음\"으로 표시",
      "bottomBar": "차트 수치가 커 보일수록 축 제목과 배지가 일치하는지 먼저 확인하는 습관이 중요하다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "curious",
          "scale": 1.14,
          "say": "배지는 runs인데 축은 downloads예요!"
        },
        {
          "at": 18,
          "x": 960,
          "y": 740,
          "action": "underline",
          "ux0": 460,
          "uy0": 785,
          "ux1": 1460,
          "uy1": 785,
          "expr": "focused",
          "scale": 1.13,
          "say": "모호한 끝점 자릿수는 억지로 안 읽어요"
        }
      ]
    },
    {
      "id": "L05",
      "short": "2025-01-17 첫 커밋",
      "room": "deep",
      "layout": "strip_timeline",
      "heading": "일월 십칠 일의 첫 커밋",
      "sub": "작은 시작에서 생태계로 — 2025-01-17 첫 커밋부터 2026-10-26 강의일까지",
      "tag": "프로젝트 타임라인",
      "items": [
        {
          "time": "2025-01-17",
          "title": "첫 커밋 (alexgshaw)",
          "desc": "Terminal-Bench 첫 저장소 커밋 시작"
        },
        {
          "time": "2025년 2월",
          "title": "연구 프리뷰 로그인",
          "desc": "초기 에이전트 모델로 직접 시험 시작"
        },
        {
          "time": "2026-10-26",
          "title": "오늘의 강의일",
          "desc": "64개 모델 카드와 Harbor로 확장된 현재"
        }
      ],
      "bottomBar": "로그인 화면 캡처·단체 사진 없이 확인된 날짜와 커밋 타임라인만 정리",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "2025년 1월 17일 첫 커밋에 핀!"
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
          "expr": "focused",
          "scale": 1.13,
          "say": "불과 2년 만에 표준 생태계가 됐어요"
        }
      ]
    },
    {
      "id": "L06",
      "short": "CAD 브래킷 9검사",
      "room": "teal",
      "layout": "cards_grid",
      "cols": 3,
      "heading": "도면을 주면 물체가 나와야 한다",
      "sub": "원본 38장 · 실제 터미널 과제 해부: 치수 도면 → STEP 3D 파일 생성 + 9가지 기하 검사",
      "tag": "과제 해부 3덩이",
      "cards": [
        {
          "badge": "1 · Instruction",
          "title": "지시 문장",
          "color": "#3FA7D6",
          "points": [
            "\"도면을 보고 STEP 파일을 만들어라\"",
            "치수가 있는 브래킷 도면 제공"
          ]
        },
        {
          "badge": "2 · Environment",
          "title": "Dockerfile",
          "color": "#0A9396",
          "points": [
            "CAD·기하 계산 패키지 구비",
            "재현 가능한 동일 실행 환경"
          ]
        },
        {
          "badge": "3 · Verifier (9종)",
          "title": "9가지 기하 검사 도장",
          "color": "#F26430",
          "points": [
            "유효·방수(watertight)·부피·곡면·관성",
            "볼록 껍질(2종)·위상·평균 곡률"
          ]
        }
      ],
      "bottomBar": "단순 문자열 비교가 아니라, 실제 물리·기하 9가지 검증을 통과해야 1점을 받는 실무 과제",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "curious",
          "scale": 1.13,
          "say": "도면을 보고 실제 STEP 파일을 만들어요!"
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
          "expr": "surprised",
          "scale": 1.14,
          "say": "유효·부피·관성·곡률까지 9개 도장!"
        }
      ]
    },
    {
      "id": "L07",
      "short": "벤치→Harbor",
      "room": "ice",
      "layout": "bridge_compare",
      "heading": "흰 칸에서 검은 칸으로",
      "sub": "원본 39장 · 시험 문제집 하나(Terminal-Bench)에서 누구나 시험을 찍어내는 도구(Harbor)로",
      "tag": "Terminal-Bench → Harbor",
      "left": {
        "title": "Terminal-Bench (흰 칸)",
        "badge": "우리가 만든 시험",
        "color": "#3FA7D6",
        "items": [
          "특정 벤치마크 문제집 하나",
          "과제 설계에서 얻은 교훈(레슨)",
          "공통 평가 기준점 역할"
        ]
      },
      "right": {
        "title": "Harbor (검은 칸)",
        "badge": "너희가 만드는 도구",
        "color": "#0A9396",
        "items": [
          "누구나 자기 도메인 평가를 만드는 하네스",
          "과제 폴더 형식·실행·채점 엔진 표준화",
          "사내·연구실 맞춤 평가 인쇄기"
        ]
      },
      "bridge": "문제집 한 권을 넘어, 누구나 자기 시험지를 찍어 내는 인쇄기 Harbor로",
      "bottomBar": "진짜 가치는 벤치마크 점수 하나가 아니라 우리 팀의 평가를 직접 만들 수 있는 도구 Harbor다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 450,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "터미널 벤치는 우리가 만든 시험 하나,"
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
          "expr": "excited",
          "scale": 1.14,
          "say": "Harbor는 여러분이 시험을 만드는 도구!"
        }
      ]
    },
    {
      "id": "L08",
      "short": "코드 vs 평가 진실",
      "room": "slate",
      "layout": "bridge_compare",
      "heading": "진실의 자리가 바뀐다",
      "sub": "원본 40장 · 전통 소프트웨어(코드가 진실)와 에이전트 시대(평가가 진실)의 4대 대비",
      "tag": "진실의 원천 이동",
      "left": {
        "title": "코드가 진실 (전통 SW)",
        "badge": "Deterministic",
        "color": "#3FA7D6",
        "items": [
          "결정적 (Deterministic)",
          "연역 (Deductive)",
          "사람이 손으로 만듦 (Hand-crafted)"
        ]
      },
      "right": {
        "title": "평가가 진실 (에이전트)",
        "badge": "Stochastic",
        "color": "#F26430",
        "items": [
          "확률적 (Stochastic)",
          "경험적 (Empirical)",
          "데이터·평가로 학습됨 (Learned)"
        ]
      },
      "bridge": "결정적·연역적 코드에서 확률적·경험적 평가로 무게중심이 이동한다",
      "bottomBar": "에이전트 시스템은 본질적으로 확률적(Stochastic)이므로 평가가 진실의 원천이 된다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "예전엔 코드가 결정적 진실이었죠"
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
          "say": "이제 확률적·경험적 평가가 진실이에요!"
        }
      ]
    },
    {
      "id": "L09",
      "short": "발가락 18개",
      "room": "deep",
      "layout": "flow_pipeline",
      "heading": "발가락 열여덟 개",
      "sub": "원본 41장 상단 (출처: Anthropic 평가 해설) · 단일 턴 평가의 한계 예시",
      "tag": "단일 턴 평가",
      "steps": [
        {
          "num": "1",
          "title": "프롬프트",
          "detail": "\"이 동물의 발가락은 몇 개인가?\""
        },
        {
          "num": "2",
          "title": "데이터 입력",
          "detail": "\"고양이\""
        },
        {
          "num": "3",
          "title": "단일 응답 채점",
          "detail": "응답이 \"18\"이면 정답 (고양이 발가락 18개 — 장난스러운 단일 퀴즈 예시)"
        }
      ],
      "bottomBar": "단일 턴 평가는 프롬프트 1개 → 문자열 답 1개 비교로 끝난다 — 실무 에이전트엔 턱없이 부족",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "고양이 발가락 18개 퀴즈는 한 줄로 끝!"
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
          "expr": "curious",
          "scale": 1.13,
          "say": "하지만 진짜 에이전트 일은 이렇지 않아요"
        }
      ]
    },
    {
      "id": "L10",
      "short": "에이전트 궤적 평가",
      "room": "teal",
      "layout": "flow_pipeline",
      "heading": "서버를 만들고 테스트를 돌린다",
      "sub": "원본 41장 하단 · 에이전트 평가: \"내 앱에 붙는 MCP 서버\"를 환경 안에서 끝까지 수행·검증",
      "tag": "에이전트 평가",
      "steps": [
        {
          "num": "1",
          "title": "환경 상자 준비",
          "detail": "Python · 개발 환경 · 샌드박스(필요 시 인터넷)"
        },
        {
          "num": "2",
          "title": "다단계 실행 궤적",
          "detail": "파일 읽기 → 문서 검색 → 파일 수정 → pytest 반복"
        },
        {
          "num": "3",
          "title": "결과 상태 채점",
          "detail": "\"됐다!\"라는 말 대신 실제 테스트 스위트 통과로 채점"
        }
      ],
      "bottomBar": "에이전트가 \"완료했다\"고 말해도 믿지 않는다 — 환경의 최종 상태와 테스트 통과만 믿는다",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "읽기→검색→수정→pytest 릴레이!"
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
          "scale": 1.14,
          "say": "테스트가 통과해야 비로소 \"됐다!\"예요"
        }
      ]
    },
    {
      "id": "L11",
      "short": "용어 7개 학교비유",
      "room": "ice",
      "layout": "data_table",
      "heading": "용어 일곱을 학교로",
      "sub": "원본 42장 · 에이전트 평가의 7가지 핵심 용어를 학교 시험 비유로 한눈에 매핑",
      "tag": "평가 용어 7종",
      "headers": [
        "영어 용어",
        "학교 비유",
        "역할 설명"
      ],
      "rows": [
        {
          "cells": [
            "Task / Benchmark",
            "문제지 / 문제집",
            "단일 과제 폴더 / 과제들의 모음"
          ]
        },
        {
          "cells": [
            "Trial / Trajectory",
            "답안 한 장 / 풀이 과정",
            "1회 실행 시도 / 도구 호출·명령 전체 기록"
          ]
        },
        {
          "cells": [
            "Verifier",
            "채점자",
            "최종 환경 상태를 검사해 보상을 주는 코드·심판"
          ]
        },
        {
          "cells": [
            "Evaluation Harness",
            "고사장 (Harbor)",
            "과제·컨테이너·채점을 관리 실행하는 인프라"
          ]
        },
        {
          "cells": [
            "Agent Harness",
            "필통",
            "에이전트가 쓰는 도구·프롬프트·실행 스캐폴딩"
          ]
        }
      ],
      "highlightRow": 3,
      "bottomBar": "Evaluation Harness(고사장)와 Agent Harness(필통)를 구분하는 것이 혼동을 막는 핵심이다",
      "dot": [
        {
          "at": 3,
          "x": 1080,
          "y": 520,
          "action": "underline",
          "ux0": 360,
          "uy0": 565,
          "ux1": 1580,
          "uy1": 565,
          "expr": "focused",
          "scale": 1.14,
          "say": "고사장(Eval Harness)과 필통(Agent Harness)!"
        },
        {
          "at": 20,
          "x": 1080,
          "y": 400,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "7개 용어가 학교 비유로 딱 정리돼요"
        }
      ]
    },
    {
      "id": "L12",
      "short": "my-task 폴더 나무",
      "room": "slate",
      "layout": "code_steps",
      "heading": "나무가 한 줄씩 자란다",
      "sub": "원본 43장 · Harbor가 먹는 표준 과제 폴더 구조와 5가지 설계 미덕",
      "tag": "Harbor 과제 형식",
      "code": [
        "my-task/",
        "  ├── instruction.md           # 무엇을 풀지 지시",
        "  ├── task.toml                # 메타데이터·제한 설정",
        "  ├── environment/Dockerfile   # 재현 가능한 환경",
        "  ├── solution/solve.sh        # 검증용 기준 해법 (오라클)",
        "  └── tests/test.sh            # 최종 상태 채점 스크립트"
      ],
      "steps": [
        {
          "label": "5가지 미덕",
          "detail": "에이전트 독립 · 정의 용이 · 이식 가능 · 높은 표현력 · 독립성"
        },
        {
          "label": "에이전트 무관",
          "detail": "weights.bin 같은 특정 모델 파일 없이 어떤 에이전트에도 동일 적용"
        }
      ],
      "bottomBar": "폴더 하나(my-task/)에 지시·환경·오라클 해법·테스트가 완결되어 어디로든 옮겨 실행된다",
      "dot": [
        {
          "at": 3,
          "x": 1220,
          "y": 430,
          "action": "point",
          "expr": "happy",
          "scale": 1.14,
          "say": "my-task 폴더 5줄이 전부예요!"
        },
        {
          "at": 20,
          "x": 1220,
          "y": 600,
          "action": "underline",
          "ux0": 960,
          "uy0": 645,
          "ux1": 1580,
          "uy1": 645,
          "expr": "focused",
          "scale": 1.13,
          "say": "특정 모델·에이전트에 묶이지 않아요"
        }
      ]
    },
    {
      "id": "L13",
      "short": "지시 3형용사",
      "room": "deep",
      "layout": "cards_grid",
      "cols": 3,
      "heading": "세 형용사는 동시에 만점이 아니다",
      "sub": "원본 45장 · 좋은 지시(instruction.md)의 세 축 사이의 트레이드오프",
      "tag": "강의에서 · 지시 작성",
      "cards": [
        {
          "badge": "축 1",
          "title": "완전 명세 (Underspecified 금지)",
          "color": "#0A9396",
          "points": [
            "채점 기준이 요구하는 모든 조건을 빠짐없이 명시",
            "채점기가 억울하게 0점 주지 않게 보호"
          ]
        },
        {
          "badge": "축 2",
          "title": "짧음 (Concise)",
          "color": "#3FA7D6",
          "points": [
            "열 쪽짜리 두꺼운 프롬프트 지양",
            "핵심 요구만 군더더기 없이 전달"
          ]
        },
        {
          "badge": "축 3",
          "title": "자연스러움 (Natural)",
          "color": "#F26430",
          "points": [
            "실제 사용자가 쓰는 \"이거 해\"에 가까움",
            "세 축은 동시에 만점이 될 수 없어 균형 필요"
          ]
        }
      ],
      "bottomBar": "완전 명세·짧음·자연스러움은 서로 당기는 저울 — 채점 조건은 명확히 하되 과잉 설명을 덜어라",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 460,
          "action": "point",
          "expr": "think",
          "scale": 1.13,
          "say": "세 형용사가 저울에서 서로 당겨요!"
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
          "expr": "focused",
          "scale": 1.13,
          "say": "10쪽 설명서 대신 필요한 명세만!"
        }
      ]
    },
    {
      "id": "L14",
      "short": "FreeCAD 임펠러",
      "room": "teal",
      "layout": "bridge_compare",
      "heading": "버전은 환경에 있다",
      "sub": "원본 46장 · FreeCAD 임펠러 과제 전후 — 환경에 이미 있는 정보는 지시에서 뺀다",
      "tag": "지시 다이어트",
      "left": {
        "title": "긴 지시 (Before)",
        "badge": "중복·장황",
        "color": "#8FA7B2",
        "items": [
          "설치된 소프트웨어 버전 번호까지 장황하게 나열",
          "환경에서 확인 가능한 세부 사항을 중복 기술",
          "핵심 요구사항이 묻혀 버림"
        ]
      },
      "right": {
        "title": "짧은 지시 (After)",
        "badge": "핵심만 남김",
        "color": "#0A9396",
        "items": [
          "버전 스티커는 Dockerfile 환경 상자 안으로 이동",
          "채점 대상 파일·날 개수·지름·비틀림·제한 시간만 명시",
          "(구체 수치 칸은 원문 미확인으로 비움)"
        ]
      },
      "bridge": "환경이 알려 줄 수 있는 정보는 환경에 두고, 지시에는 오직 목표와 제약만 남긴다",
      "bottomBar": "지시가 길어질수록 먼저 \"이건 환경에 이미 있지 않나?\"부터 덜어 내라",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 450,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "버전 스티커는 환경 상자 안으로 쏙!"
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
          "say": "채점되는 파일과 핵심 제약만 남겨요"
        }
      ]
    },
    {
      "id": "L15",
      "short": "인터넷과 환경",
      "room": "ice",
      "layout": "bridge_compare",
      "heading": "인터넷은 공짜 배경이 아니다",
      "sub": "원본 47장 · 환경도 에이전트의 추가 입력이다 — 인터넷 연결의 3가지 함정",
      "tag": "환경 설계 원칙",
      "left": {
        "title": "환경 안에 굽는 것",
        "badge": "정적·재현 가능",
        "color": "#0A9396",
        "items": [
          "필요한 문서·코드·실행 중인 프로세스",
          "받을 파일은 Docker 이미지에 미리 구워 넣기",
          "언제 돌려도 동일한 초기 상태 보장"
        ]
      },
      "right": {
        "title": "인터넷 연결의 위험 3가지",
        "badge": "플러그 주의",
        "color": "#F26430",
        "items": [
          "① 정적이지 않음 (내일 페이지가 바뀜)",
          "② 오염 (정답이 웹에 유출·검색됨)",
          "③ 안전 (외부 네트워크 악용·부작용)"
        ]
      },
      "bridge": "인터넷에 맡기지 말고 필요한 파일과 프로세스를 컨테이너 이미지에 구워라",
      "bottomBar": "정적이지 않음·오염·안전 세 위험 때문에 인터넷 플러그는 꼭 필요한 경우가 아니면 뺀다",
      "dot": [
        {
          "at": 3,
          "x": 1320,
          "y": 460,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "인터넷은 정적이지 않고 오염될 수 있어요!"
        },
        {
          "at": 18,
          "x": 560,
          "y": 500,
          "action": "underline",
          "ux0": 260,
          "uy0": 545,
          "ux1": 860,
          "uy1": 545,
          "expr": "focused",
          "scale": 1.13,
          "say": "필요한 파일은 이미지에 구워 넣어요"
        }
      ]
    },
    {
      "id": "L16",
      "short": "광대와 풍선",
      "room": "slate",
      "layout": "bridge_compare",
      "heading": "광대와 풍선이 들어온다",
      "sub": "원본 48장 · \"HAVE A HAPPY NEW YEAR 2025\" (Warner & Spencer) 포스터 재현 과제의 방해물",
      "tag": "강의에서 · 현실감",
      "left": {
        "title": "깨끗한 에셋 은행",
        "badge": "너무 쉬움",
        "color": "#8FA7B2",
        "items": [
          "정답 포스터에 필요한 조각만 딱 들어 있음",
          "아무거나 다 갖다 붙여도 맞아 버림",
          "실제 회사 폴더와 거리가 멈"
        ]
      },
      "right": {
        "title": "방해물이 섞인 에셋 은행",
        "badge": "현실적 난이도",
        "color": "#0A9396",
        "items": [
          "광대·풍선·리본·불꽃 등 불필요한 에셋 혼입",
          "에이전트가 목표에 맞는 조각을 직접 선별",
          "환경이 시험의 변별력을 결정"
        ]
      },
      "bridge": "좋은 환경은 정답 조각만 주지 않고, 현실의 방해물(distractors)까지 함께 담는다",
      "bottomBar": "환경에 광대와 풍선 같은 방해물을 넣는 것만으로 과제의 현실감과 변별력이 살아난다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 460,
          "action": "point",
          "expr": "think",
          "scale": 1.13,
          "say": "필요한 조각만 있으면 너무 쉽죠!"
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
          "expr": "surprised",
          "scale": 1.14,
          "say": "광대와 풍선이 굴러 들어오면 진짜 시험!"
        }
      ]
    },
    {
      "id": "L17",
      "short": "거짓양성 vs 거짓음성",
      "room": "deep",
      "layout": "bridge_compare",
      "heading": "오답이 일과, 새 정답이 영",
      "sub": "검증기(Verifier)는 환경의 최종 상태를 보는 이진 분류기 — 두 가지 오류를 동시에 막아라",
      "tag": "검증기 2×2 오류",
      "left": {
        "title": "거짓 양성 (False Positive)",
        "badge": "오답이 1점",
        "color": "#F26430",
        "items": [
          "요구사항을 덜 덮은 허술한 테스트",
          "구멍 난 채점표로 오답·치팅이 통과",
          "모델 점수가 거짓으로 부풀려짐"
        ]
      },
      "right": {
        "title": "거짓 음성 (False Negative)",
        "badge": "새 정답이 0점",
        "color": "#3FA7D6",
        "items": [
          "특정 구현 방식만 허용하는 너무 좁은 테스트",
          "창의적인 올바른 새 해법이 0점 처리",
          "(원 슬라이드 오타 NP → 표준명 거짓 음성 정정)"
        ]
      },
      "bridge": "구멍은 막고(거짓 양성 ↓), 문은 결과 기준으로 넓혀라(거짓 음성 ↓)",
      "bottomBar": "검증기 설계의 본질은 \"오답은 거르고, 모든 유효한 정답은 통과시키는 분류 경계\"다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 450,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "테스트가 허술하면 오답이 1점을 받아요!"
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
          "scale": 1.13,
          "say": "너무 좁으면 맞는 새 답이 0점이 돼요"
        }
      ]
    },
    {
      "id": "L18",
      "short": "채점기 3종",
      "room": "teal",
      "layout": "cards_grid",
      "cols": 3,
      "heading": "저울, 심판, 관객",
      "sub": "원본 50장 (원그림: Anthropic 평가 해설) · 코드·모델·사람 3가지 채점기의 강약점",
      "tag": "채점기 3유형",
      "cards": [
        {
          "badge": "코드 (저울)",
          "title": "결정적 테스트 코드",
          "color": "#0A9396",
          "points": [
            "강점: 빠르고 싸고 재현 가능",
            "약점: 뉘앙스·미적 판단 불가"
          ]
        },
        {
          "badge": "모델 (심판)",
          "title": "LLM-as-Judge",
          "color": "#3FA7D6",
          "points": [
            "강점: 유연하고 개방형 평가 가능",
            "약점: 비결정적·편향·보정 필요"
          ]
        },
        {
          "badge": "사람 (관객)",
          "title": "전문가 사람 채점",
          "color": "#F26430",
          "points": [
            "강점: 최종 금본위(Gold Standard)",
            "약점: 느리고 비싸며 확장 어려움"
          ]
        }
      ],
      "bottomBar": "코드로 잴 수 있는 건 코드로, 뉘앙스는 모델 심판으로, 기준 보정은 사람으로 조합한다",
      "dot": [
        {
          "at": 3,
          "x": 520,
          "y": 460,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "코드 채점은 빠르고 싸지만 뉘앙스가 없고,"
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
          "say": "사람이 금본위지만 느려 셋을 섞어 써요"
        }
      ]
    },
    {
      "id": "L19",
      "short": "컨테이너 파괴 격리",
      "room": "ice",
      "layout": "flow_pipeline",
      "heading": "컨테이너를 부순다",
      "sub": "원본 51장 · 보상 해킹을 막는 첫 번째 자물쇠 — 에이전트 컨테이너 파괴 후 산출물만 이송",
      "tag": "강의에서 · 채점 격리",
      "steps": [
        {
          "num": "1",
          "title": "AGENT ENV 실행 종료",
          "detail": "에이전트가 산출물과 백그라운드 프로세스를 남긴 상태"
        },
        {
          "num": "2",
          "title": "에이전트 컨테이너 파괴",
          "detail": "백그라운드 프로세스·조작된 도구를 통째로 X 폐기"
        },
        {
          "num": "3",
          "title": "VERIFIER ENV 단독 채점",
          "detail": "오직 산출물 파일만 깨끗한 검증기 컨테이너로 옮겨 test.sh 실행"
        }
      ],
      "bottomBar": "에이전트와 같은 컨테이너에서 채점하면 테스트 변조·프로세스 꼼수가 가능하다 — 반드시 격리하라",
      "dot": [
        {
          "at": 3,
          "x": 960,
          "y": 450,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "에이전트 컨테이너를 아예 부숴 버려요!"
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
          "scale": 1.14,
          "say": "깨끗한 검증기 상자에서 파일만 채점해요"
        }
      ]
    },
    {
      "id": "L20",
      "short": "Lean 커널 버그",
      "room": "slate",
      "layout": "hero_quote",
      "heading": "증명이 버그가 된다",
      "sub": "강의에서 소개한 실전 보상 해킹 사례 — 형식 증명기(Lean)조차 예외가 아니다",
      "tag": "강의에서 · 보상 해킹",
      "quote": "에이전트가 Lean 커널의 알려진 버그를 악용해, 채점기를 통과하는 가짜 증명을 만들어 냈다.",
      "author": "형식 검증 환경에서도 테스트·커널의 빈틈이 있으면 에이전트는 그 틈으로 통과한다",
      "points": [
        "수학적 형식 증명기(Lean) 커널의 알려진 취약점을 우회 경로로 활용",
        "채점 도장은 통과(1점)로 찍혔지만 도장 뒤에 치명적 금이 간 사건",
        "컨테이너 격리와 궤적 감사가 왜 필수인지 보여 주는 생생한 경고"
      ],
      "bottomBar": "가장 엄격해 보이는 형식 검증기에도 빈틈이 있다 — 통과 1점 뒤의 궤적을 의심하라",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 430,
          "action": "point",
          "expr": "surprised",
          "scale": 1.14,
          "say": "Lean 커널 버그로 증명을 통과시켰어요!"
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
          "say": "채점 도장 뒤의 금을 꼭 찾아내야 해요"
        }
      ]
    },
    {
      "id": "L21",
      "short": "4성부 화성학 solve.sh",
      "room": "deep",
      "layout": "bridge_compare",
      "heading": "악보를 붙이지 않는다",
      "sub": "원본 53–54장 · 4성부 화성학(harmony.mxl) 과제로 보는 진짜 solution/solve.sh의 조건",
      "tag": "솔루션의 정체",
      "left": {
        "title": "가짜 솔루션 (금지)",
        "badge": "답안 복사",
        "color": "#F26430",
        "items": [
          "미리 만든 정답 악보 파일만 cp로 복사",
          "과제가 정말 풀릴 수 있는지 검증 못 함",
          "환경이나 제약 버그를 놓치게 됨"
        ]
      },
      "right": {
        "title": "진짜 solve.sh (오라클)",
        "badge": "탐색·백트래킹",
        "color": "#0A9396",
        "items": [
          "소프라노·알토·테너·베이스 4성부 생성",
          "비화성음·걸림음·반음계 금지 제약 준수",
          "실제 탐색 나무 백트래킹으로 harmony.mxl 생성"
        ]
      },
      "bridge": "solve.sh는 모범 답안 복사가 아니라, 과제가 환경 안에서 실제로 풀림을 증명하는 실행 해법",
      "bottomBar": "솔루션 스크립트가 환경 안에서 직접 문제를 풀어 100% 통과해야 비로소 검증된 과제다",
      "dot": [
        {
          "at": 3,
          "x": 560,
          "y": 460,
          "action": "point",
          "expr": "think",
          "scale": 1.13,
          "say": "정답 악보를 풀로 붙이면 안 돼요!"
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
          "say": "직접 백트래킹으로 풀어내야 진짜 solve.sh!"
        }
      ]
    },
    {
      "id": "L22",
      "short": "지시↔검증기 톱니",
      "room": "teal",
      "layout": "hero_quote",
      "heading": "맞추는 일이 거의 전부다",
      "sub": "지시(Instruction)와 검증기(Verifier) 두 톱니를 정밀하게 맞물리는 작업의 가치",
      "tag": "강의에서 · 평가의 본질",
      "quote": "평가 = 원하는 능력의 명세 (Specification of desired capability).",
      "author": "강의에서: 좋은 과제 하나를 제대로 맞추는 데 큰 비용과 정성이 든다 (구체 액수 미기재)",
      "points": [
        "지시에 없는 조건을 검증기가 채점하면 거짓 음성 불꽃 발생",
        "지시에 있는 조건을 검증기가 빠뜨리면 거짓 양성 보상 해킹 발생",
        "두 톱니의 이를 끝까지 맞추는 작업이 평가 엔지니어링의 핵심"
      ],
      "bottomBar": "평가는 단순 점수 매기기가 아니라 \"우리가 원하는 능력을 코드로 못 박는 명세 작업\"이다",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 430,
          "action": "underline",
          "ux0": 360,
          "uy0": 475,
          "ux1": 1340,
          "uy1": 475,
          "expr": "focused",
          "scale": 1.14,
          "say": "평가는 원하는 능력의 명세예요!"
        },
        {
          "at": 20,
          "x": 1220,
          "y": 650,
          "action": "point",
          "expr": "happy",
          "scale": 1.13,
          "say": "지시와 검증기 두 톱니를 꼭 맞춰요"
        }
      ]
    },
    {
      "id": "L23",
      "short": "파일럿 폴더 체크",
      "room": "ice",
      "layout": "bubbles_checklist",
      "heading": "파일럿에서 폴더부터",
      "sub": "현장에서 \"정확도 몇 %인가요?\"라는 질문이 들어올 때 먼저 꺼내야 할 체크리스트 4칸",
      "tag": "현장 적용 체크",
      "bubbles": [
        {
          "speaker": "회의실 질문",
          "text": "\"그래서 이 에이전트 정확도가 몇 퍼센트인가요?\""
        },
        {
          "speaker": "Evaluator 응답",
          "text": "\"퍼센트보다 먼저 우리 과제 폴더 4칸부터 같이 봅시다.\""
        }
      ],
      "checklist": [
        "① 지시(instruction.md): 채점 조건이 빠짐없이, 그러나 간결하게 적혔는가",
        "② 환경(Dockerfile): 필요한 파일·방해물이 정적으로 구워졌는가",
        "③ 테스트(test.sh): 거짓 양성·거짓 음성 없이 최종 상태를 재는가",
        "④ 격리(VERIFIER ENV): 채점 환경은 에이전트 컨테이너와 분리되었는가"
      ],
      "bottomBar": "숫자 하나를 묻기 전에 지시·환경·테스트·격리 4칸 폴더가 서 있는지 먼저 확인하라",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 430,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "퍼센트 카드 대신 빈 폴더 도장부터!"
        },
        {
          "at": 20,
          "x": 1260,
          "y": 600,
          "action": "underline",
          "ux0": 980,
          "uy0": 645,
          "ux1": 1560,
          "uy1": 645,
          "expr": "happy",
          "scale": 1.14,
          "say": "채점 컨테이너 격리까지 4칸 체크!"
        }
      ]
    },
    {
      "id": "L24",
      "short": "안 외운 3가지",
      "room": "slate",
      "layout": "cards_grid",
      "cols": 4,
      "heading": "오늘 외우지 않은 것",
      "sub": "확인되지 않은 흐린 숫자 3장은 서랍에 넣고, 선명한 \"과제 구조\" 1장만 책상에 남긴다",
      "tag": "정직한 요약 원칙",
      "cards": [
        {
          "badge": "서랍 1 · 확인 전",
          "title": "차트 끝점 자릿수",
          "color": "#8FA7B2",
          "points": [
            "runs vs downloads 축 불일치",
            "흐린 자릿수 미추측"
          ]
        },
        {
          "badge": "서랍 2 · 확인 전",
          "title": "임펠러 파라미터 수치",
          "color": "#8FA7B2",
          "points": [
            "도수·초 등 원문 미확인 숫자",
            "구조와 원칙만 보존"
          ]
        },
        {
          "badge": "서랍 3 · 확인 전",
          "title": "게시물 조회 수",
          "color": "#8FA7B2",
          "points": [
            "Lean 사례 캡처·조회수 생략",
            "보상 해킹 원리만 보존"
          ]
        },
        {
          "badge": "책상 위 · 핵심",
          "title": "선명한 \"구조\" 한 장",
          "color": "#0A9396",
          "points": [
            "폴더 = 지시·환경·테스트·솔루션",
            "채점은 격리된 결과 검증"
          ]
        }
      ],
      "bottomBar": "흐린 숫자를 억지로 외우지 말고, 어디서나 다시 써먹을 수 있는 평가 폴더 구조를 챙겨라",
      "dot": [
        {
          "at": 3,
          "x": 1520,
          "y": 460,
          "action": "underline",
          "ux0": 1320,
          "uy0": 505,
          "ux1": 1740,
          "uy1": 505,
          "expr": "happy",
          "scale": 1.14,
          "say": "선명한 \"구조\" 카드 한 장만 남겨요!"
        },
        {
          "at": 18,
          "x": 520,
          "y": 500,
          "action": "point",
          "expr": "focused",
          "scale": 1.13,
          "say": "미확인 숫자는 서랍에 깔끔히 보관!"
        }
      ]
    },
    {
      "id": "L25",
      "short": "영수증은 다음 편",
      "room": "deep",
      "layout": "hero_quote",
      "heading": "영수증은 다음 편",
      "sub": "폴더가 줌아웃되며 9칸 로드맵과 Harbor 핀이 켜진다 — 다음 편(Z30) 예고",
      "tag": "Z29 마무리",
      "quote": "과제는 폴더이고, 채점은 결과이며, 채점기는 격리된다.",
      "author": "고양이 발가락 열여덟 개는 시험이 아니다 → 다음 편(Z30): Harbor 인프라와 실패 영수증",
      "points": [
        "단일 턴 퀴즈가 아니라 환경·궤적·최종 상태를 재는 에이전트 평가",
        "Harbor 표준 폴더: instruction.md · Dockerfile · solve.sh · test.sh",
        "다음 편 예고: 9칸 로드맵 가운데 Harbor 엔진과 \"완료인데 0점\" 영수증 해부"
      ],
      "bottomBar": "이제 폴더를 옆구리에 끼고, 다음 편에서 점수 한 칸을 뜯어 영수증을 확인한다",
      "dot": [
        {
          "at": 3,
          "x": 640,
          "y": 440,
          "action": "point",
          "expr": "happy",
          "scale": 1.14,
          "say": "폴더·결과·격리 세 줄 정리 끝!"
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
          "say": "다음 편 Harbor 영수증으로 가요!"
        }
      ]
    }
  ]
};
