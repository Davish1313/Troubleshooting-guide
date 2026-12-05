# Troubleshooting Guide v2 — Design Spec

## Overview

Single-file HTML interactive troubleshooting guide. v2 adds i18n (ES/EN), level badges (L1/L2/L3), and 4 new categories (Linux, Docker, Docker Compose, Kubernetes).

## Architecture

Same architecture as v1: single `troubleshooting-guide-v2.html`, zero dependencies, vanilla JS, CSS grid layout.

## Data Structure Change

Each item changes from:
```js
{ q: "...", a: ["..."] }
```
To:
```js
{
  q_es: "...",
  q_en: "...",
  level: "L2",
  a_es: ["..."],
  a_en: ["..."]
}
```

## Language Toggle

- Global state: `let lang = 'es'`
- Toggle button in header calls `setLang('en')` or `setLang('es')`
- UI strings stored in `i18n` object (header, placeholders, filter labels, stats)
- `i18n.t(key)` or inline mapping in render functions
- Toggle re-renders entire app

## Level Badges

- [L1] green badge — basic checks, UI, visual verification
- [L2] yellow badge — admin console, CLI, config changes
- [L3] red badge — infrastructure, deep debugging, engineering
- Rendered before each answer step
- Level filter buttons (Todos / L1 / L2 / L3) in filter bar

## Categories

### Existing (all get levels added)
1. Email & Outlook (5 items)
2. MFA & Azure AD (5 items)
3. Network & Connectivity (5 items)
4. Firewall & VPN (5 items)
5. Servers & Infrastructure (5 items)
6. Microsoft Teams (5 items)
7. Backup & Recovery (5 items)
8. SharePoint (5 items)
9. Communication & Customer Service (5 items)
10. Prioritisation & Service Management (5 items)
11. macOS (5 items)
12. iOS (5 items)
13. JAMF (5 items)

### New
14. Linux (10 items)
15. Docker (10 items)
16. Docker Compose (8 items)
17. Kubernetes (10 items)

## Platform Badges

New badges added with distinct colors:
- `linux` — orange (#f0ad4e)
- `docker` — blue (#0db7ed)
- `kubernetes` — blue (#326ce5)

## Filtering

- Platform filter: all | windows | macos | ios | jamf | linux | docker | kubernetes
- Level filter: all | L1 | L2 | L3
- Search: same as v1, searches across both languages
- Filters combine (AND logic)

## Output

Single file: `troubleshooting-guide-v2.html` in project root.
