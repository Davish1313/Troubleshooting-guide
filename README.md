# IT Troubleshooting Guide

Manual de campo offline para soporte IT: 163 ítems bilingües (ES/EN), ordenados por nivel L1/L2/L3, con triaje, diagnóstico, causa, solución y verificación.

**Abrí `index.html` en cualquier navegador.** No hay servidor, ni instalación, ni dependencias.

## Qué incluye

- **163 ítems · 30 categorías** — de "no recibo correos" a "CrashLoopBackOff", pasando por Windows, Active Directory, TLS, RAID, Proxmox y permisos cloud.
- **Bilingüe real** — cada campo tiene versión ES y EN; el selector de idioma cambia toda la interfaz.
- **Niveles** — L1 helpdesk, L2 administración/CLI, L3 infraestructura.
- **Búsqueda tolerante** — ignora tildes y mayúsculas, busca en pregunta, pasos, comandos y etiquetas (`buzon`, `0x800f081f`, `AccessDenied`).
- **Filtros por nivel, plataforma y categoría** — los ítems multiplataforma tienen su propio filtro y no se mezclan con las plataformas.
- **Comandos en monoespaciada con botón de copiar** — los comandos destructivos piden confirmación antes de copiar.
- **Enlaces profundos** — cada ítem tiene URL propia (`index.html#rbac-insufficient-service-account-permissions`).
- **Modo estudio** — marcar sabidos, filtrar no sabidos, ítem al azar; el progreso queda en `localStorage`.
- **Exportar a Markdown** — descarga la vista filtrada actual.
- **Imprimible** — `Ctrl/Cmd+P` abre todos los ítems y usa una hoja de estilo de papel.
- **Accesible** — `details/summary` nativos, foco visible, `aria-live` en el contador, `prefers-reduced-motion`, sin trampas de teclado.
- **Offline** — un solo HTML con fuentes embebidas; funciona desde `file://`.

## Uso

```bash
open index.html            # macOS
xdg-open index.html       # Linux
```

Atajos: `/` o `Ctrl/Cmd+K` enfocan la búsqueda; `Esc` limpia la búsqueda o cierra el panel de filtros en móvil.

### Filtros

| Filtro | Qué hace |
|---|---|
| Nivel | L1, L2 o L3 |
| Plataforma | Windows, macOS, iOS, Linux, Docker, Kubernetes; Multiplataforma agrupa los ítems que aplican a todas |
| Categoría | Agrupadas en Cliente, Sistema operativo, Infraestructura, Contenedores y Oficio |
| Búsqueda | Síntoma, código de error, comando o etiqueta, en ES o EN |

## Formato de un ítem

Los ítems nuevos usan un esquema de runbook:

```json
{
  "cat": "tls",
  "id": "cert-expirado",
  "level": "L2",
  "risk": "medium",
  "platforms": [],
  "q": { "es": "¿El navegador rechaza el sitio por certificado?", "en": "Browser rejects the site because of its certificate?" },
  "why": { "es": "...", "en": "..." },
  "triage": [{ "es": "...", "en": "..." }],
  "diag": [{ "es": "...", "en": "...", "cmd": "openssl s_client -connect example.com:443" }],
  "cause": { "es": "...", "en": "..." },
  "fix": [{ "es": "...", "en": "...", "cmd": "systemctl reload nginx" }],
  "verify": { "es": "...", "en": "..." },
  "escalate": { "es": "...", "en": "..." },
  "prevent": [{ "es": "...", "en": "..." }],
  "followup": { "es": "...", "en": "..." },
  "tags": ["ssl", "tls", "certificate expired"]
}
```

- `risk`: `low`, `medium` o `high`. Solo `high` muestra sello y confirmación al copiar.
- `platforms`: lista vacía = universal. Valores: `windows`, `macos`, `ios`, `linux`, `docker`, `kubernetes`.
- `cmd` es opcional y se renderiza como bloque copiable.
- Los 118 ítems originales se migraron a `{ q, steps }` (diagnóstico + solución en una lista). Se siguen mostrando; el esquema nuevo agrega causa, verificación y escalación cuando el contenido se reescribe.

## Estructura

```
.
├── index.html                     # Guía nueva (generada, 163 ítems)
├── build.mjs                      # Ensambla index.html desde src/
├── validate.mjs                   # Valida esquema, ids, paridad ES/EN y plataformas
├── migrate.mjs                    # Extrae los 118 ítems de la v2 a src/data/legacy.json
├── src/
│   ├── index.template.html
│   ├── styles.css
│   ├── app.js
│   ├── fonts/                     # IBM Plex Sans / Mono (subset latin)
│   └── data/
│       ├── categories.json        # Orden, nombres ES/EN, grupo, plataformas base
│       ├── legacy.json            # Migración reproducible de la v2
│       └── additions-*.json       # Ítems nuevos con esquema de runbook
├── cheatsheet-devops-l1-1.html    # Chuleta de comandos (superficie aparte)
├── troubleshooting-guide-v2.html  # Legado: guía anterior, congelada
├── troubleshooting-guide.html     # Legado: v1, congelada
└── docs/
```

## Construir y validar

Requiere Node.js 18+ (sin dependencias externas).

```bash
node validate.mjs   # falla si hay ids duplicados, campos faltantes o plataformas inválidas
node build.mjs      # regenera index.html e informa categorías/ítems/peso
```

`validate.mjs` también avisa de categorías con pocos ítems y de preguntas sin `¿`. Para migrar de nuevo la v2: `node migrate.mjs`.

### Cómo agregar un ítem

1. Elegí una categoría existente en `src/data/categories.json` (o agregá una con `id`, nombres ES/EN, `group` y `platforms`).
2. Agregá el objeto al final de `src/data/additions-a.json`, `additions-b.json` o `additions-c.json` (o creá `additions-d.json`; el build los toma con el patrón `additions-*.json`).
3. Completá `q`, `why`, `triage`, `diag`, `cause`, `fix`, `verify`, `escalate` y `tags` en ES y EN.
4. `node validate.mjs && node build.mjs`.

## Alcance y límites

- El contenido es una guía de diagnóstico, no la política de la empresa. Los comandos destructivos requieren confirmación, pero la decisión final es del operador.
- La cobertura es despareja por diseño: los 10 ítems de Microsoft heredados tienen 5 cada uno; las categorías nuevas arrancan con 3. Falta profundidad en Exchange on-prem, Intune, AWS/Azure avanzado y networking de datacenter.
- Los ítems heredados no tienen `cause`/`verify`/`escalate` separados ni prevención por ítem; el esquema nuevo es el destino de la migración.

## Verificación

- `node validate.mjs`: 163 ítems, ids únicos, paridad de campos ES/EN, plataformas válidas.
- Render probado en Chrome headless a 1440 px y 390 px: sin overflow horizontal, búsqueda con tildes, deep links, filtros, modo oscuro/claro, persistencia y export.
- Sin datos de usuario, sin backend, sin llamadas de red en runtime.

## Licencia

MIT. Ver [`LICENSE`](LICENSE).
