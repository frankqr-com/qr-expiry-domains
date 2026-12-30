# qr-expiry-domains

An open, source-verified dataset and zero-dependency JavaScript helper for identifying dynamic QR code and URL-shortener redirect hosts that can deactivate or pause printed QR codes after a trial expires, a subscription ends, or a redirect service shuts down.

Maintained by [FrankQR](https://frankqr.com) (`hello@frankqr.com`). Every provider entry cites an official page from the service that runs the domain. Unlisted domains always return `unknown`, never `safe`.

- **Dataset version:** `1.0.0` (updated `2026-12-30`, provider sources checked `2026-12-22`)
- **Coverage:** 45 host rules across 23 providers (`data/domains.json` and `data/domains.csv`)
- **License:** MIT
- **Canonical page & live table:** [https://frankqr.com/qr-expiry-domains/](https://frankqr.com/qr-expiry-domains/)
- **Zenodo DOI:** [10.5281/zenodo.25793460](https://doi.org/10.5281/zenodo.25793460)
- **Mirrors:** [npm (`qr-expiry-domains`)](https://www.npmjs.com/package/qr-expiry-domains) | [Hugging Face Datasets](https://huggingface.co/datasets/pavelbelov92/qr-expiry-domains) | [Kaggle Datasets](https://www.kaggle.com/datasets/pavelbelov26/qr-expiry-domains-45-verified-redirect-hosts)
- **Related guide & live API:** [Do QR codes expire?](https://frankqr.com/do-qr-codes-expire/) | [Free REST & MCP API](https://frankqr.com/api/)

## Why this dataset exists

Static QR codes store the target URL directly inside the black-and-white pattern. They keep working as long as the destination site stays online.

Dynamic QR codes and URL shorteners encode an intermediate redirect host (such as `qrco.de`, `qr.io`, `qr1.be`, or `page.link`). If a free trial expires, a paid plan lapses, or the short-link service closes (for example, Google Firebase Dynamic Links on `page.link`, scheduled to stop on January 11, 2027), already-printed flyers, menus, posters, and packaging stop opening the target page.

This repository gives developers, print shops, librarians, and preflight tools a neutral, cited host list they can check offline without making HTTP requests.

## Risk classification methodology

| Level | Meaning |
|---|---|
| `high` | The provider's own documentation states dynamic codes deactivate or pause when a trial or paid plan ends, or the host has an announced shutdown date. |
| `medium` | The host is a verified third-party dynamic-QR or short-link redirect operated by another company, without a documented trial-expiry cutoff found at check time. |
| `low` | Documented non-subscription or platform-native redirect (`frankqr.com/r/`, Google Maps share links) that still depends on the operator keeping the redirect online. |
| `none` | Non-URL static QR payload (plain text, Wi-Fi config, vCard, `mailto:`, `tel:`, `sms:`). |
| `unknown` | Domain is not in this list. `unknown` does not mean `safe`; confirm who owns the domain before printing. |

## Files

- `data/domains.json`: structured registry grouped by provider, with official `source` URLs, `fact` summaries, and `checked_at` dates.
- `data/domains.csv`: flat table (`domain,provider,category,risk,source_url,fact,checked_at`) ready for spreadsheets, SQL, pandas, Kaggle, and Hugging Face.
- `index.mjs` + `index.d.ts`: zero-dependency Node.js / ESM module exporting `checkQrExpiryRisk`, `findLinkHost`, `isGoogleMapsShareLink`, and `PROVIDERS`.
- `CITATION.cff`: citation metadata for Zenodo DOI and academic references.

## Quick usage

### JavaScript / Node.js

```bash
npm install qr-expiry-domains
```

```js
import { checkQrExpiryRisk } from 'qr-expiry-domains';

console.log(checkQrExpiryRisk('https://qrco.de/abc123'));
// {
//   input: 'https://qrco.de/abc123',
//   host: 'qrco.de',
//   classification: 'known_dynamic_qr_redirect',
//   risk: 'high',
//   provider: 'QR Code Generator PRO (QRCG by Bitly)',
//   source: 'https://support.qr-code-generator.com/...',
//   summary: 'Its help center says dynamic codes made in the free trial are deactivated when it ends.'
// }

console.log(checkQrExpiryRisk('https://example.com/menu'));
// { classification: 'unknown', risk: 'unknown', ... }
```

### Python (pandas / stdlib)

```python
import csv
import urllib.request

url = "https://raw.githubusercontent.com/frankqr-com/qr-expiry-domains/main/data/domains.csv"
with urllib.request.urlopen(url) as resp:
    rows = list(csv.DictReader(line.decode("utf-8") for line in resp))

high_risk = [r["domain"] for r in rows if r["risk"] == "high"]
print(len(high_risk), high_risk[:5])
```

### Hosted API & MCP

The same host table powers the free unauthenticated endpoint on FrankQR:

- REST JSON check: `GET https://frankqr.com/api/v1/qr?data=https://qrco.de/abc123&format=json`
- Remote MCP server (`check_qr_expiry_risk`): `https://frankqr.com/mcp`

## Verified provider table (`2026-12-22`)

| Provider | Domains | Risk | Documented behavior & official source |
|---|---|---|---|
| QR Code Generator PRO (QRCG by Bitly) | `qrco.de`, `l.ead.me`, `q-r.to` | `high` | Dynamic codes made in the free trial deactivate when it ends ([source](https://support.qr-code-generator.com/hc/en-us/articles/7664232533133-Why-did-a-QR-Code-or-link-bring-me-to-the-Help-Center)). |
| QR TIGER | `qr1.be` | `high` | Dynamic codes become invalid when the paid plan expires ([source](https://qrtiger.helpscoutdocs.com/article/141-how-do-i-know-if-my-qr-code-is-static-or-dynamic)). |
| QR.io | `qr.io`, `qr.link`, `qr.codes` | `high` | Dynamic codes pause when the free trial ends ([source](https://qr.codes/)). |
| Uniqode (formerly Beaconstac) | `qrcodes.pro` | `high` | Dynamic codes stop when the trial or plan ends ([source](https://docs.uniqode.com/en/articles/5039457-setting-up-your-custom-domain)). |
| Hovercode | `hov.to`, `scango.to` | `high` | Codes beyond the free allowance pause if the paid plan is canceled ([source](https://hovercode.com/blog/custom-domains-for-more-reliable-dynamic-qr-codes/)). |
| Google (Firebase Dynamic Links) | `page.link` | `high` | Google states all Firebase Dynamic Links stop working on January 11, 2027 ([source](https://firebase.google.com/support/dynamic-links-faq)). |
| The QR Code Generator (TQRCG) | `qr-codes.io` | `medium` | Third-party redirect host operated by Uniqode ([source](https://qr-codes.io/)). |
| ME-QR | `me-qr.com` | `medium` | No stated expiration time; scans on the free plan may show ads ([source](https://me-qr.com/)). |
| Flowcode | `flowcode.com`, `flow.page`, `flowto.it`, `flow2.it` | `medium` | Third-party redirect host ([source](https://help.flowcode.com/en/articles/6927425-white-label-overview-faq)). |
| QRStuff | `qrs.ly` | `medium` | Third-party redirect host ([source](https://www.qrstuff.com/url-shortener)). |
| Scanova | `scnv.io` | `medium` | Third-party redirect host ([source](https://support.scanova.io/hc/en-us/articles/38649069650201-Custom-Short-URL)). |
| QRCodeChimp | `qrcc.me`, `linko.page` | `medium` | Third-party redirect host ([source](https://www.qrcodechimp.com/qr-code-white-label-with-qrcodechimp-the-complete-guide/)). |
| QRFY | `qrfy.io` | `medium` | Third-party redirect host ([source](https://qrfy.io/)). |
| QR Planet | `qrd.by`, `qr.vc` | `medium` | Third-party redirect host ([source](https://qrplanet.com/help/article/what-is-a-shortened-vanity-url-in-a-qr-code)). |
| QRCodeKIT | `uqr.to`, `qrkit.co`, `qr2.mobi`, `qrly.me`, `qr2.info`, `qrto.mobi`, `qrbridge.me`, `qrbridge.co`, `checkd.info`, `checkthe.info` | `medium` | Third-party redirect hosts listed on QRCodeKIT's abuse page ([source](https://qrcodekit.com/report-abuse/)). |
| Unitag | `opn.to`, `eqrco.de`, `eqrcode.co`, `qrcode.link` | `medium` | Third-party short domains ([source](https://www.unitag.io/short-domains)). |
| Bitly | `bit.ly` | `medium` | Third-party URL shortener ([source](https://bitly.com/)). |
| TinyURL | `tinyurl.com` | `medium` | Third-party URL shortener ([source](https://tinyurl.com/)). |
| Rebrandly | `rebrand.ly` | `medium` | Third-party URL shortener ([source](https://www.rebrand.ly/)). |
| Cuttly | `cutt.ly` | `medium` | Third-party URL shortener ([source](https://cutt.ly/)). |
| X (Twitter) | `t.co` | `medium` | Third-party URL shortener ([source](https://help.x.com/en/using-x/url-shortener)). |
| Google (`goo.gl`) | `goo.gl` | `medium` | Inactive links stopped in August 2025; Google Maps share links (`maps.app.goo.gl`, `goo.gl/maps`) keep working ([source](https://developers.googleblog.com/en/google-url-shortener-links-will-no-longer-be-available/)). |
| FrankQR (maintainer) | `frankqr.com/r/` | `low` | One-time paid editable redirect with no subscription; still depends on FrankQR running the redirect ([source](https://frankqr.com/pricing/)). |

## Contributing and corrections

If a provider changed its domain list, pricing terms, or shutdown date, open an issue or pull request with:

1. The exact hostname.
2. An official URL from the provider confirming domain ownership or expiry terms.
3. The date you checked the page (`YYYY-MM-DD`).

Entries without an official primary source are not merged.
