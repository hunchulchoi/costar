export const demoLinks = {
  orders: 'https://baserow.dgst.me/builder/preview/190/',
  summary: 'https://baserow.dgst.me/builder/preview/190/dashboard',
  board: 'https://baserow.dgst.me/builder/preview/190/board'
};

export const images = {
  orders: { file: 'orders.png', title: '발주 목록', alt: '발주 4건의 발주번호, 고객사와 수량이 표시된 실제 Baserow 목록', caption: '발주번호·고객사·수량을 함께 비교하는 실제 화면입니다.' },
  status: { file: 'order-status.png', title: '발주별 단계와 상태', alt: '발주별 단계, 생산 완료일, 납기 상태와 승인 상태가 표시된 실제 화면', caption: '발주·일정지연·승인완료·반려 등의 상태를 확인합니다.' },
  note: { file: 'latest-note.png', title: '선택 발주의 최신 메모', alt: 'ORD-202610-004를 선택하고 생산 일정 메모를 입력한 저장 전 화면', caption: '저장 전 입력 예시입니다. 캡처 후 입력값은 지웠으며, 저장 지속성은 기존 데모 검증 기록에서 확인했습니다.' },
  summary: { file: 'summary.png', title: '전체 발주와 입고 완료', alt: '전체 발주 4건과 입고 완료 1건을 보여 주는 실제 요약 카드', caption: '2026-10-09 캡처 당시의 가상 데이터 예시: 전체 발주 4건, 입고 완료 1건.' },
  risks: { file: 'risks.png', title: '일정지연과 반려', alt: '일정지연 1건과 반려 1건을 보여 주는 실제 요약 카드', caption: '2026-10-09 캡처 당시의 가상 데이터 예시: 일정지연 1건, 반려 1건.' },
  preparation: { file: 'board-preparation.png', title: '준비·발주', alt: '준비·발주 레인에 발주 2건이 표시된 실제 단계 보드', caption: '캡처 당시 2건. 카드에서 고객, 예정일, 단계, 수량, 납기와 결재 상태를 확인합니다.' },
  production: { file: 'board-production.png', title: '생산·선적', alt: '생산·선적 레인에 발주 1건이 표시된 실제 단계 보드', caption: '캡처 당시 1건. 단계 값 변경 후 새로고침 또는 화면 이동으로 반영합니다.' },
  delivery: { file: 'board-delivery.png', title: '입고·납품', alt: '입고·납품 레인에 발주 1건이 표시된 실제 단계 보드', caption: '캡처 당시 1건. 현황 확인용 보드이며 드래그앤드롭 기능은 없습니다.' }
};

export const slides = [
  {
    id: 'intro', label: 'COSTAR 소개', eyebrow: '01 / CONNECT YOUR WORK', title: '업무를 한눈에,\n흐름을 한곳에.',
    description: '흩어진 발주 정보와 메모, 진행 상태를 한곳에서 살펴보세요. COSTAR는 팀이 같은 정보를 보며 일할 수 있도록 돕는 업무 운영 워크스페이스입니다.',
    benefit: '찾는 시간을 줄이고, 지금 살펴볼 업무에 집중합니다.',
    points: [ ['조회', '원하는 발주를 빠르게 찾기'], ['기록', '선택한 발주의 최신 메모 공유'], ['파악', '전체 현황과 단계별 업무 확인'] ],
    type: 'intro', imageKeys: ['orders'], note: '이 소개는 실제 Baserow 화면을 바탕으로 구성했습니다. 다음 버튼을 눌러 기능별로 살펴보세요.'
  },
  {
    id: 'orders', label: '발주 조회', eyebrow: '02 / FIND YOUR ORDER', title: '필요한 발주를,\n필요한 조건으로.',
    description: '발주번호로 검색하고 단계·납기·승인 조건으로 범위를 좁힙니다. 목록의 정렬 UI와 함께 고객사, 수량, 일정과 상태를 비교할 수 있습니다.',
    benefit: '담당 발주와 예외 건을 찾는 일이 한결 간단해집니다.',
    points: [ ['검색', '발주번호로 원하는 건 찾기'], ['필터', '단계·납기·승인 조건 함께 보기'], ['비교', '목록과 상태 열을 나란히 확인'] ],
    type: 'gallery', imageKeys: ['orders', 'status'], demo: 'orders', note: '앱의 조회 화면을 소개합니다. 직접 셀을 편집하는 업무표는 별도 권한이 있는 대상에게만 제공합니다.'
  },
  {
    id: 'notes', label: '최신 메모', eyebrow: '03 / KEEP THE CONTEXT', title: '오늘의 맥락을,\n발주 옆에 남기세요.',
    description: '발주를 선택하고 최신 상황을 메모로 남깁니다. 일정 확인 내용이나 다음 담당자에게 전달할 사항을 해당 발주와 함께 살펴볼 수 있습니다.',
    benefit: '발주를 찾으면 최근 공유 내용도 함께 확인할 수 있습니다.',
    points: [ ['선택', '기록할 발주를 먼저 선택'], ['입력', '최신 상황과 전달할 내용 작성'], ['저장', '기존 메모를 새 메모로 교체'] ],
    type: 'note', imageKeys: ['note'], demo: 'orders', note: '최근 메모 하나를 교체하는 방식입니다. 누적 일일 기록이나 변경 이력 기능은 아직 검증하지 않았습니다.'
  },
  {
    id: 'summary', label: '현황 집계', eyebrow: '04 / SEE THE BIG PICTURE', title: '전체 현황과 예외를,\n먼저 살펴보세요.',
    description: '발주 데이터에 연결된 요약 카드로 전체 발주, 입고 완료, 일정지연과 반려 건수를 확인합니다. 전체 흐름을 보고 우선 확인할 건을 고를 수 있습니다.',
    benefit: '목록을 하나씩 열기 전에, 살펴볼 우선순위를 잡습니다.',
    points: [ ['전체', '전체 발주와 입고 완료 건수'], ['예외', '일정지연과 반려 건수'], ['집계', '발주코드를 기준으로 개수 확인'] ],
    type: 'summary', imageKeys: ['summary', 'risks'], demo: 'summary', note: '4 / 1 / 1 / 1은 2026-10-09 검증·캡처 당시의 가상 데이터 예시입니다. 변경 반영은 새로고침 또는 화면 이동 기준입니다.'
  },
  {
    id: 'board', label: '단계별 보드', eyebrow: '05 / FOLLOW THE FLOW', title: '어디까지 왔는지,\n카드로 한눈에.',
    description: '준비·발주, 생산·선적, 입고·납품의 세 레인으로 발주를 나누어 봅니다. 각 카드에서 고객, 예정일, 수량과 상태를 함께 확인할 수 있습니다.',
    benefit: '업무가 어느 단계에 모여 있는지 쉽게 파악합니다.',
    points: [ ['준비·발주', '시연 데이터 2건'], ['생산·선적', '시연 데이터 1건'], ['입고·납품', '시연 데이터 1건'] ],
    type: 'board', imageKeys: ['preparation', 'production', 'delivery'], demo: 'board', note: '현황 확인용 단계 카드보드입니다. 드래그앤드롭은 제공하지 않으며, 단계 변경은 업무표에서 수행한 뒤 새로고침해 확인합니다.'
  },
  {
    id: 'scope', label: '확인된 범위', eyebrow: '06 / BUILT & NEXT', title: '확인된 기능부터,\n다음 확장까지.',
    description: '지금 살펴본 화면은 가상 데이터로 확인한 제안용 MVP입니다. 실제 운영에 필요한 자동화와 권한은 업무 규칙을 확정한 뒤 별도로 구현·검증할 범위입니다.',
    benefit: '현재 사용할 수 있는 기능과 다음 단계의 범위를 구분합니다.',
    type: 'scope', imageKeys: ['status'], note: '화면의 승인 상태 표시는 확인했지만, 승인 처리 자동화나 관리자 권한 검증이 완료되었다는 의미는 아닙니다.'
  },
  {
    id: 'demo', label: '데모 접속', eyebrow: '07 / TAKE A CLOSER LOOK', title: '이제 실제 화면을\n살펴볼까요?',
    description: '궁금한 화면을 새 탭에서 열어 보세요. 데모를 살펴본 뒤 돌아오면 이 소개 페이지의 현재 장을 그대로 이어 볼 수 있습니다.',
    benefit: '발주 조회부터 현황과 보드까지, 관심 있는 화면으로 바로 이동합니다.',
    type: 'demo', imageKeys: ['orders'], note: '현재 링크는 로그인과 유효한 미리보기 세션이 필요한 임시 경로입니다. 공개된 고객용 앱 주소가 아닙니다.'
  }
];
