/* ============================================================
   Scenario data — Fencing Sabre, international competition
   Each scenario is self-contained. To add/edit scenarios,
   edit only this file. Media filenames map to /assets/scenarios/.
   ============================================================ */

const SCENARIOS = [
  {
    id: "touche-conceded",
    media: "assets/scenarios/01-touche.jpg",   // drop a file here to replace placeholder
    phase: "16강 · 1피리어드",
    you:   { name: "한국", flag: "KOR", score: 6 },
    opp:   { name: "상대", flag: "OPP", score: 9 },
    flashScore: "you",         // which score animates on entry
    cue: "투셰 실점 직후",
    pressure: "연속 세 번 빼앗겼다. 상대 응원이 커진다.",
    sub: "심판이 다음 앙가르드를 부른다. 머리가 뜨겁다. 다음 한 점 안에 결정해야 한다.",
    countdown: { from: 5, label: "다음 <b>앙가르드 콜</b>까지" },
    prompt: "지금 이 순간, 너는?",
    choices: [
      { key: "A", text: "방금 놓친 동작을 머릿속으로 되감으며 왜 당했는지 따진다." },
      { key: "B", text: "마스크 안에서 숨을 한 번 내쉬고, 다음 한 점만 본다." },
      { key: "C", text: "상대 기세에 눌리지 않으려 더 빠르고 공격적으로 나간다." }
    ],
    feedback: {
      A: {
        tier: "alert",
        title: "과거에 묶였다",
        what: "이미 끝난 점수를 분석하는 건 지금 피스트 위 정보가 아니다. <b>반추(rumination)</b>는 다음 동작에 쓸 주의를 과거로 끌어간다 — 가장 자주, 가장 조용히 무너지는 경로다.",
        next: "다음 액션에서 반응이 반 박자 늦는다.",
        nextLbl: "예상되는 결과"
      },
      B: {
        tier: "steady",
        title: "현재로 돌아왔다",
        what: "날숨을 길게 한 번 — 각성을 즉시 낮추는 가장 빠른 스위치다. 그리고 시야를 <b>'다음 한 점'</b>으로 좁히면 통제할 수 없는 점수판 대신 통제 가능한 다음 동작에 주의가 고정된다.",
        next: "리셋된 상태로 다음 앙가르드에 선다.",
        nextLbl: "이어지는 흐름"
      },
      C: {
        tier: "warn",
        title: "각성이 동작을 앞질렀다",
        what: "기세를 되찾으려는 의도는 맞다. 다만 정리되지 않은 가속은 <b>무리한 거리</b>와 성급한 공격으로 이어지기 쉽다. 각성이 높아진 채 속도만 올리면 상대 카운터에 노출된다.",
        next: "한 점은 따라가도, 다음 실점 위험이 커진다.",
        nextLbl: "예상되는 결과"
      }
    }
  },

  {
    id: "bad-call",
    media: "assets/scenarios/02-call.jpg",
    phase: "8강 · 2피리어드",
    you:   { name: "한국", flag: "KOR", score: 11 },
    opp:   { name: "상대", flag: "OPP", score: 11 },
    flashScore: "opp",
    cue: "판정 번복",
    pressure: "비디오 판독 후, 네 포인트가 상대에게 넘어갔다.",
    sub: "명백한 우선권이라 생각했다. 관중석이 술렁인다. 부당하다는 감정이 차오른다.",
    countdown: { from: 6, label: "감정이 <b>다음 동작</b>을 지배하기 전" },
    prompt: "판정은 바뀌지 않는다. 너는?",
    choices: [
      { key: "A", text: "심판에게 강하게 어필하며 판정의 부당함을 항의한다." },
      { key: "B", text: "그립의 힘을 풀고, 통제할 수 있는 다음 액션으로 넘어간다." },
      { key: "C", text: "억울함을 품은 채 일단 다음 동작에 들어간다." }
    ],
    feedback: {
      A: {
        tier: "warn",
        title: "통제 밖에 에너지를 썼다",
        what: "어필 자체가 틀린 건 아니다. 다만 판정은 <b>네 통제 밖</b>이고, 항의에 쏟은 각성은 그대로 다음 동작까지 끌고 간다. 분노를 억누르며 검을 들면 그 억제가 작업기억을 갉아먹는다.",
        next: "판정은 그대로, 각성만 높은 채 재개된다.",
        nextLbl: "예상되는 결과"
      },
      B: {
        tier: "steady",
        title: "통제 가능한 것으로 전환했다",
        what: "<b>통제 분리</b> — \"판정은 밖, 다음 동작은 안\". 그립 이완이라는 신체 신호가 분노 반응을 끊고, 주의를 즉시 실행 가능한 행동으로 옮긴다. 동점 상황에서 가장 단단한 선택이다.",
        next: "감정을 닫고 11-11에서 다시 시작한다.",
        nextLbl: "이어지는 흐름"
      },
      C: {
        tier: "alert",
        title: "억울함을 끌고 들어갔다",
        what: "겉으로는 넘어간 듯하지만 해소되지 않은 분노는 <b>주의를 분산</b>시킨다. 다음 액션을 하면서도 일부는 방금 판정에 묶여 있다 — 정작 봐야 할 상대 칼끝을 놓친다.",
        next: "집중이 분산된 채 결정적 동점 국면에 들어간다.",
        nextLbl: "예상되는 결과"
      }
    }
  },

  {
    id: "match-point",
    media: "assets/scenarios/03-matchpoint.jpg",
    phase: "준결승 · 결정 라운드",
    you:   { name: "한국", flag: "KOR", score: 14 },
    opp:   { name: "상대", flag: "OPP", score: 14 },
    flashScore: "you",
    cue: "더블 매치포인트",
    pressure: "14-14. 다음 한 점이 결승행을 가른다.",
    sub: "심장이 목까지 올라온다. 손끝이 떨린다. 모두가 이 한 번의 액션을 보고 있다.",
    countdown: { from: 5, label: "앙가르드 — <b>피스트에 서기</b> 전" },
    prompt: "마지막 한 점 직전, 너는?",
    choices: [
      { key: "A", text: "'실수하면 안 된다, 절대 지면 안 된다'고 되뇐다." },
      { key: "B", text: "이 떨림을 '몸이 준비됐다'는 신호로 받아들이고 첫 동작 하나에만 집중한다." },
      { key: "C", text: "이기는 장면을 떠올리며 결과를 상상한다." }
    ],
    feedback: {
      A: {
        tier: "alert",
        title: "회피가 떨림을 키웠다",
        what: "\"실수하면 안 된다\"는 <b>회피 표현</b>이다 — 피하려는 대상을 오히려 더 떠올리게 만든다(역설적 반동). 위협으로 해석된 각성은 미세한 근육 통제를 흔든다. 사브르의 첫 스텝이 굳는다.",
        next: "몸이 경직된 채 첫 동작에 들어간다.",
        nextLbl: "예상되는 결과"
      },
      B: {
        tier: "steady",
        title: "각성을 연료로 바꿨다",
        what: "떨림 자체가 문제가 아니다 — 그걸 '위협'으로 부를지 '준비 완료'로 부를지가 수행을 가른다(<b>각성 재명명</b>). 같은 심박을 challenge로 범주화하고 첫 동작 하나로 시야를 좁히면, 각성이 반응 속도를 떠받친다.",
        next: "준비된 상태로 결정 액션에 들어간다.",
        nextLbl: "이어지는 흐름"
      },
      C: {
        tier: "warn",
        title: "결과로 시선이 갔다",
        what: "긍정적 상상은 회피보다 낫지만, <b>결과</b>(이기는 장면)에 주의를 두면 정작 지금 실행할 <b>과정</b>(거리·타이밍·첫 스텝)에서 시선이 뜬다. 결정적 순간일수록 과정 단서가 결과 이미지를 이긴다.",
        next: "동작은 나가지만 첫 타이밍이 미세하게 흐려진다.",
        nextLbl: "예상되는 결과"
      }
    }
  },

  {
    id: "set-break",
    media: "assets/scenarios/04-break.jpg",
    phase: "결승 · 피리어드 간 휴식",
    you:   { name: "한국", flag: "KOR", score: 8 },
    opp:   { name: "상대", flag: "OPP", score: 5 },
    flashScore: "you",
    cue: "1분 휴식 · 리드 중",
    pressure: "8-5로 앞선다. 1분의 휴식이 주어진다.",
    sub: "리드를 지켜야 한다는 생각이 든다. 앉아 있는 1분 동안 머릿속이 바빠진다. — 결승에서, 앞설 때.",
    countdown: { from: 6, label: "피스트 복귀까지 <b>남은 시간</b>" },
    prompt: "이 1분을 너는 어떻게 쓰나?",
    choices: [
      { key: "A", text: "남은 점수 차를 계산하며 어떻게 지킬지 머릿속으로 굴린다." },
      { key: "B", text: "가벼운 움직임으로 몸을 깨우고, 다음 피리어드 첫 액션 하나만 그린다." },
      { key: "C", text: "완전히 긴장을 풀고 쉬면서 몸을 식힌다." }
    ],
    feedback: {
      A: {
        tier: "warn",
        title: "수성 모드에 갇혔다",
        what: "리드를 '지킨다'는 사고는 시선을 미래의 결과로 보낸다. 오지 않은 고비를 미리 감시하면서(<b>선행적 monitoring</b>) 주의 자원이 샌다 — 앞설 때 무너지는 선수의 전형적 경로다.",
        next: "수비적으로 위축돼 상대에게 흐름을 내준다.",
        nextLbl: "예상되는 결과"
      },
      B: {
        tier: "steady",
        title: "주의를 과제에 고정했다",
        what: "가벼운 움직임이 각성을 경기 수준으로 유지하고(완전히 식지 않게), <b>다음 첫 액션</b> 하나로 시야를 좁히면 결과 감시 대신 실행에 주의가 묶인다. 리드 상황을 공격적으로 이어가는 선택이다.",
        next: "흐름을 유지한 채 다음 피리어드를 시작한다.",
        nextLbl: "이어지는 흐름"
      },
      C: {
        tier: "alert",
        title: "각성이 식었다",
        what: "쉬는 건 자연스럽지만 1분간 완전히 이완하면 경기 각성이 <b>임계 아래로</b> 떨어진다. 다시 올리는 데 시간이 걸리고, 그 사이 첫 두세 점을 내주기 쉽다. 휴식과 각성 유지는 다르다.",
        next: "재개 직후 반 박자 느린 상태로 시작한다.",
        nextLbl: "예상되는 결과"
      }
    }
  }
];

/* Recovery routine — shared across scenarios: breath → gaze → first move */
const RECOVERY = {
  steps: [
    { ico: "🫁", nm: "호흡", sub: "날숨을 길게", phase: ["들이쉬기", "참기", "내쉬기", "참기"], timing: [4, 2, 6, 2] },
    { ico: "👁", nm: "시선", sub: "한 점 고정", phase: ["시선 한 점에", "—", "—", "—"], timing: [0,0,0,0] },
    { ico: "⚔", nm: "첫 동작", sub: "하나만", phase: ["첫 액션 그리기", "—", "—", "—"], timing: [0,0,0,0] }
  ],
  cues: [
    "마스크 안에서 <b>날숨을 길게</b>. 들이쉬는 것보다 내쉬는 걸 길게 — 각성이 내려간다.",
    "검 끝, 혹은 피스트의 <b>한 점</b>에 시선을 고정한다. 흩어진 주의가 한곳으로 모인다.",
    "다음 <b>첫 동작 하나</b>만 머릿속에 그린다. 결과가 아니라, 지금 할 한 번의 액션."
  ]
};
