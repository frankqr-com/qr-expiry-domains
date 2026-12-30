---
license: mit
task_categories:
  - tabular-classification
  - text-classification
language:
  - en
tags:
  - qr-code
  - dynamic-qr
  - url-shortener
  - link-rot
  - print-preflight
  - web-infrastructure
pretty_name: QR Expiry Domains (Verified Dynamic QR & Short-Link Registry)
size_categories:
  - n<1K
---

# QR Expiry Domains (Verified Registry of Dynamic QR & Short-Link Redirect Hosts)

This dataset maps 45 verified dynamic QR code and URL-shortener redirect hosts across 23 providers whose printed QR codes can stop working if a free trial expires, a subscription lapses, or a redirect service shuts down.

- **Maintainer:** [FrankQR](https://frankqr.com) (`hello@frankqr.com`)
- **Canonical dataset page:** `https://frankqr.com/qr-expiry-domains/`
- **Primary repository:** `https://github.com/frankqr-com/qr-expiry-domains`
- **Zenodo DOI:** `10.5281/zenodo.25793460` (`https://doi.org/10.5281/zenodo.25793460`)
- **Kaggle mirror:** `https://www.kaggle.com/datasets/pavelbelov26/qr-expiry-domains-45-verified-redirect-hosts`
- **Reference guide:** `https://frankqr.com/do-qr-codes-expire/`
- **Version:** `1.0.0` (`2026-12-30`; official provider sources checked `2026-12-22`)

## Schema (`data/domains.csv`)

| Column | Type | Description |
|---|---|---|
| `domain` | string | Redirect hostname (or path-scoped host `frankqr.com/r/`). |
| `provider` | string | Organization operating the redirect host. |
| `category` | string | `dynamic_qr` or `url_shortener`. |
| `risk` | string | `high` (documented deactivation/shutdown), `medium` (third-party dependency), or `low` (one-time/platform-native redirect). |
| `source_url` | string | Official provider URL confirming domain ownership or expiry policy. |
| `fact` | string | Concise factual note taken from the official source. |
| `checked_at` | string | ISO date (`YYYY-MM-DD`) when the official source was last verified. |

## Intended use & limitations

- Use for print preflight checks, QR scanner warnings, link-rot research, and developer validation tools.
- Absence from this table means `unknown`, not `safe`. Always verify domain ownership before printing physical media.
- Disclosure: this dataset is maintained by FrankQR (`frankqr.com`), whose own editable redirect path (`frankqr.com/r/`) is included transparently in the table.
