import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkQrExpiryRisk, findLinkHost, isGoogleMapsShareLink, PROVIDERS } from './index.mjs';

test('dataset loads all 23 verified provider entries', () => {
  assert.equal(PROVIDERS.length, 23);
  for (const entry of PROVIDERS) {
    assert.ok(entry.hosts.length > 0, `empty hosts for ${entry.provider}`);
    assert.match(entry.source, /^https:\/\//, `missing https source for ${entry.provider}`);
    assert.match(entry.checked_at, /^\d{4}-\d{2}-\d{2}$/, `invalid checked_at for ${entry.provider}`);
  }
});

test('flags high-risk trial/subscription QR domains and subdomains', () => {
  const qrcg = checkQrExpiryRisk('https://qrco.de/bd1234');
  assert.equal(qrcg.risk, 'high');
  assert.equal(qrcg.classification, 'known_dynamic_qr_redirect');
  assert.match(qrcg.provider, /QR Code Generator PRO/);

  const qrioSub = checkQrExpiryRisk('https://sub.qr.io/menu');
  assert.equal(qrioSub.risk, 'high');
  assert.equal(qrioSub.provider, 'QR.io');

  const firebase = checkQrExpiryRisk('myapp.page.link/invite');
  assert.equal(firebase.risk, 'high');
  assert.match(firebase.summary, /January 11, 2027/);
});

test('does not false-positive on suffix lookalike domains', () => {
  assert.equal(findLinkHost('evil-qr.io'), null);
  const res = checkQrExpiryRisk('https://evil-qr.io/test');
  assert.equal(res.classification, 'unknown');
  assert.equal(res.risk, 'unknown');
});

test('handles goo.gl vs Google Maps share links correctly', () => {
  assert.equal(isGoogleMapsShareLink('maps.app.goo.gl', '/abc'), true);
  assert.equal(isGoogleMapsShareLink('goo.gl', '/maps/xyz'), true);
  assert.equal(isGoogleMapsShareLink('goo.gl', '/abc'), false);

  const maps = checkQrExpiryRisk('https://maps.app.goo.gl/12345');
  assert.equal(maps.classification, 'google_maps_share_link');
  assert.equal(maps.risk, 'low');

  const legacy = checkQrExpiryRisk('https://goo.gl/abcdef');
  assert.equal(legacy.classification, 'known_url_shortener');
  assert.equal(legacy.risk, 'medium');
});

test('handles frankqr.com/r/ transparently and leaves other paths unknown', () => {
  const editable = checkQrExpiryRisk('https://frankqr.com/r/menu1');
  assert.equal(editable.classification, 'frankqr_editable');
  assert.equal(editable.risk, 'low');

  const normalPage = checkQrExpiryRisk('https://frankqr.com/pricing/');
  assert.equal(normalPage.classification, 'unknown');
});

test('handles non-URL static QR payloads', () => {
  const wifi = checkQrExpiryRisk('WIFI:T:WPA;S:CafeGuest;P:coffee123;;');
  assert.equal(wifi.classification, 'non_url_static');
  assert.equal(wifi.risk, 'none');

  const email = checkQrExpiryRisk('mailto:hello@example.com');
  assert.equal(email.classification, 'non_url_static');
  assert.equal(email.risk, 'none');
});

test('CSV file exists and matches JSON domain count', () => {
  const csv = readFileSync(new URL('./data/domains.csv', import.meta.url), 'utf8').trim().split('\n');
  const totalHosts = PROVIDERS.reduce((sum, p) => sum + p.hosts.length, 0);
  assert.equal(csv.length - 1, totalHosts);
});
