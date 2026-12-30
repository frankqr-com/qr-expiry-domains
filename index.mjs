import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataset = JSON.parse(readFileSync(join(__dirname, 'data', 'domains.json'), 'utf8'));

export const DATASET_META = {
  schema_version: dataset.schema_version,
  dataset_version: dataset.dataset_version,
  updated_at: dataset.updated_at,
  sources_checked_at: dataset.sources_checked_at,
  license: dataset.license,
};

/** @type {ReadonlyArray<{hosts: string[], provider: string, category: string, risk: 'high'|'medium'|'low', source: string, fact: string, checked_at: string}>} */
export const PROVIDERS = Object.freeze(dataset.entries);

/** Flat host list (excludes path-scoped frankqr.com/r/ rule). */
export const DOMAIN_ENTRIES = Object.freeze(
  dataset.entries.filter((entry) => !entry.hosts.some((h) => h.includes('/'))),
);

/**
 * Match a normalized hostname against known third-party QR and short-link redirect domains.
 * Matches exact host or any subdomain (for example, sub.qr.io matches qr.io).
 * @param {string} host
 */
export function findLinkHost(host) {
  const normalized = String(host || '')
    .trim()
    .toLowerCase()
    .replace(/\.$/, '')
    .replace(/^www\./, '');
  if (!normalized) return null;
  return (
    DOMAIN_ENTRIES.find((entry) =>
      entry.hosts.some((h) => normalized === h || normalized.endsWith(`.${h}`)),
    ) ?? null
  );
}

/**
 * Google Maps share links stay active after the goo.gl deprecation.
 * @param {string} host
 * @param {string} pathname
 */
export function isGoogleMapsShareLink(host, pathname = '') {
  const normalized = String(host || '')
    .trim()
    .toLowerCase()
    .replace(/\.$/, '')
    .replace(/^www\./, '');
  return normalized === 'maps.app.goo.gl' || (normalized === 'goo.gl' && /^\/maps(\/|$)/.test(pathname));
}

/**
 * Classify a decoded QR payload or domain for redirect / expiry risk.
 * Does not make network requests. Unlisted domains return classification='unknown', never 'safe'.
 * @param {string} rawInput
 */
export function checkQrExpiryRisk(rawInput) {
  const trimmed = String(rawInput ?? '').trim();
  const isWebUrl = /^https?:\/\//i.test(trimmed);
  const hasOtherScheme = !isWebUrl && /^[a-z][a-z0-9+-]*:/i.test(trimmed);

  let parsed = null;
  if (!hasOtherScheme && trimmed) {
    try {
      parsed = new URL(isWebUrl ? trimmed : `https://${trimmed}`);
    } catch {
      parsed = null;
    }
  }

  if (!parsed || !trimmed.includes('.')) {
    return {
      input: trimmed,
      classification: 'non_url_static',
      risk: 'none',
      provider: null,
      source: null,
      summary: 'Non-URL payload (text, Wi-Fi, vCard, SMS, email, etc.). Encoded directly in the QR modules and does not depend on a redirect server.',
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/\.$/, '').replace(/^www\./, '');

  if (host === 'frankqr.com' && parsed.pathname.startsWith('/r/')) {
    const entry = PROVIDERS.find((e) => e.hosts.includes('frankqr.com/r/'));
    return {
      input: trimmed,
      host,
      classification: 'frankqr_editable',
      risk: 'low',
      provider: entry?.provider ?? 'FrankQR',
      source: entry?.source ?? 'https://frankqr.com/pricing/',
      summary: entry?.fact ?? 'FrankQR editable redirect with one-time payment; still depends on FrankQR running the redirect.',
    };
  }

  if (isGoogleMapsShareLink(host, parsed.pathname)) {
    return {
      input: trimmed,
      host,
      classification: 'google_maps_share_link',
      risk: 'low',
      provider: 'Google Maps',
      source: 'https://developers.googleblog.com/en/google-url-shortener-links-will-no-longer-be-available/',
      summary: 'Google Maps share link. Google states Maps sharing links remain active after the goo.gl shutdown.',
    };
  }

  const known = findLinkHost(host);
  if (known) {
    return {
      input: trimmed,
      host,
      classification: known.category === 'url_shortener' ? 'known_url_shortener' : 'known_dynamic_qr_redirect',
      risk: known.risk,
      provider: known.provider,
      source: known.source,
      summary: known.fact,
    };
  }

  return {
    input: trimmed,
    host,
    classification: 'unknown',
    risk: 'unknown',
    provider: null,
    source: null,
    summary: 'Host is not in the verified redirect list. This means unknown, not safe: verify whether you control the domain before printing.',
  };
}
