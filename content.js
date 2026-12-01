// ============================================================
//  포트폴리오 내용 + 게임 설정 — 이 파일만 고치면
//  게임(조립 중인 이력서)과 [전체 보기] 양쪽에 반영된다.
// ============================================================

window.CONFIG = {
  BLOCKS_PER_PART: 3,   // 블럭을 이만큼 깰 때마다 다음 파츠 획득
  SECONDS_PER_PART: 6,  // 또는 공이 움직인 시간이 이만큼 지나면 획득 (먼저 오는 쪽)
  BALL_SPEED: 150,      // 공 속도 (게임 화면 픽셀/초, 화면 폭 320 기준)
  PADDLE_WIDTH: 48,     // 패들 폭 (화면 폭 320 기준)
  LIVES: 3,             // 라운드당 목숨. 다 잃으면 그 라운드 블럭만 다시 시작 (파츠는 유지)
  STORAGE_KEY: "portfolio-breaker-v1",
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

  campus: {
    title: "NVIDIA AI Campus",
    period: "2026.10 ~ 2027.04",
    items: [
      {
        id: "rag-tuning",
        title: "RAG 사내 챗봇 튜닝",
        desc: "chunk·Top-K·하이브리드 검색 조합 실험, 검색/생성 지연을 나눠 측정해 품질·속도 trade-off로 기본 설정 선택",
      },
      {
        id: "weather-agent",
        title: "Tool Calling 날씨 에이전트",
        desc: "중간 로그에서 잘못된 좌표 발견, 원인(검색어)을 찾아 도구 설명 개선 + 단계적 재검색 코드로 해결",
      },
      {
        id: "ragnarok",
        title: "팀 프로젝트 RAGnarok (RAG 기반 게임 기획서 구체화 도우미)",
        desc: "Gradio 챗봇 UI 담당 — RAG/기본 LLM 비교 모드, 응답 시간·토큰 표시, 다크·라이트 모드, 시연 시나리오 기반 점검",
      },
      {
        id: "nca-genl",
        title: "NVIDIA NCA-GenL 자격 취득",
        desc: "2026.11, NVIDIA AI Day",
      },
    ],
  },

  // href: 상세 페이지가 생기면 주소를 넣는다. null이면 "준비 중"으로 표시.
  projects: [
    { id: "p-rag", title: "RAG 사내 챗봇", summary: "검색 설정 튜닝과 품질·속도 trade-off", href: null },
    { id: "p-weather", title: "날씨 에이전트", summary: "좌표 버그 원인 분석", href: null },
    { id: "p-ragnarok", title: "RAGnarok", summary: "팀 프로젝트 챗봇 UI", href: null },
  ],
};
