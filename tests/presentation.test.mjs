import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from 'playwright';
import { createPreviewServer } from '../scripts/serve.mjs';
import { slides } from '../public/content.js';

let server, browser, base;
before(async () => {
  server = createPreviewServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
  await mkdir('test-results', { recursive: true });
});
after(async () => {
  await browser?.close();
  await new Promise(resolve => server?.close(resolve));
});

test('첫 장·이전/다음 경계·키보드·진행 표시·브라우저 기록', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [], external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (!request.url().startsWith(base)) external.push(request.url()); });
  await page.goto(base);
  assert.match(await page.locator('h1').innerText(), /업무를 한눈에/);
  assert.equal(await page.locator('#previous').isDisabled(), true);
  assert.equal(await page.locator('#slide-count').textContent(), '01 / 07');
  assert.equal(await page.locator('#progress').getAttribute('aria-valuenow'), '1');
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))); });
  await page.keyboard.press('ArrowLeft');
  assert.equal(page.url(), base + '/');
  await page.screenshot({ path: 'test-results/desktop-intro.png', fullPage: true });
  for (let i = 1; i < slides.length; i++) {
    await page.locator('#next').click();
    assert.equal(new URL(page.url()).hash, `#${slides[i].id}`);
    assert.equal(await page.locator('#progress').getAttribute('aria-valuenow'), String(i + 1));
    assert.equal(await page.locator('#slide-dots [aria-current="step"]').count(), 1);
  }
  assert.equal(await page.locator('#next').isDisabled(), true);
  await page.keyboard.press('ArrowRight');
  assert.equal(new URL(page.url()).hash, '#demo');
  await page.keyboard.press('ArrowLeft');
  assert.equal(new URL(page.url()).hash, '#scope');
  await page.goBack();
  assert.equal(new URL(page.url()).hash, '#demo');
  await page.reload();
  assert.match(await page.locator('h1').innerText(), /실제 화면/);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await context.close();
});

test('목차·이미지 확대의 모달 탐색과 닫은 뒤 포커스 복원', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(base);
  await page.getByRole('button', { name: '목차 보기' }).click();
  assert.equal(await page.locator('#contents-dialog').isVisible(), true);
  await page.keyboard.press('ArrowRight');
  assert.equal(new URL(page.url()).hash, '');
  await page.locator('#contents-list [data-slide="2"]').click();
  assert.equal(await page.locator('#contents-dialog').isVisible(), false);
  assert.equal(new URL(page.url()).hash, '#notes');
  assert.equal(await page.locator('#slide-title').evaluate(e => document.activeElement === e), true);
  const expand = page.getByRole('button', { name: '선택 발주의 최신 메모 화면 확대' });
  await expand.click();
  assert.match(await page.locator('#image-caption').textContent(), /저장 전 입력 예시/);
  await page.keyboard.press('ArrowLeft');
  assert.equal(new URL(page.url()).hash, '#notes');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#image-dialog').isVisible(), false);
  assert.equal(await expand.evaluate(e => document.activeElement === e), true);
  await page.getByRole('button', { name: '목차 보기' }).click();
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('button', { name: '목차 보기' }).evaluate(e => document.activeElement === e), true);
  await context.close();
});

test('PC·태블릿·모바일 전 장의 이미지와 가로 넘침·탐색 버튼·확대 보기', async () => {
  for (const viewport of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }, { width: 1770, height: 1000 }]) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    const page = await context.newPage();
    for (const slide of slides) {
      await page.goto(`${base}/#${slide.id}`);
      await page.locator('#slide-title').waitFor();
      const metrics = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
      assert.ok(metrics.scrollWidth <= metrics.width, `${viewport.width}px ${slide.id}: overflow ${metrics.scrollWidth}`);
      for (const image of await page.locator('#slide img').all()) {
        await image.evaluate(async e => { await e.decode(); });
        assert.ok(await image.evaluate(e => e.naturalWidth > 0), `${slide.id}: missing image`);
      }
      for (const button of [page.locator('#previous'), page.locator('#next')]) {
        const bounds = await button.boundingBox();
        assert.ok(bounds.height >= 44);
        assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= viewport.width);
      }
      await page.evaluate(async () => { await document.fonts.ready; await new Promise(requestAnimationFrame); });
      const layout = await page.locator('#slide').evaluate(element => {
        const bounds = element.getBoundingClientRect();
        const copy = element.querySelector('.slide-copy').getBoundingClientRect();
        const visual = element.querySelector('.slide-visual').getBoundingClientRect();
        const note = element.querySelector('aside').getBoundingClientRect();
        return {
          display: getComputedStyle(element).display,
          noteBelow: note.top >= Math.max(copy.bottom, visual.bottom) - 1,
          noteWidth: note.width,
          slideWidth: bounds.width
        };
      });
      assert.equal(layout.display, 'grid', `${viewport.width}px ${slide.id}: slide layout`);
      assert.ok(layout.noteBelow, `${viewport.width}px ${slide.id}: note must be below content`);
      assert.ok(Math.abs(layout.noteWidth - layout.slideWidth) < 1, `${viewport.width}px ${slide.id}: note must span slide width`);
      if (viewport.width === 390 && ['orders', 'notes', 'board', 'demo'].includes(slide.id)) {
        await page.screenshot({ path: `test-results/mobile-${slide.id}.png`, fullPage: true });
        await page.locator('#show-screen').click();
        await page.screenshot({ path: `test-results/mobile-${slide.id}-detail.png`, fullPage: true });
      }
      if (viewport.width === 1440 && ['notes', 'summary', 'board'].includes(slide.id)) {
        await page.screenshot({ path: `test-results/desktop-${slide.id}.png`, fullPage: true });
      }
      if (viewport.width === 1770 && slide.id === 'notes') {
        await page.screenshot({ path: 'test-results/desktop-notes-wide.png', fullPage: true });
      }
    }
    await page.goto(`${base}/#board`);
    await page.locator('[data-image="preparation"]').click();
    assert.equal(await page.locator('#image-dialog').isVisible(), true);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    assert.equal(overflow, false);
    await page.getByRole('button', { name: '확대 화면 닫기' }).click();
    if (viewport.width < 760) {
      await page.locator('#main').evaluate(e => e.scrollTop = 400);
      await page.locator('#previous').click();
      assert.equal(await page.locator('#main').evaluate(e => e.scrollTop), 0);
    }
    await context.close();
  }
});

test('데모 3개는 새 탭으로 열고 소개 장을 유지하며 관리자 편집 링크를 노출하지 않음', async () => {
  const context = await browser.newContext();
  // 접속 대상 앱에 영향을 주지 않고 탭 이동 계약만 검증한다.
  await context.route('https://baserow.dgst.me/**', route => route.fulfill({ contentType: 'text/html', body: '<h1>Demo navigation fixture</h1>' }));
  const page = await context.newPage();
  await page.goto(`${base}/#demo`);
  const links = await page.locator('.demo-card').all();
  assert.equal(links.length, 3);
  for (const link of links) {
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.match(await link.getAttribute('rel'), /noopener/);
    const popupPromise = page.waitForEvent('popup');
    await link.click();
    const popup = await popupPromise;
    await popup.waitForLoadState();
    assert.equal(new URL(page.url()).hash, '#demo');
    assert.equal(await popup.evaluate(() => window.opener === null), true);
    await popup.close();
  }
  assert.equal(await page.locator('a[href*="/database/"], a[href*="/builder/190/"]').count(), 0);
  await context.close();
});

test('Safari/WebKit에서 모바일 다음·이전·목차·이미지 확대', async () => {
  const safari = await webkit.launch();
  try {
    const page = await safari.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.goto(base);
    await page.locator('#next').tap();
    assert.equal(new URL(page.url()).hash, '#orders');
    await page.locator('[data-image="orders"]').tap();
    assert.equal(await page.locator('#image-dialog').isVisible(), true);
    await page.getByRole('button', { name: '확대 화면 닫기' }).tap();
    await page.locator('#previous').tap();
    assert.equal(new URL(page.url()).hash, '#intro');
    await page.getByRole('button', { name: '목차 보기' }).tap();
    await page.locator('#contents-list [data-slide="6"]').tap();
    assert.equal(new URL(page.url()).hash, '#demo');
  } finally { await safari.close(); }
});

test('새 비로그인 세션·잘못된 장 주소·정적 서버의 파일 범위', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${base}/#unknown`);
  assert.match(await page.locator('h1').innerText(), /업무를 한눈에/);
  assert.deepEqual(await context.cookies(), []);
  for (const path of ['/.git/config', '/.env.swp', '/scripts/serve.mjs', '/package.json', '/%2e%2e%2fpackage.json']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 404, path);
  }
  const response = await fetch(base);
  assert.match(response.headers.get('content-security-policy'), /connect-src 'none'/);
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
  await context.close();
});

test('장 전환 방향·등장 애니메이션·동작 줄이기와 전체 화면 버튼', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(base);
  assert.ok(await page.evaluate(() => document.getAnimations().length > 0));
  await page.locator('#next').click();
  assert.equal(await page.locator('#slide').evaluate(e => e.classList.contains('enter-forward')), true);
  await page.locator('#previous').click();
  assert.equal(await page.locator('#slide').evaluate(e => e.classList.contains('enter-backward')), true);
  await page.getByRole('button', { name: '전체 화면으로 보기', exact: true }).click();
  await page.waitForFunction(() => Boolean(document.fullscreenElement));
  assert.equal(await page.evaluate(() => Boolean(document.fullscreenElement)), true);
  await page.getByRole('button', { name: '전체 화면 종료', exact: true }).click();
  await page.waitForFunction(() => !document.fullscreenElement);
  assert.equal(await page.evaluate(() => Boolean(document.fullscreenElement)), false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#next').click();
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  assert.match(await page.locator('h1').innerText(), /필요한 발주/);
  await context.close();
});
