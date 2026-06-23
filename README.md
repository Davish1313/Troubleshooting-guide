# IT Troubleshooting Guide

**Offline, portable IT troubleshooting reference for daily operations and interview prep.**

Bilingual (ES/EN) — 118 items across 17 categories, organized by severity level (L1-L3).

## Features

- **Offline-first** — single HTML file, no dependencies, no server. Open in any browser.
- **Bilingual i18n** — switch between Spanish/English with one click.
- **118 troubleshooting items** — from "user can't connect to Wi-Fi" to "Kubernetes pod in CrashLoopBackOff"
- **3 severity levels** — L1 (helpdesk), L2 (admin/CLI), L3 (infrastructure advanced)
- **17 categories** — Email/Outlook, MFA/Azure AD, Network, Firewall/VPN, Servers, Teams, Backup, SharePoint, Communication, Prioritisation, macOS, iOS, JAMF, Linux, Docker, Docker Compose, Kubernetes
- **Platform filters** — Windows, macOS, iOS, JAMF, Linux, Docker, Kubernetes
- **Real-time search** — filters in both languages across questions and answers
- **Export** — download current view as .md or .txt

## Usage

Open `troubleshooting-guide-v2.html` in any modern browser.

No install, no build, no `npm install`, no server.

```bash
# Just open it
open troubleshooting-guide-v2.html
# Or serve locally
python3 -m http.server 8080
```

### Filters

| Filter | Description |
|--------|-------------|
| Platform buttons | Show items for one platform (Windows, macOS, Linux, etc.) |
| Level selector | L1 (quick fixes), L2 (admin), L3 (deep debugging) |
| Search box | Type in ES or EN — searches both languages |

### Keyboard-friendly

Tab through items, click to expand/collapse.

## Item format

Each item follows a consistent structure:

```
Question (ES/EN) → Diagnosis steps → Cause identification → Solution → Prevention
```

Level mapping:
- **L1** — UI actions, non-invasive checks, password resets, portal lookups
- **L2** — CLI/admin console, configuration changes, MDM actions
- **L3** — Infrastructure debugging, kernel troubleshooting, advanced networking

## Structure

```
.
├── troubleshooting-guide-v2.html   # Main guide (118 items)
├── troubleshooting-guide.html      # Legacy v1 (not maintained)
├── README.md
└── docs/
```

## Interview prep

Use the level filter to study by difficulty:
- **L1** (43 items) — generalist interview questions
- **L2** (66 items) — sysadmin / support engineer level
- **L3** (9 items) — senior / infrastructure engineer level

## Roadmap

- [ ] Dark mode
- [ ] Print-friendly stylesheet (PDF export)
- [ ] Random question mode for interviews
- [ ] Keyboard shortcuts (j/k navigation)
- [ ] URL hash links for sharing items
- [ ] localStorage persistence

## License

MIT — use freely, modify, share.
