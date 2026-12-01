// ============================================================
//  포트폴리오 내용 + 게임 설정 — 이 파일만 고치면
//  게임(보스전)과 [30초 요약 보기] 양쪽에 반영된다.
// ============================================================

window.CONFIG = {
  // 공·패들
  BALL_SPEED: 180,        // 시작 공 속도 (게임 화면 픽셀/초, 화면 폭 320 기준)
  BALL_ACCEL: 0.03,       // 패들에 맞을 때마다 3% 가속
  BALL_MAX_MULT: 1.5,     // 최대 1.5배까지
  MIN_ANGLE_DEG: 15,      // 패들 반사각 최소값 (수직 기준). 수직으로만 오가는 루프 방지
  PADDLE_WIDTH: 48,
  LIVES: 3,               // 페이즈당 목숨. 다 잃으면 그 페이즈만 다시 (해금한 카드는 유지)

  // 보스 그림: 이미지 파일 경로를 넣으면 자리표시(네모 + BOSS) 대신 쓴다.
  // 예) BOSS_IMAGE: "images/boss.png", BOSS_HIT_IMAGE: "images/boss-hit.png"
  // 같은 이미지가 게임 화면과 위쪽 프로필 카드에 함께 쓰인다.
  BOSS_IMAGE: null,
  BOSS_HIT_IMAGE: null,   // 피격 순간에 잠깐 바뀌는 이미지 (없으면 하얗게 번쩍)
  HIT_FLASH_SEC: 0.2,

  STORAGE_KEY: "portfolio-boss-v1",
};

window.PORTFOLIO = {
  profile: {
    name: "이은창",
    role: "AI Agent · Applied AI Engineer",
    summary: "RAG·에이전트 구현, 품질·지연 검증, 실패 원인 분석",
  },

  // 전화번호는 넣지 않는다.
  contact: [
    { id: "email", label: "Email", text: "enchang406@gmail.com", href: "mailto:enchang406@gmail.com" },
    { id: "github", label: "GitHub", text: "github.com/chang406", href: "https://github.com/chang406" },
    {
      id: "linkedin",
      label: "LinkedIn",
      text: "linkedin.com/in/은창-이",
      href: "https://www.linkedin.com/in/%EC%9D%80%EC%B0%BD-%EC%9D%B4-a5a691450/",
    },
  ],

  // ---------- 보스 페이즈: 깨는 순서 = 중요한 것부터 ----------
  // lines: 해금 카드에 나오는 "문제 → 판단 → 결과". [작성 예정]은 나중에 채울 자리.
  // 수치는 지어내지 않는다.
  phases: [
    {
      id: "rag",
      tag: "대표 프로젝트",
      title: "RAG 사내 챗봇",
      lines: [
        { k: "문제", v: "사내 챗봇의 기본 검색 설정(chunk·Top-K·검색 방식)을 정해야 했다" },
        { k: "판단", v: "chunk·Top-K·하이브리드 검색 조합을 실험하고, 검색/생성 지연을 나눠 측정" },
        { k: "결과", v: "품질·속도 trade-off로 기본 설정 선택 — [작성 예정: 고른 설정과 측정값]" },
      ],
    },
    {
      id: "weather",
      tag: "디버깅",
      title: "Tool Calling 날씨 에이전트",
      lines: [
        { k: "문제", v: "에이전트가 잘못된 좌표로 날씨를 조회했다" },
        { k: "판단", v: "중간 로그를 확인해 원인이 검색어임을 찾음" },
        { k: "결과", v: "도구 설명 개선 + 단계적 재검색 코드로 해결 — [작성 예정: 수정 전후 사례]" },
      ],
    },
    {
      id: "ragnarok",
      tag: "팀 프로젝트",
      title: "RAGnarok — RAG 기반 게임 기획서 구체화 도우미",
      lines: [
        { k: "문제", v: "[작성 예정: UI에서 풀어야 했던 문제] (역할: Gradio 챗봇 UI 담당)" },
        { k: "판단", v: "RAG/기본 LLM 비교 모드, 응답 시간·토큰 표시, 다크·라이트 모드 구현" },
        { k: "결과", v: "시연 시나리오 기반 점검 — [작성 예정: 점검에서 찾고 고친 것]" },
      ],
    },
    {
      id: "stack",
      tag: "도구",
      title: "기술 스택",
      type: "stack", // 카드에 아래 stack 아이콘·태그를 함께 보여준다
      lines: [
        { k: "활용", v: "[작성 예정: 각 도구를 어디에 썼는지 한 줄씩]" },
      ],
    },
    {
      id: "nca",
      tag: "자격",
      title: "NVIDIA NCA-GenL 자격 취득",
      lines: [
        { k: "문제", v: "[작성 예정: 자격을 준비한 이유]" },
        { k: "판단", v: "[작성 예정: 준비 방법]" },
        { k: "결과", v: "NVIDIA NCA-GenL 자격 취득 (2026.11, NVIDIA AI Day)" },
      ],
    },
  ],

  stack: {
    // icon: Simple Icons 슬러그 (https://simpleicons.org). 없으면 null → 텍스트 카드
    main: [
      { id: "python", name: "Python", icon: "python" },
      { id: "gradio", name: "Gradio", icon: "gradio" },
      { id: "pytorch", name: "PyTorch", icon: "pytorch" },
      { id: "claudecode", name: "Claude Code", icon: "claude" },
      { id: "codex", name: "Codex", icon: null },
    ],
    learning: ["scikit-learn", "OpenAI API", "ChromaDB", "Hugging Face"],
  },

  // 30초 요약 보기에 원문 그대로 나오는 경력·교육
  campus: {
    title: "NVIDIA AI Campus",
    period: "2026.10 ~ 2027.04",
    items: [
      {
        title: "RAG 사내 챗봇 튜닝",
        desc: "chunk·Top-K·하이브리드 검색 조합 실험, 검색/생성 지연을 나눠 측정해 품질·속도 trade-off로 기본 설정 선택",
      },
      {
        title: "Tool Calling 날씨 에이전트",
        desc: "중간 로그에서 잘못된 좌표 발견, 원인(검색어)을 찾아 도구 설명 개선 + 단계적 재검색 코드로 해결",
      },
      {
        title: "팀 프로젝트 RAGnarok (RAG 기반 게임 기획서 구체화 도우미)",
        desc: "Gradio 챗봇 UI 담당 — RAG/기본 LLM 비교 모드, 응답 시간·토큰 표시, 다크·라이트 모드, 시연 시나리오 기반 점검",
      },
      {
        title: "NVIDIA NCA-GenL 자격 취득",
        desc: "2026.11, NVIDIA AI Day",
      },
    ],
  },
};
