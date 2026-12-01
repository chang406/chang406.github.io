// ============================================================
//  포트폴리오 내용 + 게임 설정 — 이 파일만 고치면
//  게임(보스전)과 [포트폴리오 보기] 양쪽에 반영된다.
//  [예시], [작성 예정 …] 은 나중에 채울 자리표시 (화면에 노란 칸으로 보임).
// ============================================================

window.CONFIG = {
  // 공·패들
  BALL_SPEED: 170,        // 시작 공 속도 (게임 화면 픽셀/초, 화면 폭 320 기준)
  BALL_ACCEL: 0.03,       // 패들에 맞을 때마다 3% 가속
  BALL_MAX_MULT: 1.4,     // 최대 1.4배까지
  MIN_ANGLE_DEG: 15,      // 패들 반사각 최소값 (수직 기준). 수직으로만 오가는 루프 방지
  PADDLE_WIDTH: 60,       // 패들 폭 (화면 폭 320 기준)
  LIVES: 3,               // 페이즈당 목숨. 다 잃으면 그 페이즈만 다시 (해금한 카드는 유지)

  // 보스 HP: 페이즈마다 이만큼 깎으면 다음 페이즈. 블럭 1개 = 1, 보스 몸통 타격 1번 = 1.
  PHASE_HP: 3,
  BOSS_SCALE: 1.3,        // 보스 크기 배율 (기본 30x30 기준). 충돌 영역과 겹친 이미지가 함께 커진다

  // 보스 그림: 이미지 파일 경로를 넣으면 자리표시(네모 + BOSS) 대신 쓴다.
  // 예) BOSS_IMAGE: "images/boss.png", BOSS_HIT_IMAGE: "images/boss-hit.png"
  // 같은 이미지가 게임 화면과 위쪽 프로필 카드에 함께 쓰인다.
  BOSS_IMAGE: "assets/avatar.webp",  // 원형 초상화 (게임에서는 원으로 잘라 그림)
  BOSS_HIT_IMAGE: null,   // 피격 순간에 잠깐 바뀌는 이미지 (없으면 빨갛게 번쩍 + 흔들림)
  HIT_FLASH_SEC: 0.2,

  STORAGE_KEY: "portfolio-boss-v2", // 페이즈 순서가 바뀌어 새 키 (이전 진행 기록은 무시)
};

window.PORTFOLIO = {
  profile: {
    name: "이은창",
    role: "AI Agent · Applied AI Engineer 지망",
    summary: "NVIDIA AI Campus 교육생 · RAG·에이전트 구현과 실패 원인 분석을 공부하는 중",
    // 포트폴리오 화면 한 줄 소개 아래 작은 회색 글씨 (범위 안내)
    scope: "이 포트폴리오는 NVIDIA AI Campus 과정에서 한 작업을 중심으로 정리했습니다.",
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

  // ---------- 보스 페이즈 = 라운드: 일반 포트폴리오 순서 ----------
  // round: 배너·게임판 상단에 나오는 섹션 이름, mission: 배너 아래 작은 안내
  // type: "stack" / "education" 은 해당 섹션 카드가 보상, project: 해당 프로젝트 상세 팝업이 보상
  // lines: 포트폴리오 화면·이력서 패널에 나오는 짧은 요약 ("문제 → 판단 → 결과")
  phases: [
    {
      id: "stack",
      round: "TECH STACK",
      mission: "지원자의 기술 스택을 파헤쳐라",
      title: "기술 스택",
      type: "stack",
      lines: [], // 도구별 사용처는 아래 stack.usage
    },
    {
      id: "edu",
      round: "EDUCATION",
      mission: "어디서 무엇을 배웠는지",
      title: "NVIDIA AI Campus",
      type: "education",
    },
    {
      id: "rag",
      round: "PROJECT",
      mission: "프로젝트 ① — RAG 사내 챗봇",
      title: "RAG 사내 챗봇",
      project: "rag",
      lines: [
        { k: "문제", v: "수업 실습의 고정 설정으로는 \"왜 이 값인지\" 설명할 수 없었음" },
        { k: "판단", v: "점수 최고가 아니라 품질 대비 속도가 가장 나은 설정을 기본값으로 선택" },
        { k: "결과", v: "정답률 62% → 78% · 평균 응답 시간 2.1초 → 2.4초 (생성 시간이 대부분)", note: "※ 수업 실습 환경 기준 예시 수치" },
      ],
    },
    {
      id: "weather",
      round: "PROJECT",
      mission: "프로젝트 ② — Tool Calling 날씨 에이전트",
      title: "Tool Calling 날씨 에이전트",
      project: "weather",
      lines: [
        { k: "문제", v: "답은 그럴듯했지만 로그상 부산 좌표가 충청권으로 잡힘" },
        { k: "판단", v: "문제는 후보를 고르는 규칙이 아니라 검색어 자체" },
        { k: "결과", v: "\"○○광역시 → ○○시 → 원래 이름\" 순 단계적 재검색 코드로 해결" },
      ],
    },
    {
      id: "ragnarok",
      round: "PROJECT",
      mission: "프로젝트 ③ — RAGnarok",
      title: "RAGnarok — RAG 기반 게임 기획서 구체화 도우미",
      project: "ragnarok",
      lines: [
        { k: "문제", v: "Gradio로는 비교·승인처럼 여러 단계로 이어지는 상호작용을 자유롭게 구성하기 어려움" },
        { k: "판단", v: "프론트를 React로 옮기고 FastAPI 백엔드와 연결 (UI/프론트 담당)" },
        { k: "결과", v: "팀원이 만든 비교·수정안 승인·거절 안내 기능을 화면에 연결해 2026-11-30 팀 발표에서 시연" },
      ],
    },
  ],

  // ---------- 프로젝트 상세 (팝업) ----------
  // sections: { k: 소제목, v: 한 문단 } 또는 { k: 소제목, items: [여러 줄] }
  projects: [
    {
      id: "rag",
      title: "RAG 사내 챗봇",
      subtitle: "검색 설정 튜닝",
      sections: [
        { k: "문제", v: "수업 실습의 고정 설정으로는 \"왜 이 값인지\" 설명할 수 없었음" },
        {
          k: "한 일",
          items: [
            "Chroma 벡터 검색과 BM25를 섞은 하이브리드 검색에서 청크 크기·overlap·Top-K를 하나씩 바꾸며 같은 질문 세트로 채점",
            "실험 결과를 pandas DataFrame으로 기록해 설정별 비교",
            "검색 시간과 생성 시간을 코드로 따로 재고 NumPy로 평균을 내 지연이 어디서 생기는지 확인",
          ],
        },
        { k: "판단", v: "Top-K를 늘리면 정답 문서를 덜 놓치지만 프롬프트가 길어져 생성 시간도 늘어남 → 점수 최고가 아니라 품질 대비 속도가 가장 나은 설정을 기본값으로 선택" },
        { k: "결과", v: "정답률 62% → 78% · 평균 응답 시간 2.1초 → 2.4초 (생성 시간이 대부분)", note: "※ 수업 실습 환경 기준 예시 수치" },
        { k: "다음", v: "직접 만든 평가셋으로 재검증, Hugging Face Spaces 배포" },
      ],
    },
    {
      id: "weather",
      title: "Tool Calling 날씨 에이전트",
      subtitle: "좌표 오류 원인 분석",
      sections: [
        { k: "상황", v: "Open-Meteo 지오코딩(지명→좌표) + 기온 API를 연결한 에이전트. \"부산과 제주 중 어디가 더 따뜻해?\"에 답은 그럴듯했지만 로그상 부산이 영하 6도, 좌표는 충청권" },
        { k: "1차 시도 (실패)", v: "results[0]만 쓰는 게 원인이라 보고 후보 수를 늘려 인구 최댓값으로 선택 → 효과 없음" },
        { k: "원인 추적", v: "후보를 직접 출력해 보니 한국어 결과엔 인구 정보가 전부 비어 있었고, \"부산\" 검색 결과에 부산광역시는 없고 같은 이름의 작은 마을들만 있었음 → 문제는 고르는 규칙이 아니라 검색어 자체" },
        { k: "2차 시도", v: "도구 설명에 \"행정구역 이름으로 검색\" 명시 → 호출 6회→4회로 줄고 일부 개선, 하지만 모델이 항상 따르진 않음" },
        {
          k: "해결",
          items: [
            "코드에서 \"○○광역시 → ○○시 → 원래 이름\" 순으로 재검색",
            "실패 시 예외를 던지지 않고 {\"error\": ...} JSON을 반환해, 모델이 읽고 스스로 재시도 (제주 → 제주시)",
          ],
        },
        { k: "배운 점", v: "모델은 도구가 준 값을 의심하지 않음 → 도구의 정확도가 곧 에이전트의 정확도. 답이 맞아 보여도 중간 로그로 확인" },
      ],
    },
    {
      id: "ragnarok",
      title: "RAGnarok",
      subtitle: "팀 프로젝트 UI/프론트",
      sections: [
        { k: "주제", v: "RAG 기반 게임 기획서 구체화 도우미 (팀 미니 프로젝트, 2026-11)" },
        { k: "역할", v: "UI/프론트 — 팀원이 만든 백엔드 기능을 화면에 연결하고, 사용자가 결과를 이해하기 쉽게 보여주는 부분 담당" },
        { k: "문제", v: "Gradio로는 비교·승인처럼 여러 단계로 이어지는 상호작용을 자유롭게 구성하기 어려움" },
        { k: "전환", v: "프론트를 React로 옮기고 FastAPI 백엔드와 연결 (UI/프론트 담당)" },
        { k: "결과", v: "팀원이 만든 비교·수정안 승인·거절 안내 기능을 화면에 연결해 2026-11-30 팀 발표에서 시연" },
      ],
      // 시연 스크린샷: 팝업에서 이미지 + 아래 설명, 누르면 크게 보기
      gallery: [
        {
          src: "assets/ragnarok/01_compare_mode.webp",
          alt: "두 답변을 나란히 비교하는 화면",
          caption: "화면 1 · 비교 모드: 두 답변을 나란히 비교하는 화면 구성. 답변마다 출처 칩·입출력 토큰·응답 시간을 표시해 차이가 한눈에 보이게 함",
        },
        {
          // 영상: GIF처럼 자동 반복·소리 없음. poster는 로딩 전에 보이는 정지 이미지 (영상 첫 프레임)
          video: "assets/ragnarok/02_question_flow.mp4",
          poster: "assets/ragnarok/02_question_flow_poster.webp",
          alt: "미확정 항목을 선택지 카드로 묻는 질문 모드 화면",
          caption: "화면 2 · 질문 모드: 챗봇이 기획서의 미확정 항목을 선택지 카드로 묻고, 사용자가 고르거나 직접 입력하는 흐름 구성. 오른쪽 기획서 뷰어와 나란히 배치",
        },
        {
          video: "assets/ragnarok/03_proposal_flow.mp4",
          poster: "assets/ragnarok/02_proposal_approval.webp",
          alt: "수정안을 변경 전/후 카드로 보여주는 화면",
          caption: "화면 3 · 수정안 승인: 수정안을 변경 전/후 카드로 보여주고, 승인 버튼과 버전 슬라이더로 무엇이 바뀌었는지 확인하는 흐름 구성",
        },
        {
          src: "assets/ragnarok/04_safety_reject.webp",
          alt: "범위를 넘는 수정이 거절된 이유를 알려주는 화면",
          caption: "화면 4 · 안전장치: 요청 범위를 넘는 수정이 거절됐을 때 이유를 사용자에게 알려주는 화면 처리",
        },
      ],
      note: "RAG 검색·수정안 생성·범위 판단 등 백엔드 기능은 팀원 구현",
    },
  ],

  stack: {
    // icon: Simple Icons 슬러그 (https://simpleicons.org), iconUrl: 직접 지정한 로고 주소.
    // 둘 다 없거나 로드에 실패하면 텍스트 카드.
    main: [
      { id: "python", name: "Python", icon: "python" },
      { id: "gradio", name: "Gradio", icon: "gradio" },
      // Simple Icons에 ChromaDB 로고가 없어 텍스트 카드
      { id: "chromadb", name: "ChromaDB", icon: null },
      { id: "claudecode", name: "Claude Code", icon: "claude" },
      // 최신 Simple Icons에서 OpenAI 로고가 빠져 있어, 로고가 남아 있는 11.0.0 버전 파일을 쓴다
      { id: "codex", name: "Codex", iconUrl: "https://cdn.jsdelivr.net/npm/simple-icons@11.0.0/icons/openai.svg" },
    ],
    learning: ["scikit-learn", "PyTorch", "NumPy", "pandas"],
    // 활용: 도구별로 어디에 썼는지 (아이콘 아래 2열 작은 목록). 순서: 메인 → Learning
    usage: [
      { k: "Python", v: "수업 실습 전반 (RAG 챗봇, Tool Calling 에이전트)" },
      { k: "Gradio", v: "RAG 챗봇 UI, RAGnarok 초기 UI" },
      { k: "ChromaDB", v: "RAG 챗봇 벡터 검색" },
      { k: "Claude Code · Codex", v: "이 포트폴리오 사이트 개발, 코드 리뷰·디버깅 보조" },
      { k: "scikit-learn", v: "머신러닝 수업 실습 (분류 모델, 평가 지표)" },
      { k: "PyTorch", v: "딥러닝 수업 실습" },
      { k: "NumPy · pandas", v: "RAG 실험 결과 정리, 지연 시간 평균 계산" },
    ],
  },

  // EDUCATION: 한 줄 요약 (보상 카드와 포트폴리오 화면에 그대로)
  campus: {
    title: "NVIDIA AI Campus",
    period: "2026.10 ~ 2027.04",
    items: [
      { title: "RAG 사내 챗봇 튜닝", desc: "청크 크기·Top-K·하이브리드 검색을 바꿔 가며 실험하고, pandas로 결과를 정리해 품질과 응답 속도 사이에서 기본 설정 선택" },
      { title: "Tool Calling 날씨 에이전트", desc: "같은 이름의 다른 지역 때문에 엉뚱한 좌표가 잡히는 문제를 로그로 추적하고, 단계적 재검색 코드로 해결" },
      { title: "팀 프로젝트 RAGnarok", desc: "UI/프론트 담당. Gradio로 시작했다가 상호작용이 핵심이라 판단해 프론트를 React로 전환 (백엔드는 팀원)" },
      { title: "NVIDIA NCA-GenL 자격 취득", desc: "2026.11, NVIDIA AI Day" },
    ],
  },

  // ---------- NEXT: 앞으로 할 것 (포트폴리오 맨 아래, 눈에 덜 띄게 한 줄씩) ----------
  next: [
    "RAG 사내 챗봇 — 자체 평가셋으로 재검증, Hugging Face Spaces 배포",
    "게임 기획·운영팀용 RAG — RAGnarok의 게임 도메인을 개인 프로젝트로: 기획서·패치노트 기반 사내 Q&A, 반복 문의 응답 자동화",
    "AI Agent 모듈 — LangGraph로 멀티스텝 에이전트 구현·평가 (2026.12~)",
    "FastAPI·Docker로 직접 서빙해 보기",
    "캡스톤 팀 프로젝트 — 이미지 인식 시스템 (2027.02~)",
    "NVIDIA NCA-AMAD 응시 예정 (2027.04)",
  ],

  // ---------- 보스전 클리어 보상: 보너스 카드 ----------
  // 5라운드를 모두 직접 깨야 열린다 (건너뛰기를 한 번이라도 쓰면 잠김)
  bonus: {
    title: "BONUS · 이 사이트, 사실 세 번 갈아엎었습니다",
    // h: 소제목, body: 본문
    items: [
      {
        h: "처음 버전은 평범했다",
        body: "이름, 기술 스택, 프로젝트를 차례로 나열한 페이지였어요. \"양산형 같다\"는 말을 듣고 나서야 누구 이름을 넣어도 똑같은 페이지라는 걸 알았어요. 그래서 보는 사람이 저를 직접 파헤치는 보스전으로 바꿨어요.",
      },
      {
        h: "직접 해 보니 정작 내용이 안 읽혔다",
        body: "공을 쫓느라 바쁜데 옆에서 프로젝트 설명이 뜨니 눈에 안 들어왔어요. AI 에이전트에게 면접관과 엔지니어 역할을 맡겨 플레이시켜 봤는데 같은 지적이 나왔어요. 그래서 순서를 뒤집었어요. 포트폴리오는 바로 읽히게 두고, 게임은 하고 싶은 분만 하도록요.",
      },
      {
        h: "한 판에 3분 30초는 너무 길었다",
        body: "봇을 돌려 재 보니 블럭 수를 줄여도 시간이 거의 그대로였어요. 블럭 개수가 문제가 아니라, 흩어진 블럭을 맞히는 데 시간이 걸리고 있었어요. 보스 몸통을 맞혀도 데미지가 들어가게 바꾸고 나서야 2분 안쪽으로 내려왔어요.",
      },
      {
        h: "중요한 것부터 보여줬더니 오히려 헷갈렸다",
        body: "처음엔 가장 보여주고 싶은 프로젝트를 1라운드에 넣었어요. 그런데 직접 깨 보니 아무 설명 없이 갑자기 프로젝트가 튀어나와서 \"이게 뭐지?\" 싶더라고요. 그래서 익숙한 포트폴리오 순서(기술 → 교육 → 프로젝트)로 되돌리고, 라운드마다 지금 무엇을 파헤치는 중인지 먼저 알려주게 바꿨어요.",
      },
    ],
    // 마지막 문장 (작게, 기울임)
    footer: "만들고, 직접 써 보고, 틀린 걸 고치는 것. 앞으로 일할 때도 이렇게 하고 싶습니다.",
  },
};
