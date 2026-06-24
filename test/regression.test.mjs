// 회귀 테스트 — 음력/윤달 변환 + 앱 구조·기능 마커 점검
// 실행: npm install lunar-javascript && node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import lunar from 'lunar-javascript';

const { Lunar, LunarYear } = lunar;
const __dirname = dirname(fileURLToPath(import.meta.url));

function solarOf(y, m, d, leap = false) {
  for (const ly of [y, y - 1, y + 1]) {
    let mo = m;
    if (leap) { let lm = 0; try { lm = LunarYear.fromYear(ly).getLeapMonth(); } catch {} mo = lm === m ? -m : m; }
    for (const dd of [d, d === 30 ? 29 : null]) {
      if (!dd) continue;
      try { const s = Lunar.fromYmd(ly, mo, dd).getSolar(); if (s.getYear() === y) return `${s.getMonth()}/${s.getDay()}`; } catch {}
    }
  }
  return null;
}

test('명절 앵커가 공인 만세력과 일치', () => {
  assert.equal(solarOf(2024, 1, 1), '2/10');
  assert.equal(solarOf(2025, 1, 1), '1/29');
  assert.equal(solarOf(2026, 1, 1), '2/17');
  assert.equal(solarOf(2025, 8, 15), '10/6');
  assert.equal(solarOf(2026, 8, 15), '9/25');
  assert.equal(solarOf(2026, 4, 8), '5/24');
});

test('윤달: 음수월 변환과 평달 폴백', () => {
  assert.equal(solarOf(2025, 6, 15, true), '8/8');
  assert.equal(solarOf(2026, 6, 15, true), solarOf(2026, 6, 15, false));
});

test('윤달 목록 KASI 일치(샘플)', () => {
  assert.equal(LunarYear.fromYear(2025).getLeapMonth(), 6);
  assert.equal(LunarYear.fromYear(2033).getLeapMonth(), 11);
});

test('index.html 핵심 구조·기능 마커 존재', () => {
  const html = readFileSync(join(__dirname, '..', 'index.html'), 'utf-8');
  for (const marker of [
    'lunarToSolarInYear', 'getDisplayDate', 'resolveMonth',
    'function exportICS', 'function exportICSApple', 'RSCALE=CHINESE', 'ICS_YEARS_AHEAD = 30',
    'initPwa', 'registerUpdateFlow', 'initNotifications',
    'idbOpen', 'loadFromLocalStorage',
    'setupAutoBackup', 'id="autobackup-btn"', 'showSaveFilePicker',
    'syncTeamList', 'mergeTeam', 'id="teamlist-btn"',
    'id="add-leap"', 'id="boundary-toggle"', 'id="export-ics"',
    'manifest.webmanifest', 'service-worker.js'
  ]) {
    assert.ok(html.includes(marker), `index.html 마커 누락: ${marker}`);
  }
  assert.ok(html.trimEnd().endsWith('</html>'), 'index.html이 </html>로 끝나야 함');
});
