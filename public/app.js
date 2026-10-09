import { slides, images, demoLinks } from './content.js';

const $ = selector => document.querySelector(selector);
const slideElement = $('#slide');
const contentsDialog = $('#contents-dialog');
const imageDialog = $('#image-dialog');
let current = 0;
let direction = 1;
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function imageButton(key, className = '') {
  const image = images[key];
  return `<figure class="screen-figure ${className}"><button class="screen-button" data-image="${key}" aria-label="${image.title} 화면 확대"><img src="./assets/screens/${image.file}" alt="${image.alt}" decoding="async"><span class="expand-hint" aria-hidden="true">↗ 확대 보기</span></button><figcaption>${image.title}</figcaption></figure>`;
}

function demoLink(key, label, className = 'button button-secondary') {
  return `<a class="${className}" href="${demoLinks[key]}" target="_blank" rel="noopener noreferrer" aria-label="${label} (새 탭, 로그인 필요한 임시 미리보기)">${label} <span aria-hidden="true">↗</span></a>`;
}

function visual(slide) {
  switch (slide.type) {
    case 'intro': return `<div class="intro-visual"><div class="visual-heading"><span class="status-dot"></span> 하나의 발주, 연결되는 업무</div>${imageButton('orders')}<div class="workflow" aria-label="조회, 기록, 현황 확인"><span>발주 조회</span><span aria-hidden="true">→</span><span>메모 기록</span><span aria-hidden="true">→</span><span>현황 확인</span></div><div class="visual-foot"><span>실제 화면으로 보는 COSTAR</span><span>Baserow MVP</span></div></div>`;
    case 'gallery': return `<div class="gallery-visual"><div class="visual-heading">발주 정보와 상태를 함께</div>${slide.imageKeys.map(key => imageButton(key)).join('')}<p class="capture-note">가상 데이터 4건 · 실제 Baserow 화면</p></div>`;
    case 'note': return `<div class="note-visual"><div class="visual-heading">선택한 발주에 최신 메모 기록</div>${imageButton('note')}<div class="small-callout"><span aria-hidden="true">ⓘ</span><p>캡처는 <strong>저장 전 입력 예시</strong>입니다. 저장 알림과 저장 후 유지 동작은 기존 데모 검증에서 확인했습니다.</p></div></div>`;
    case 'summary': return `<div class="summary-visual"><div class="visual-heading">현황 요약 <span class="capture-badge">캡처 당시 예시</span></div><div class="summary-images">${slide.imageKeys.map(key => imageButton(key)).join('')}</div><p class="capture-note">전체 4 · 입고 완료 1 · 일정지연 1 · 반려 1</p></div>`;
    case 'board': return `<div class="board-visual"><div class="visual-heading">발주가 지나가는 세 단계</div><div class="board-images">${slide.imageKeys.map(key => imageButton(key)).join('')}</div><p class="capture-note">캡처 당시 2 / 1 / 1건 · 클릭하면 각 레인을 확대합니다.</p></div>`;
    case 'scope': return `<div class="scope-visual"><section class="scope-block"><p class="scope-kicker"><span aria-hidden="true">✓</span> 시연 데이터에서 확인</p><h3>현재 살펴볼 수 있는 기능</h3><ul><li>발주 검색·필터와 목록 표시</li><li>최근 메모 저장과 재접속 후 유지</li><li>발주코드 개수 기반 현황 집계</li><li>새로고침 후 단계별 카드 표시</li></ul></section><section class="scope-block scope-next"><p class="scope-kicker">다음 단계 · 미검증</p><h3>업무 규칙과 함께 확장</h3><p>승인 자동화 · 누적 이력 · 첨부 검증<br>인증·행 권한 · 동시성 · 백업·복구</p><p class="scope-detail">실시간 자동 갱신과 드래그앤드롭은 현재 기능으로 소개하지 않습니다.</p></section></div>`;
    case 'demo': return `<div class="demo-visual"><div class="visual-heading">관심 있는 화면부터 시작하세요</div><div class="demo-options">${[['orders', '01', '발주·메모', '발주를 찾고, 최신 공유 내용을 확인합니다.'], ['summary', '02', '현황 요약', '전체 현황과 일정지연·반려 건수를 봅니다.'], ['board', '03', '진행 보드', '단계별로 모인 발주 카드를 살펴봅니다.']].map(([key, number, label, description]) => `<a class="demo-card" href="${demoLinks[key]}" target="_blank" rel="noopener noreferrer" aria-label="${label} 데모 (새 탭, 로그인 필요한 임시 미리보기)"><span class="demo-number">${number}</span><span><strong>${label}</strong><span>${description}</span></span><span class="demo-arrow" aria-hidden="true">↗</span></a>`).join('')}</div><div class="small-callout"><span aria-hidden="true">ⓘ</span><p>접속이 만료되면 Baserow에 로그인한 뒤, 권한 있는 담당자가 Builder의 <strong>미리보기</strong>에서 세션을 갱신해야 합니다.</p></div><p class="capture-note">직접 편집 업무표는 권한이 확인된 대상에게 별도로 안내합니다.</p></div>`;
  }
}

function render({ focus = false } = {}) {
  const slide = slides[current];
  slideElement.className = `slide slide-type-${slide.type} ${direction < 0 ? 'enter-backward' : 'enter-forward'}`;
  slideElement.setAttribute('aria-label', `${current + 1} / ${slides.length}`);
  slideElement.innerHTML = `<div class="slide-copy"><p class="eyebrow">${slide.eyebrow}</p><h1 id="slide-title" tabindex="-1">${slide.title.split('\n').map((line, i) => `<span class="title-line ${i === 1 ? 'title-accent' : ''}">${escapeHTML(line)}</span>`).join('')}</h1><p class="description">${slide.description}</p><p class="benefit"><span aria-hidden="true">↗</span> ${slide.benefit}</p>${slide.points ? `<ul class="feature-points">${slide.points.map(([name, text]) => `<li><span>${name}</span><p>${text}</p></li>`).join('')}</ul>` : ''}${slide.demo ? `<div class="inline-demo">${demoLink(slide.demo, '실제 데모 보기')}<span>로그인 필요 · 임시 미리보기</span></div>` : ''}<button class="show-screen" id="show-screen">${['scope', 'demo'].includes(slide.type) ? '내용 더 보기' : '실제 화면 보기'} <span aria-hidden="true">↓</span></button></div><div class="slide-visual">${visual(slide)}</div><aside class="slide-note"><span class="note-label">알아두세요</span><p>${slide.note}</p></aside>`;
  $('#slide-count').textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  $('#section-name').textContent = slide.label;
  $('#progress-fill').style.transform = `scaleX(${(current + 1) / slides.length})`;
  $('#chapter-number').textContent = String(current + 1).padStart(2, '0');
  $('#progress').setAttribute('aria-valuenow', current + 1);
  $('#progress').setAttribute('aria-valuetext', `${current + 1} / ${slides.length}장, ${slide.label}`);
  $('#previous').disabled = current === 0;
  $('#next').disabled = current === slides.length - 1;
  $('#next').innerHTML = current === slides.length - 1 ? '마지막 장 <span aria-hidden="true">✓</span>' : '다음 <span aria-hidden="true">→</span>';
  document.querySelectorAll('[data-slide]').forEach(button => {
    const active = Number(button.dataset.slide) === current;
    button.toggleAttribute('aria-current', active);
    if (active) button.setAttribute('aria-current', 'step');
  });
  document.title = `COSTAR · ${slide.label}`;
  if (focus) $('#slide-title').focus({ preventScroll: true });
}

function go(index, { focus = false } = {}) {
  if (index < 0 || index >= slides.length || index === current) return;
  direction = index > current ? 1 : -1;
  current = index;
  history.pushState(null, '', `#${slides[current].id}`);
  render({ focus });
  $('#main').scrollTop = 0;
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function fromHash() {
  const index = slides.findIndex(slide => `#${slide.id}` === location.hash);
  direction = index >= 0 && index < current ? -1 : 1;
  current = index >= 0 ? index : 0;
  render();
  $('#main').scrollTop = 0;
}

$('#slide-dots').innerHTML = slides.map((slide, i) => `<button class="slide-dot" data-slide="${i}" aria-label="${i + 1}장 ${slide.label}"><span></span></button>`).join('');
$('#contents-list').innerHTML = slides.map((slide, i) => `<button class="contents-item" data-slide="${i}"><span class="contents-number">${String(i + 1).padStart(2, '0')}</span><span><strong>${slide.label}</strong><span>${escapeHTML(slide.title.replace('\n', ' '))}</span></span><span class="contents-arrow" aria-hidden="true">↗</span></button>`).join('');
$('#previous').addEventListener('click', () => go(current - 1, { focus: true }));
$('#next').addEventListener('click', () => go(current + 1, { focus: true }));
$('#open-contents').addEventListener('click', () => contentsDialog.showModal());
$('#fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else $('#presentation-status').textContent = '이 브라우저는 전체 화면 전환을 지원하지 않습니다.';
  } catch { $('#presentation-status').textContent = '전체 화면 전환을 사용할 수 없습니다. 브라우저의 전체 화면 기능을 이용해 주세요.'; }
});
document.addEventListener('fullscreenchange', () => {
  $('#fullscreen').setAttribute('aria-label', document.fullscreenElement ? '전체 화면 종료' : '전체 화면으로 보기');
  $('.fullscreen-label').textContent = document.fullscreenElement ? '전체 화면 종료' : '전체 화면';
});

document.addEventListener('click', event => {
  if (event.target.closest('#show-screen')) $('.slide-visual').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  const selector = event.target.closest('[data-slide]');
  if (selector) {
    const fromContents = contentsDialog.open;
    if (fromContents) contentsDialog.close();
    go(Number(selector.dataset.slide), { focus: true });
    if (fromContents) $('#slide-title').focus({ preventScroll: true });
  }
  const imageTarget = event.target.closest('[data-image]');
  if (imageTarget) {
    const image = images[imageTarget.dataset.image];
    $('#image-title').textContent = image.title;
    $('#expanded-image').src = `./assets/screens/${image.file}`;
    $('#expanded-image').alt = image.alt;
    $('#image-caption').textContent = image.caption;
    imageDialog.showModal();
  }
  const close = event.target.closest('[data-close]');
  if (close) document.getElementById(close.dataset.close).close();
});

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || contentsDialog.open || imageDialog.open || event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    go(current + (event.key === 'ArrowRight' ? 1 : -1), { focus: true });
  }
});

for (const dialog of [contentsDialog, imageDialog]) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}
window.addEventListener('hashchange', fromHash);
window.addEventListener('popstate', fromHash);
fromHash();
