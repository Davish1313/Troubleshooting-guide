# Troubleshooting Guide v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create v2 of the troubleshooting guide adding bilingual support (ES/EN), level badges (L1/L2/L3), and 4 new categories (Linux, Docker, Docker Compose, Kubernetes).

**Architecture:** Single HTML file with embedded CSS/JS. Data objects switch between `q_es`/`q_en` and `a_es`/`a_en` structure. Language toggle calls `render()` with current language. Level filter uses AND logic with platform filter.

**Tech Stack:** Vanilla HTML/CSS/JS, zero dependencies.

---

### Task 1: Scaffold v2 file with i18n infrastructure + CSS additions

**Files:**
- Create: `troubleshooting-guide-v2.html` (copy of v1 as base)

- [ ] **Step 1: Copy v1 to v2**

```bash
cp troubleshooting-guide.html troubleshooting-guide-v2.html
```

- [ ] **Step 2: Update platform filter buttons to include new platforms**

Replace the platform filter HTML to add linux, docker, kubernetes:

```html
<div class="platform-filter">
    <button class="filter-btn active" data-platform="all">Todas</button>
    <button class="filter-btn" data-platform="windows">Windows</button>
    <button class="filter-btn" data-platform="macos">macOS</button>
    <button class="filter-btn" data-platform="ios">iOS</button>
    <button class="filter-btn" data-platform="jamf">JAMF</button>
    <button class="filter-btn" data-platform="linux">Linux</button>
    <button class="filter-btn" data-platform="docker">Docker</button>
    <button class="filter-btn" data-platform="kubernetes">K8s</button>
</div>
```

First `filter-btn` label uses `t('filterAll')` — apply via JS in `updateUIStrings()`.

- [ ] **Step 3: Update HTML lang attribute and add i18n UI strings object**

Replace `<html lang="es">` → `<html lang="es" id="htmlTag">`.

After the `data` object (line ~997), add the i18n object:

```js
const i18n = {
  es: {
    title: "Guía de Troubleshooting IT",
    subtitle: "Soluciones rápidas para problemas comunes",
    searchPlaceholder: "Buscar por palabra clave (ej: email, teams, azure)...",
    filterAll: "Todas",
    statsAll: "Mostrando todos los elementos",
    statsShowing: "Mostrando",
    statsItems: "elementos",
    noResults: "No se encontraron resultados. Intenta otra búsqueda.",
    levelAll: "Todos",
    es: "ES",
    en: "EN",
    langLabel: "Idioma:"
  },
  en: {
    title: "IT Troubleshooting Guide",
    subtitle: "Quick solutions for common problems",
    searchPlaceholder: "Search by keyword (e.g., email, teams, azure)...",
    filterAll: "All",
    statsAll: "Showing all items",
    statsShowing: "Showing",
    statsItems: "items",
    noResults: "No results found. Try a different search.",
    levelAll: "All",
    es: "ES",
    en: "EN",
    langLabel: "Language:"
  }
};
```

- [ ] **Step 4: Add CSS for level badges, language toggle, and new platform badges**

After `.platform-badge.jamf` rule (line ~245), add:

```css
.level-badge {
    display: inline-block;
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 0.7em;
    font-weight: 700;
    margin-right: 6px;
    vertical-align: middle;
}
.level-badge.l1 { background: rgba(0, 200, 83, 0.3); color: #00c853; }
.level-badge.l2 { background: rgba(255, 193, 7, 0.3); color: #ffc107; }
.level-badge.l3 { background: rgba(255, 82, 82, 0.3); color: #ff5252; }

.lang-toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    justify-content: center;
    margin-top: 10px;
}

.lang-btn {
    padding: 6px 14px;
    border: 2px solid #444;
    background: rgba(255, 255, 255, 0.05);
    color: #ccc;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-weight: 600;
    font-size: 0.9em;
}

.lang-btn.active {
    border-color: #00d4ff;
    background: rgba(0, 212, 255, 0.15);
    color: #00d4ff;
}

.lang-btn:hover {
    border-color: #00d4ff;
    color: #00d4ff;
}

.platform-badge.linux { background: rgba(240, 173, 78, 0.3); color: #f0ad4e; }
.platform-badge.docker { background: rgba(13, 183, 237, 0.3); color: #0db7ed; }
.platform-badge.kubernetes { background: rgba(50, 116, 229, 0.3); color: #326ce5; }

.level-filter {
    display: flex;
    gap: 10px;
    justify-content: center;
    flex-wrap: wrap;
    margin-bottom: 10px;
}
```

- [ ] **Step 5: Add language toggle HTML after the header subtitle**

Replace:
```html
<p>Soluciones rápidas para problemas comunes</p>
```
With:
```html
<p id="headerSubtitle">Soluciones rápidas para problemas comunes</p>
<div class="lang-toggle">
    <span id="langLabel" style="color:#888;font-size:0.9em;">Idioma:</span>
    <button class="lang-btn active" data-lang="es" id="langEs">ES</button>
    <button class="lang-btn" data-lang="en" id="langEn">EN</button>
</div>
```

- [ ] **Step 6: Add level filter buttons after platform filter**

After the `.platform-filter` div closing tag (line ~324), add:

```html
<div class="level-filter">
    <button class="filter-btn active" data-level="all" id="levelAllBtn">Todos</button>
    <button class="filter-btn" data-level="L1">L1</button>
    <button class="filter-btn" data-level="L2">L2</button>
    <button class="filter-btn" data-level="L3">L3</button>
</div>
```

- [ ] **Step 7: Add `t(key)` helper and `currentLang` state in JS**

After the i18n object, add:

```js
let currentLang = 'es';
function t(key) {
    return i18n[currentLang][key] || key;
}
```

Replace `let currentFilter = 'all'` in `app` with `currentFilter: 'all', currentLevel: 'all', currentLang: 'es'`.

- [ ] **Step 8: Update `app.init()` and event listeners for language + level**

In `setupEventListeners`, add:

```js
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentLang = e.target.dataset.lang;
        document.getElementById('htmlTag').lang = currentLang;
        this.updateUIStrings();
        this.render();
    });
});

document.querySelectorAll('[data-level]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('[data-level]').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.currentLevel = e.target.dataset.level;
        this.render();
    });
});
```

Add `updateUIStrings()` method:

```js
updateUIStrings() {
    document.title = t('title');
    document.querySelector('header h1').textContent = '🔧 ' + t('title');
    document.getElementById('headerSubtitle').textContent = t('subtitle');
    document.getElementById('searchInput').placeholder = t('searchPlaceholder');
    document.getElementById('langLabel').textContent = t('langLabel');
    document.getElementById('levelAllBtn').textContent = t('levelAll');
    document.querySelectorAll('.filter-btn')[0].textContent = t('filterAll');
}
```

- [ ] **Step 9: Update `getFilteredData()` to include level filter**

```js
getFilteredData() {
    let filtered = {};
    for (const [category, categoryData] of Object.entries(this.allData)) {
        if (this.currentFilter !== 'all' && categoryData.platform !== this.currentFilter) continue;

        if (this.currentSearch || this.currentLevel !== 'all') {
            const matchingItems = categoryData.items.filter(item => {
                const q = currentLang === 'es' ? item.q_es : item.q_en;
                const answers = currentLang === 'es' ? item.a_es : item.a_en;
                const matchesSearch = !this.currentSearch ||
                    q.toLowerCase().includes(this.currentSearch) ||
                    answers.some(a => a.toLowerCase().includes(this.currentSearch));
                const matchesLevel = this.currentLevel === 'all' || item.level === this.currentLevel;
                return matchesSearch && matchesLevel;
            });
            if (matchingItems.length > 0) {
                filtered[category] = { ...categoryData, items: matchingItems };
            }
        } else {
            filtered[category] = categoryData;
        }
    }
    return filtered;
}
```

### Task 2: Convert all existing data to bilingual + level format

**Files:**
- Modify: `troubleshooting-guide-v2.html` (data object)

- [ ] **Step 1: Transform every existing item from `{q, a}` to `{q_es, q_en, a_es, a_en, level}`**

Each existing item is in Spanish already — it becomes `q_es` and `a_es`. The English version `q_en` and `a_en` must be added. Each item gets a `level` field.

**Email & Outlook:**
```js
{
    q_es: "Q6. Usuario no recibe emails?",
    q_en: "Q6. User not receiving emails?",
    level: "L1",
    a_es: [
        "Verificar cuota de buzón y filtros de spam/junk",
        "Ejecutar Message Trace en M365 Admin Center",
        "Verificar registros MX si email externo afectado",
        "Revisar configuración del perfil Outlook"
    ],
    a_en: [
        "Check mailbox quota and spam/junk filters",
        "Run Message Trace in M365 Admin Center",
        "Verify MX records if external email is affected",
        "Review Outlook profile configuration"
    ]
},
{
    q_es: "Q7. Buzón lleno, no puede enviar emails?",
    q_en: "Q7. Mailbox full, cannot send emails?",
    level: "L1",
    a_es: [
        "Guiar usuario a eliminar/archivar emails antiguos",
        "Aumentar cuota de buzón en M365 si política lo permite",
        "Habilitar Online Archive si disponible",
        "Vaciar Deleted Items y Recoverable Items"
    ],
    a_en: [
        "Guide user to delete/archive old emails",
        "Increase mailbox quota in M365 if policy allows",
        "Enable Online Archive if available",
        "Empty Deleted Items and Recoverable Items"
    ]
},
{
    q_es: "Q8. Usuario eliminó emails accidentalmente?",
    q_en: "Q8. User accidentally deleted emails?",
    level: "L2",
    a_es: [
        "Verificar Deleted Items → Recoverable Items (Ctrl+Shift+V)",
        "Usar M365 Content Search/eDiscovery para recuperación",
        "En local: usar Restore-RecoverableItems PowerShell"
    ],
    a_en: [
        "Check Deleted Items → Recoverable Items (Ctrl+Shift+V)",
        "Use M365 Content Search/eDiscovery for recovery",
        "On-prem: use Restore-RecoverableItems PowerShell"
    ]
},
{
    q_es: "Q9. Cómo crear un buzón compartido?",
    q_en: "Q9. How to create a shared mailbox?",
    level: "L2",
    a_es: [
        "M365 Admin → Teams & Groups → Shared Mailboxes → Add",
        "Asignar Full Access o Send As permissions",
        "Los miembros pueden agregarlo directamente en Outlook"
    ],
    a_en: [
        "M365 Admin → Teams & Groups → Shared Mailboxes → Add",
        "Assign Full Access or Send As permissions",
        "Members can add it directly in Outlook"
    ]
},
{
    q_es: "Q10. Outlook dañado pero OWA funciona?",
    q_en: "Q10. Outlook broken but OWA works?",
    level: "L2",
    a_es: [
        "Crear nuevo perfil Outlook",
        "Verificar registros Autodiscover DNS",
        "Revisar bloqueos de firewall/proxy para tráfico Outlook",
        "Ejecutar herramienta diagnóstica Microsoft SaRA"
    ],
    a_en: [
        "Create a new Outlook profile",
        "Verify Autodiscover DNS records",
        "Check firewall/proxy blocks for Outlook traffic",
        "Run Microsoft SaRA diagnostic tool"
    ]
}
```

**MFA & Azure AD:**
```js
{
    q_es: "Q11. Usuario perdió teléfono, no puede completar MFA?",
    q_en: "Q11. User lost phone, cannot complete MFA?",
    level: "L2",
    a_es: [
        "Verificar identidad del usuario via manager/ID",
        "En Azure AD: remover métodos MFA actuales",
        "Ayudar usuario a registrarse en nuevo dispositivo",
        "Re-habilitar MFA inmediatamente después"
    ],
    a_en: [
        "Verify user identity via manager/ID",
        "In Azure AD: remove current MFA methods",
        "Help user register on new device",
        "Re-enable MFA immediately after"
    ]
},
{
    q_es: "Q12. Fallos de inicio de sesión en Azure AD?",
    q_en: "Q12. Azure AD sign-in failures?",
    level: "L2",
    a_es: [
        "Verificar Azure AD Sign-in Logs para códigos de error",
        "Causas: Conditional Access, MFA no completado, cuenta deshabilitada",
        "Verificar VPN es correcta",
        "Revisar configuración SSPR"
    ],
    a_en: [
        "Check Azure AD Sign-in Logs for error codes",
        "Causes: Conditional Access, incomplete MFA, disabled account",
        "Verify VPN is correct",
        "Review SSPR configuration"
    ]
},
{
    q_es: "Q13. Usuario no sincroniza con Azure AD?",
    q_en: "Q13. User not syncing with Azure AD?",
    level: "L2",
    a_es: [
        "Verificar estado de sincronización en Azure AD Connect",
        "Ejecutar: Start-ADSyncSyncCycle -PolicyType Delta",
        "Revisar errores en Azure AD Connect Health Portal",
        "Verificar sufijo UPN coincide con dominio verificado"
    ],
    a_en: [
        "Check sync status in Azure AD Connect",
        "Run: Start-ADSyncSyncCycle -PolicyType Delta",
        "Review errors in Azure AD Connect Health Portal",
        "Verify UPN suffix matches verified domain"
    ]
},
{
    q_es: "Q14. Cómo resetear MFA para un usuario?",
    q_en: "Q14. How to reset MFA for a user?",
    level: "L2",
    a_es: [
        "Azure AD → User → Authentication Methods",
        "Eliminar métodos MFA existentes",
        "Usuario será solicitado re-registrarse en próximo login",
        "¡Siempre verificar identidad del usuario primero!"
    ],
    a_en: [
        "Azure AD → User → Authentication Methods",
        "Remove existing MFA methods",
        "User will be prompted to re-register on next login",
        "Always verify user identity first!"
    ]
},
{
    q_es: "Q15. \"Access Denied\" en apps Azure?",
    q_en: "Q15. \"Access Denied\" in Azure apps?",
    level: "L2",
    a_es: [
        "Verificar usuario está asignado a app en Enterprise Apps",
        "Revisar políticas de Conditional Access",
        "Verificar membresías de grupos y permisos de scope",
        "Revisar sign-in logs para error detallado"
    ],
    a_en: [
        "Verify user is assigned to app in Enterprise Apps",
        "Review Conditional Access policies",
        "Check group memberships and scope permissions",
        "Review sign-in logs for detailed error"
    ]
}
```

**Network & Connectivity:**
```js
{
    q_es: "Q31. Usuario no puede acceder a internet?",
    q_en: "Q31. User cannot access the internet?",
    level: "L1",
    a_es: [
        "Ejecutar: ipconfig /all → confirmar dirección IP válida",
        "Hacer ping a gateway → 8.8.8.8 → google.com para aislar fallo",
        "Limpiar DNS: ipconfig /flushdns",
        "Resetear stack TCP/IP si es necesario"
    ],
    a_en: [
        "Run: ipconfig /all → confirm valid IP address",
        "Ping gateway → 8.8.8.8 → google.com to isolate failure",
        "Flush DNS: ipconfig /flushdns",
        "Reset TCP/IP stack if necessary"
    ]
},
{
    q_es: "Q32. Problemas de resolución DNS?",
    q_en: "Q32. DNS resolution issues?",
    level: "L2",
    a_es: [
        "Ejecutar: nslookup domain.com",
        "Verificar IP del servidor DNS en ipconfig",
        "Probar con DNS público: 8.8.8.8",
        "Verificar servidor DNS por zonas mal configuradas"
    ],
    a_en: [
        "Run: nslookup domain.com",
        "Verify DNS server IP in ipconfig",
        "Test with public DNS: 8.8.8.8",
        "Check DNS server for misconfigured zones"
    ]
},
{
    q_es: "Q33. Impresora no alcanzable en red?",
    q_en: "Q33. Printer unreachable on network?",
    level: "L2",
    a_es: [
        "Hacer ping a dirección IP de la impresora",
        "Confirmar DHCP no ha reasignado IP de impresora",
        "Verificar puertos 9100/631 abiertos (sin bloqueo firewall)",
        "Reiniciar print spooler; reinstalar driver si es necesario"
    ],
    a_en: [
        "Ping printer IP address",
        "Confirm DHCP hasn't reassigned printer IP",
        "Verify ports 9100/631 are open (no firewall block)",
        "Restart print spooler; reinstall driver if needed"
    ]
},
{
    q_es: "Q34. Cómo identificar problema de conectividad?",
    q_en: "Q34. How to identify connectivity issues?",
    level: "L2",
    a_es: [
        "Usar: ping, tracert, pathping para encontrar hop fallido",
        "Revisar logs del switch/router para errores/drops",
        "Probar con cable diferente o puerto diferente",
        "Usar Wireshark para análisis profundo de paquetes"
    ],
    a_en: [
        "Use ping, tracert, pathping to find failed hop",
        "Check switch/router logs for errors/drops",
        "Try different cable or port",
        "Use Wireshark for deep packet analysis"
    ]
},
{
    q_es: "Q35. Usuarios no pueden acceder a sitio web específico?",
    q_en: "Q35. Users cannot access a specific website?",
    level: "L1",
    a_es: [
        "Verificar scope: ¿1 usuario o todos?",
        "Probar en modo incógnito, limpiar DNS",
        "Intentar con IP del sitio directamente para bypass DNS",
        "Verificar configuración proxy/firewall/web filtering"
    ],
    a_en: [
        "Check scope: 1 user or everyone?",
        "Try incognito mode, flush DNS",
        "Try site IP directly to bypass DNS",
        "Check proxy/firewall/web filtering configuration"
    ]
}
```

**Firewall & VPN:**
```js
{
    q_es: "Q36. Usuario remoto no puede conectar a VPN?",
    q_en: "Q36. Remote user cannot connect to VPN?",
    level: "L1",
    a_es: [
        "Verificar credenciales y cuenta no bloqueada",
        "Confirmar versión de cliente VPN y gateway correcto",
        "Probar internet del usuario primero (acceder a sitio web)",
        "Revisar logs del gateway VPN para códigos de error"
    ],
    a_en: [
        "Verify credentials and account is not locked",
        "Confirm VPN client version and correct gateway",
        "Test user's internet first (access a website)",
        "Check VPN gateway logs for error codes"
    ]
},
{
    q_es: "Q37. App necesita excepción firewall — info requerida?",
    q_en: "Q37. App needs firewall exception — info required?",
    level: "L2",
    a_es: [
        "Nombre de aplicación, IP/subnet origen, IP/subnet destino",
        "Protocolo (TCP/UDP) y números de puerto",
        "Justificación de negocio + aprobación manager",
        "Duración: permanente o temporal"
    ],
    a_en: [
        "App name, source IP/subnet, destination IP/subnet",
        "Protocol (TCP/UDP) and port numbers",
        "Business justification + manager approval",
        "Duration: permanent or temporary"
    ]
},
{
    q_es: "Q38. Cómo configurar port forwarding?",
    q_en: "Q38. How to configure port forwarding?",
    level: "L2",
    a_es: [
        "Acceder panel admin firewall/router",
        "Crear regla NAT: puerto externo → IP interna + puerto",
        "Seleccionar protocolo (TCP/UDP)",
        "Guardar y probar desde red externa"
    ],
    a_en: [
        "Access firewall/router admin panel",
        "Create NAT rule: external port → internal IP + port",
        "Select protocol (TCP/UDP)",
        "Save and test from external network"
    ]
},
{
    q_es: "Q39. Usuarios no acceden servidor después de cambio firewall?",
    q_en: "Q39. Users cannot access server after firewall change?",
    level: "L2",
    a_es: [
        "Revisar cambio vs configuración previa",
        "Verificar orden de reglas — las reglas se procesan top-down",
        "Probar desde subnet afectada",
        "Deshacer si es necesario, luego reaplicar con cuidado"
    ],
    a_en: [
        "Review change vs previous configuration",
        "Verify rule order — rules are processed top-down",
        "Test from affected subnet",
        "Undo if needed, then reapply carefully"
    ]
},
{
    q_es: "Q40. Cómo verificar que regla firewall funciona?",
    q_en: "Q40. How to verify a firewall rule is working?",
    level: "L2",
    a_es: [
        "Usar packet capture (Wireshark/tcpdump)",
        "Probar puerto con: Test-NetConnection en PowerShell",
        "Verificar contadores de hits de regla firewall",
        "Revisar logs allow/deny del firewall"
    ],
    a_en: [
        "Use packet capture (Wireshark/tcpdump)",
        "Test port with: Test-NetConnection in PowerShell",
        "Check firewall rule hit counters",
        "Review firewall allow/deny logs"
    ]
}
```

**Servers & Infrastructure:**
```js
{
    q_es: "Q26. Servidor muy lento?",
    q_en: "Q26. Server very slow?",
    level: "L2",
    a_es: [
        "Task Manager/Resource Monitor: verificar CPU, RAM, disk I/O",
        "Revisar Event Logs por errores",
        "Revisar malware o procesos no autorizados",
        "Verificar asignación de recursos si es virtual"
    ],
    a_en: [
        "Task Manager/Resource Monitor: check CPU, RAM, disk I/O",
        "Review Event Logs for errors",
        "Check for malware or unauthorized processes",
        "Verify resource allocation if virtual"
    ]
},
{
    q_es: "Q27. Usuarios no pueden acceder file server?",
    q_en: "Q27. Users cannot access file server?",
    level: "L2",
    a_es: [
        "Hacer ping por IP luego por hostname",
        "Confirmar Server service y DNS están corriendo",
        "Verificar disponibilidad puerto SMB 445",
        "Revisar permisos share & NTFS"
    ],
    a_en: [
        "Ping by IP then by hostname",
        "Confirm Server service and DNS are running",
        "Verify SMB port 445 availability",
        "Check share & NTFS permissions"
    ]
},
{
    q_es: "Q28. Servicio Windows detenido?",
    q_en: "Q28. Windows service stopped?",
    level: "L1",
    a_es: [
        "Abrir Services.msc → intentar iniciar servicio",
        "Revisar Event Logs por razón del fallo",
        "Verificar credenciales de la cuenta de servicio (no expiradas)",
        "Revisar dependencias de servicios (servicio padre puede haber fallado)"
    ],
    a_en: [
        "Open Services.msc → try to start service",
        "Review Event Logs for failure reason",
        "Verify service account credentials (not expired)",
        "Check service dependencies (parent service may have failed)"
    ]
},
{
    q_es: "Q29. Servidor no alcanzable en red?",
    q_en: "Q29. Server unreachable on network?",
    level: "L1",
    a_es: [
        "Verificar conexiones físicas y power",
        "Hacer ping por IP luego por hostname",
        "Verificar estado del puerto del switch",
        "Usar out-of-band access (iLO/iDRAC) si disponible"
    ],
    a_en: [
        "Check physical connections and power",
        "Ping by IP then by hostname",
        "Check switch port status",
        "Use out-of-band access (iLO/iDRAC) if available"
    ]
},
{
    q_es: "Q30. Disco del servidor lleno?",
    q_en: "Q30. Server disk full?",
    level: "L2",
    a_es: [
        "Usar WinDirStat/TreeSize para encontrar archivos grandes",
        "Limpiar temp files, logs, Windows Update cache",
        "Mover datos a otro volumen o agregar disco",
        "Configurar alertas de espacio disco para el futuro"
    ],
    a_en: [
        "Use WinDirStat/TreeSize to find large files",
        "Clean temp files, logs, Windows Update cache",
        "Move data to another volume or add disk",
        "Set up disk space alerts for the future"
    ]
}
```

**Microsoft Teams:**
```js
{
    q_es: "Q16. Usuario no puede unirse a reuniones Teams?",
    q_en: "Q16. User cannot join Teams meetings?",
    level: "L1",
    a_es: [
        "Verificar Teams client actualizado y usuario licenciado",
        "Probar vía navegador para aislar problema del cliente",
        "Verificar firewall permite UDP 3478-3481",
        "Limpiar caché de Teams e intentar de nuevo"
    ],
    a_en: [
        "Verify Teams client is updated and user is licensed",
        "Try via browser to isolate client issue",
        "Verify firewall allows UDP 3478-3481",
        "Clear Teams cache and try again"
    ]
},
{
    q_es: "Q17. Teams corriendo muy lento?",
    q_en: "Q17. Teams running very slow?",
    level: "L1",
    a_es: [
        "Limpiar caché: %AppData%\\Microsoft\\Teams",
        "Verificar CPU/RAM y latencia de red",
        "Deshabilitar aceleración GPU (máquinas viejas)",
        "Actualizar Teams y Windows"
    ],
    a_en: [
        "Clear cache: %AppData%\\Microsoft\\Teams",
        "Check CPU/RAM and network latency",
        "Disable GPU acceleration (older machines)",
        "Update Teams and Windows"
    ]
},
{
    q_es: "Q18. Usuario no puede compartir pantalla?",
    q_en: "Q18. User cannot share screen?",
    level: "L1",
    a_es: [
        "Windows: Settings → Privacy → Screen Recording → allow Teams",
        "Mac: System Prefs → Security → Screen Recording",
        "Verificar política de reuniones en Teams Admin Center",
        "Asegurar Teams está actualizado"
    ],
    a_en: [
        "Windows: Settings → Privacy → Screen Recording → allow Teams",
        "Mac: System Prefs → Security → Screen Recording",
        "Check meeting policies in Teams Admin Center",
        "Ensure Teams is updated"
    ]
},
{
    q_es: "Q19. Problemas de login en Teams?",
    q_en: "Q19. Teams login issues?",
    level: "L1",
    a_es: [
        "Limpiar credenciales: Windows Credential Manager",
        "Limpiar carpetas caché de Teams",
        "Verificar licencia en M365 Admin",
        "Revisar Azure AD Sign-in logs para bloqueos de CA"
    ],
    a_en: [
        "Clear credentials: Windows Credential Manager",
        "Clear Teams cache folders",
        "Verify license in M365 Admin",
        "Review Azure AD Sign-in logs for CA blocks"
    ]
},
{
    q_es: "Q20. Usuario no puede acceder a canal Teams?",
    q_en: "Q20. User cannot access Teams channel?",
    level: "L1",
    a_es: [
        "Verificar si canal es Private/Shared — usuario puede no ser miembro",
        "Revisar configuración de membresía en Teams Admin",
        "Re-agregar usuario si fue removido",
        "Verificar si canal está archived o eliminado"
    ],
    a_en: [
        "Check if channel is Private/Shared — user may not be a member",
        "Review membership settings in Teams Admin",
        "Re-add user if removed",
        "Check if channel is archived or deleted"
    ]
}
```

**Backup & Recovery:**
```js
{
    q_es: "Q41. Backup job falló overnight?",
    q_en: "Q41. Backup job failed overnight?",
    level: "L2",
    a_es: [
        "Revisar logs del software de backup por código de error",
        "Verificar destino de storage es accesible y tiene espacio",
        "Confirmar agente/servicio de backup está corriendo",
        "Re-ejecutar job y monitorear; escalar si persiste"
    ],
    a_en: [
        "Review backup software logs for error code",
        "Verify storage target is accessible and has space",
        "Confirm backup agent/service is running",
        "Re-run job and monitor; escalate if persistent"
    ]
},
{
    q_es: "Q42. Usuario necesita archivo restaurado de backup?",
    q_en: "Q42. User needs file restored from backup?",
    level: "L2",
    a_es: [
        "Confirmar: ruta archivo, nombre, fecha/versión requerida",
        "Restaurar a ubicación staging primero — verificar integridad",
        "Copiar a target, confirmar con usuario",
        "Documentar request de restauración"
    ],
    a_en: [
        "Confirm: file path, name, required date/version",
        "Restore to staging location first — verify integrity",
        "Copy to target, confirm with user",
        "Document restoration request"
    ]
},
{
    q_es: "Q43. Cómo verificar backups son exitosos?",
    q_en: "Q43. How to verify backups are successful?",
    level: "L2",
    a_es: [
        "Revisar backup logs/reports diariamente",
        "Realizar test restores periódicos",
        "Configurar alertas por email para jobs fallidos",
        "Verificar estado de copia offsite/cloud"
    ],
    a_en: [
        "Review backup logs/reports daily",
        "Perform periodic test restores",
        "Set up email alerts for failed jobs",
        "Verify offsite/cloud copy status"
    ]
},
{
    q_es: "Q44. Storage de backup lleno?",
    q_en: "Q44. Backup storage full?",
    level: "L2",
    a_es: [
        "Identificar qué backup sets consumen más espacio",
        "Eliminar sets expirados según política de retención",
        "Agregar o expandir capacidad de storage",
        "Configurar alertas de capacidad para prevenir recurrencia"
    ],
    a_en: [
        "Identify which backup sets consume the most space",
        "Remove expired sets per retention policy",
        "Add or expand storage capacity",
        "Set up capacity alerts to prevent recurrence"
    ]
},
{
    q_es: "Q45. Cómo hacer test de restauración de backup?",
    q_en: "Q45. How to perform a backup restore test?",
    level: "L3",
    a_es: [
        "Restaurar backup reciente a ambiente aislado de testing",
        "Verificar datos completos y accesibles",
        "Documentar tiempo tomado (valida RTO)",
        "Registrar resultados; repetir quarterly mínimo"
    ],
    a_en: [
        "Restore recent backup to isolated testing environment",
        "Verify data is complete and accessible",
        "Document time taken (validates RTO)",
        "Record results; repeat minimum quarterly"
    ]
}
```

**SharePoint:**
```js
{
    q_es: "Q21. Usuario no puede acceder sitio SharePoint?",
    q_en: "Q21. User cannot access SharePoint site?",
    level: "L1",
    a_es: [
        "Verificar usuario tiene SharePoint/M365 Group access",
        "Revisar permisos del sitio SharePoint",
        "Confirmar cuenta activa y licenciada",
        "Probar en navegador privado para descartar credenciales cacheadas"
    ],
    a_en: [
        "Verify user has SharePoint/M365 Group access",
        "Review SharePoint site permissions",
        "Confirm account is active and licensed",
        "Test in private browser to rule out cached credentials"
    ]
},
{
    q_es: "Q22. Cómo otorgar acceso a documento library?",
    q_en: "Q22. How to grant access to a document library?",
    level: "L2",
    a_es: [
        "Library → Settings → Permissions → Break inheritance",
        "Agregar usuario/grupo: Read, Contribute, o Full Control",
        "O agregar usuario a M365 Group para acceso más amplio"
    ],
    a_en: [
        "Library → Settings → Permissions → Break inheritance",
        "Add user/group: Read, Contribute, or Full Control",
        "Or add user to M365 Group for broader access"
    ]
},
{
    q_es: "Q23. Archivo subido a SharePoint desapareció?",
    q_en: "Q23. File uploaded to SharePoint disappeared?",
    level: "L2",
    a_es: [
        "Verificar Recycle Bin (primera y segunda etapa)",
        "Revisar version history del documento",
        "Revisar audit logs en M365 Compliance Center",
        "Admins: usar SharePoint Admin Center para restauraciones del sitio"
    ],
    a_en: [
        "Check Recycle Bin (first and second stage)",
        "Review document version history",
        "Check audit logs in M365 Compliance Center",
        "Admins: use SharePoint Admin Center for site restorations"
    ]
},
{
    q_es: "Q24. SharePoint rendimiento muy lento?",
    q_en: "Q24. SharePoint performance very slow?",
    level: "L2",
    a_es: [
        "Verificar M365 Service Health dashboard primero",
        "Listas >5000 items sin columnas indexadas = lento",
        "Limpiar caché del navegador, probar en red diferente",
        "Revisar custom scripts/add-ons pesados"
    ],
    a_en: [
        "Check M365 Service Health dashboard first",
        "Lists >5000 items without indexed columns = slow",
        "Clear browser cache, test on different network",
        "Review heavy custom scripts/add-ons"
    ]
},
{
    q_es: "Q25. Cómo restaurar archivo borrado de SharePoint?",
    q_en: "Q25. How to restore a deleted SharePoint file?",
    level: "L1",
    a_es: [
        "Dentro 93 días: restaurar desde SharePoint Recycle Bin",
        "Si vaciado: usar site collection recycle bin de segundo nivel",
        "Admins: usar SharePoint Admin Center para restauraciones del sitio"
    ],
    a_en: [
        "Within 93 days: restore from SharePoint Recycle Bin",
        "If emptied: use second-stage site collection recycle bin",
        "Admins: use SharePoint Admin Center for site restorations"
    ]
}
```

**Communication & Customer Service:**
```js
{
    q_es: "Q51. Explicar problema técnico a usuario no técnico?",
    q_en: "Q51. Explain technical issue to non-technical user?",
    level: "L1",
    a_es: [
        "Evitar jerga técnica — usar lenguaje plano y analogías",
        "Enfocarse en impacto y qué se va a hacer para arreglarlo",
        "Verificar comprensión haciendo preguntas",
        "Dar seguimiento por escrito con resumen breve"
    ],
    a_en: [
        "Avoid technical jargon — use plain language and analogies",
        "Focus on impact and what will be done to fix it",
        "Verify understanding by asking questions",
        "Follow up in writing with a brief summary"
    ]
},
{
    q_es: "Q52. Cómo manejar cliente enojado?",
    q_en: "Q52. How to handle an angry client?",
    level: "L1",
    a_es: [
        "Mantener calma, dejar que hable sin interrumpir",
        "Reconocer frustración: \"Entiendo que esto es frustrante\"",
        "Enfocarse en qué SÍ se puede hacer — no en limitaciones",
        "Dar plan claro y dar seguimiento después de resolución"
    ],
    a_en: [
        "Stay calm, let them speak without interrupting",
        "Acknowledge frustration: \"I understand this is frustrating\"",
        "Focus on what CAN be done — not limitations",
        "Give clear plan and follow up after resolution"
    ]
},
{
    q_es: "Q53. Status updates durante incidente mayor?",
    q_en: "Q53. Status updates during major incident?",
    level: "L2",
    a_es: [
        "Enviar updates cada 30 min via canal acordado",
        "Incluir: qué está impactado, qué se está haciendo, ETA, próximo update",
        "Usar lenguaje amigable para usuario — sin jerga técnica",
        "Publicar resumen de resolución cuando servicio se restaura"
    ],
    a_en: [
        "Send updates every 30 min via agreed channel",
        "Include: what's impacted, what's being done, ETA, next update",
        "Use user-friendly language — no technical jargon",
        "Post resolution summary when service is restored"
    ]
},
{
    q_es: "Q54. Cómo comunicar un mantenimiento planeado?",
    q_en: "Q54. How to communicate planned maintenance?",
    level: "L2",
    a_es: [
        "Notificar al menos 5 días hábiles antes",
        "Incluir: fecha, hora, duración, qué no estará disponible",
        "Enviar recordatorio el día anterior",
        "Enviar all-clear cuando servicios restaurados"
    ],
    a_en: [
        "Notify at least 5 business days in advance",
        "Include: date, time, duration, what won't be available",
        "Send reminder the day before",
        "Send all-clear when services are restored"
    ]
},
{
    q_es: "Q55. Manejar expectativas cuando arreglo toma tiempo?",
    q_en: "Q55. Manage expectations when fix takes time?",
    level: "L1",
    a_es: [
        "Ser transparente — nunca over-prometer",
        "Dar timeline realista y explicar por qué toma tiempo",
        "Ofrecer workaround si disponible",
        "Fijar tiempo específico de próximo update y cumplirlo"
    ],
    a_en: [
        "Be transparent — never over-promise",
        "Give realistic timeline and explain why it takes time",
        "Offer workaround if available",
        "Set specific next update time and meet it"
    ]
}
```

**Prioritisation & Service Management:**
```js
{
    q_es: "Q46. Problema VIP durante reunión crítica?",
    q_en: "Q46. VIP issue during critical meeting?",
    level: "L1",
    a_es: [
        "Responder inmediatamente — reconocer dentro de minutos",
        "Escalar a P1/Critical priority",
        "Ofrecer workaround (cambiar dispositivo, usar teléfono)",
        "Actualizar VIP cada pocos minutos; RCA completo después"
    ],
    a_en: [
        "Respond immediately — acknowledge within minutes",
        "Escalate to P1/Critical priority",
        "Offer workaround (switch device, use phone)",
        "Update VIP every few minutes; full RCA after"
    ]
},
{
    q_es: "Q47. Múltiples tickets high-priority?",
    q_en: "Q47. Multiple high-priority tickets?",
    level: "L2",
    a_es: [
        "Evaluar: impacto, urgencia, usuarios afectados, deadline SLA",
        "Manejar quick wins primero para reducir cola",
        "Comunicar delays a stakeholders proactivamente",
        "Escalar tickets fuera de expertise"
    ],
    a_en: [
        "Assess: impact, urgency, affected users, SLA deadline",
        "Handle quick wins first to reduce queue",
        "Communicate delays to stakeholders proactively",
        "Escalate tickets outside expertise"
    ]
},
{
    q_es: "Q48. Usuario infeliz con soporte?",
    q_en: "Q48. User unhappy with support?",
    level: "L1",
    a_es: [
        "Reconocer frustración — no ser defensivo",
        "Disculparse y asumir responsabilidad",
        "Dar plan claro con timelines realistas",
        "Dar seguimiento después de resolución para asegurar satisfacción"
    ],
    a_en: [
        "Acknowledge frustration — don't be defensive",
        "Apologize and take responsibility",
        "Give clear plan with realistic timelines",
        "Follow up after resolution to ensure satisfaction"
    ]
},
{
    q_es: "Q49. Cómo documentar troubleshooting en ticket?",
    q_en: "Q49. How to document troubleshooting in a ticket?",
    level: "L1",
    a_es: [
        "Escribir cronológicamente: problema→checked→encontrado→pasos→resultado",
        "Incluir mensajes de error, comandos, screenshots",
        "Anotar items pendientes/follow-ups",
        "Ser conciso pero completo para handover"
    ],
    a_en: [
        "Write chronologically: problem→checked→found→steps→result",
        "Include error messages, commands, screenshots",
        "Note pending items/follow-ups",
        "Be concise but complete for handover"
    ]
},
{
    q_es: "Q50. Ticket asignado sin info suficiente?",
    q_en: "Q50. Ticket assigned without enough info?",
    level: "L1",
    a_es: [
        "Contactar solicitante rápido por info faltante",
        "Preguntar: device name, error message, cuándo empezó",
        "Actualizar ticket con info recolectada",
        "Fijar follow-up task si usuario no disponible inmediatamente"
    ],
    a_en: [
        "Quickly contact requester for missing info",
        "Ask: device name, error message, when it started",
        "Update ticket with gathered info",
        "Set follow-up task if user is not immediately available"
    ]
}
```

**macOS:**
```js
{
    q_es: "macOS: Usuario no puede conectar a Wi-Fi corporativo?",
    q_en: "macOS: User cannot connect to corporate Wi-Fi?",
    level: "L1",
    a_es: [
        "Forget network → reconnect y re-enter credenciales",
        "Verificar certificado de red (Profile/MDM actualizado)",
        "Resetear TCP/IP: System Settings → Network → Reset",
        "Revisar logs: /var/log/wifi.log"
    ],
    a_en: [
        "Forget network → reconnect and re-enter credentials",
        "Verify network certificate (Profile/MDM updated)",
        "Reset TCP/IP: System Settings → Network → Reset",
        "Check logs: /var/log/wifi.log"
    ]
},
{
    q_es: "macOS: Aplicación dice \"no puede ser abierta porque desarrollador no verificado\"?",
    q_en: "macOS: App says \"cannot be opened because developer is unverified\"?",
    level: "L1",
    a_es: [
        "Right-click app → Open → click Open en popup de seguridad",
        "O: System Settings → Security → Allow app abierta",
        "Si problema persiste, verificar firma digital de app",
        "Revisar si versión firmada correctamente (corp apps)"
    ],
    a_en: [
        "Right-click app → Open → click Open in security popup",
        "Or: System Settings → Security → Allow app anyway",
        "If issue persists, verify app digital signature",
        "Check if version is properly signed (corp apps)"
    ]
},
{
    q_es: "macOS: Computadora muy lenta?",
    q_en: "macOS: Computer very slow?",
    level: "L1",
    a_es: [
        "Abrir Activity Monitor → ordenar por CPU/Memory",
        "Revisar procesos sospechosos (uso > 50%)",
        "Verificar espacio disco disponible (About This Mac)",
        "Actualizar macOS y aplicaciones"
    ],
    a_en: [
        "Open Activity Monitor → sort by CPU/Memory",
        "Check suspicious processes (usage > 50%)",
        "Verify available disk space (About This Mac)",
        "Update macOS and applications"
    ]
},
{
    q_es: "macOS: Contraseña expirada, no puede login?",
    q_en: "macOS: Password expired, cannot login?",
    level: "L1",
    a_es: [
        "Si enlazado a AD: resetear pwd via web portal",
        "Usar cuenta local temporalmente si disponible",
        "Ejecutar: dsconfigad -show | grep Admin para status AD",
        "Contactar admin para resincronización si es necesario"
    ],
    a_en: [
        "If bound to AD: reset password via web portal",
        "Use local account temporarily if available",
        "Run: dsconfigad -show | grep Admin for AD status",
        "Contact admin for resync if needed"
    ]
},
{
    q_es: "macOS: Cómo instalar certificado de red?",
    q_en: "macOS: How to install a network certificate?",
    level: "L1",
    a_es: [
        "Descargar .cer o recibir via email",
        "Double-click → Keychain Access abre automáticamente",
        "Ingresar contraseña de admin si pide",
        "Usar Jamf o MDM para distribución a fleet"
    ],
    a_en: [
        "Download .cer or receive via email",
        "Double-click → Keychain Access opens automatically",
        "Enter admin password if prompted",
        "Use Jamf or MDM for fleet distribution"
    ]
}
```

**iOS:**
```js
{
    q_es: "iOS: Email no sincroniza después de cambiar contraseña?",
    q_en: "iOS: Email not syncing after password change?",
    level: "L1",
    a_es: [
        "Ir a: Settings → Mail → Account → Delete",
        "Re-agregar account con nueva contraseña",
        "Si corporativo: usar MDM profile para auto-config",
        "Forzar resync: Settings → Mail → Fetch New Data → Manual o automático"
    ],
    a_en: [
        "Go to: Settings → Mail → Account → Delete",
        "Re-add account with new password",
        "If corporate: use MDM profile for auto-config",
        "Force resync: Settings → Mail → Fetch New Data → Manual or automatic"
    ]
},
{
    q_es: "iOS: No puede instalar app corporativa via MDM?",
    q_en: "iOS: Cannot install corporate app via MDM?",
    level: "L2",
    a_es: [
        "Verificar device está enrolled en MDM correctamente",
        "Revisar en Jamf/Intune: app está asignada a usuario/grupo",
        "Forzar sincronización MDM: Abrir Jamf/Company Portal app",
        "Reinstalar perfil MDM si es necesario"
    ],
    a_en: [
        "Verify device is properly enrolled in MDM",
        "Check in Jamf/Intune: app is assigned to user/group",
        "Force MDM sync: Open Jamf/Company Portal app",
        "Reinstall MDM profile if necessary"
    ]
},
{
    q_es: "iOS: Certificado VPN expirado — no puede conectar?",
    q_en: "iOS: VPN certificate expired — cannot connect?",
    level: "L1",
    a_es: [
        "Verificar en Settings → VPN → certificado actual",
        "Re-instalar perfil VPN si expirado",
        "Si corporativo: distribuir via MDM/Jamf",
        "Usuario manual: contactar admin por nuevo perfil .mobileconfig"
    ],
    a_en: [
        "Check in Settings → VPN → current certificate",
        "Reinstall VPN profile if expired",
        "If corporate: distribute via MDM/Jamf",
        "Manual user: contact admin for new .mobileconfig profile"
    ]
},
{
    q_es: "iOS: Microsoft Teams/Outlook no recibe notificaciones?",
    q_en: "iOS: Microsoft Teams/Outlook not receiving notifications?",
    level: "L1",
    a_es: [
        "Verificar: Settings → Notifications → permitir para app",
        "Revisar modo No Disturbir no está activado",
        "Forzar cierre de app y re-abrir",
        "Actualizar app desde App Store"
    ],
    a_en: [
        "Check: Settings → Notifications → enable for app",
        "Check Do Not Disturb mode is not active",
        "Force close app and re-open",
        "Update app from App Store"
    ]
},
{
    q_es: "iOS: Cómo remover profile/MDM enrollment?",
    q_en: "iOS: How to remove profile/MDM enrollment?",
    level: "L1",
    a_es: [
        "Settings → General → VPN and Device Management",
        "Seleccionar profile/MDM enrollment → Remove",
        "Ingresar contraseña Apple ID si pide",
        "Nota: esto removería apps y configuraciones corporativas"
    ],
    a_en: [
        "Settings → General → VPN and Device Management",
        "Select profile/MDM enrollment → Remove",
        "Enter Apple ID password if prompted",
        "Note: this will remove corporate apps and configurations"
    ]
}
```

**JAMF:**
```js
{
    q_es: "JAMF: Dispositivo no reporta a Jamf?",
    q_en: "JAMF: Device not reporting to Jamf?",
    level: "L2",
    a_es: [
        "Verificar hostname/IP cambiaron (reimage, network change)",
        "Abrir Terminal → security framework status para enrollment",
        "Forzar checkin: sudo jamf recon",
        "Revisar logs: /var/log/jamf.log"
    ],
    a_en: [
        "Check hostname/IP changed (reimage, network change)",
        "Open Terminal → security framework status for enrollment",
        "Force checkin: sudo jamf recon",
        "Review logs: /var/log/jamf.log"
    ]
},
{
    q_es: "JAMF: Policy no se ejecutó en dispositivo?",
    q_en: "JAMF: Policy didn't run on device?",
    level: "L2",
    a_es: [
        "Verificar en Jamf: dispositivo está en scope del policy",
        "Revisar logs del device: /var/log/jamf.log",
        "Forzar ciclo de policy: sudo jamf recon && sudo jamf policy -randomDelay 0",
        "Verificar trigger (login, recurring, push) está correctamente configurado"
    ],
    a_en: [
        "Check in Jamf: device is in policy scope",
        "Review device logs: /var/log/jamf.log",
        "Force policy cycle: sudo jamf recon && sudo jamf policy -randomDelay 0",
        "Verify trigger (login, recurring, push) is correctly configured"
    ]
},
{
    q_es: "JAMF: Cómo hacer push de contraseña de Wi-Fi a fleet?",
    q_en: "JAMF: How to push Wi-Fi password to fleet?",
    level: "L2",
    a_es: [
        "Jamf Pro → Settings → Accounts → Wi-Fi",
        "Crear Configuration Profile con WPA2/WPA3 settings",
        "Distribuir via scope a grupos de dispositivos",
        "Testear en piloto group primero antes de full deployment"
    ],
    a_en: [
        "Jamf Pro → Settings → Accounts → Wi-Fi",
        "Create Configuration Profile with WPA2/WPA3 settings",
        "Distribute via scope to device groups",
        "Test on pilot group first before full deployment"
    ]
},
{
    q_es: "JAMF: Dispositivo reporta conflicto de certificado?",
    q_en: "JAMF: Device reports certificate conflict?",
    level: "L2",
    a_es: [
        "Revisar cuál certificado está en conflicto (Jamf, MDM, Red corporativa)",
        "Distribuir actualización de certificado via policy/profile",
        "Remover certificado viejo si es necesario",
        "Forzar re-enroll en Jamf si problema persiste"
    ],
    a_en: [
        "Review which certificate is in conflict (Jamf, MDM, Corporate network)",
        "Distribute certificate update via policy/profile",
        "Remove old certificate if necessary",
        "Force re-enroll in Jamf if issue persists"
    ]
},
{
    q_es: "JAMF: Cómo ver logs de dispositivo desde Jamf Pro?",
    q_en: "JAMF: How to view device logs from Jamf Pro?",
    level: "L2",
    a_es: [
        "Jamf Pro → Devices → (seleccionar device) → History",
        "Revisar Management History para última comunicación",
        "Descargar logs completos: Management History → View details",
        "Buscar por timestamp de evento específico"
    ],
    a_en: [
        "Jamf Pro → Devices → (select device) → History",
        "Review Management History for last communication",
        "Download full logs: Management History → View details",
        "Search by specific event timestamp"
    ]
}
```

### Task 3: Add new categories — Linux, Docker, Docker Compose, Kubernetes

**Files:**
- Modify: `troubleshooting-guide-v2.html` (data object)

- [ ] **Step 1: Add Linux category (10 items)**

```js
'Linux': {
    platform: 'linux',
    color: '#f0ad4e',
    items: [
        {
            q_es: "Q56. No puedo conectar por SSH al servidor Linux?",
            q_en: "Q56. Cannot SSH into Linux server?",
            level: "L1",
            a_es: [
                "Verificar IP y puerto SSH (default 22) son correctos",
                "Probar: ssh -vvv user@ip para verbose debug",
                "Confirmar servicio SSH corriendo: systemctl status sshd",
                "Verificar firewall local (iptables -L / ufw status) no bloquea SSH",
                "Revisar /var/log/auth.log por fallos de autenticación",
                "Verificar la clave SSH pública está en ~/.ssh/authorized_keys del servidor",
                "Si usa contraseña: confirmar PasswordAuthentication yes en /etc/ssh/sshd_config"
            ],
            a_en: [
                "Verify IP and SSH port (default 22) are correct",
                "Try: ssh -vvv user@ip for verbose debug",
                "Confirm SSH service is running: systemctl status sshd",
                "Check local firewall (iptables -L / ufw status) is not blocking SSH",
                "Check /var/log/auth.log for authentication failures",
                "Verify public SSH key is in ~/.ssh/authorized_keys on the server",
                "If using password: confirm PasswordAuthentication yes in /etc/ssh/sshd_config"
            ]
        },
        {
            q_es: "Q57. Comando \"command not found\" / paquete faltante?",
            q_en: "Q57. Command \"command not found\" / missing package?",
            level: "L1",
            a_es: [
                "Verificar el nombre exacto del paquete con: apt search <comando>",
                "Debian/Ubuntu: sudo apt update && sudo apt install <paquete>",
                "RHEL/CentOS: sudo yum install <paquete>",
                "Verificar PATH: echo $PATH — el binario debe estar en uno de esos directorios",
                "Si compilado desde source: verificar ./configure --prefix no lo puso en ruta no estándar"
            ],
            a_en: [
                "Find exact package name with: apt search <command>",
                "Debian/Ubuntu: sudo apt update && sudo apt install <package>",
                "RHEL/CentOS: sudo yum install <package>",
                "Check PATH: echo $PATH — the binary must be in one of those directories",
                "If compiled from source: check ./configure --prefix didn't put it in non-standard path"
            ]
        },
        {
            q_es: "Q58. \"Permission denied\" al ejecutar un comando?",
            q_en: "Q58. \"Permission denied\" when running a command?",
            level: "L1",
            a_es: [
                "Verificar permisos del archivo: ls -la <archivo>",
                "Si falta +x: chmod +x <archivo>",
                "Si requiere root: prefijar con sudo",
                "Verificar ownership: chown user:user <archivo> si es necesario",
                "SI el filesystem está montado con noexec: remontar con exec o mover a otra ubicación"
            ],
            a_en: [
                "Check file permissions: ls -la <file>",
                "If missing +x: chmod +x <file>",
                "If requires root: prefix with sudo",
                "Check ownership: chown user:user <file> if needed",
                "If filesystem is mounted with noexec: remount with exec or move to another location"
            ]
        },
        {
            q_es: "Q59. Disco lleno en servidor Linux?",
            q_en: "Q59. Disk full on Linux server?",
            level: "L2",
            a_es: [
                "Diagnosticar: df -h para ver uso general, du -sh /* para encontrar directorios grandes",
                "Limpiar logs viejos: journalctl --vacuum-size=500M, truncar en /var/log",
                "Limpiar caché de paquetes: sudo apt clean / sudo yum clean all",
                "Buscar archivos grandes: find / -type f -size +100M -exec ls -lh {} \\;",
                "Verificar inodos agotados: df -i (poco común pero pasa con muchos archivos pequeños)",
                "Configurar logrotate si logs crecen sin control"
            ],
            a_en: [
                "Diagnose: df -h for general usage, du -sh /* to find large directories",
                "Clean old logs: journalctl --vacuum-size=500M, truncate in /var/log",
                "Clean package cache: sudo apt clean / sudo yum clean all",
                "Find large files: find / -type f -size +100M -exec ls -lh {} \\;",
                "Check inodes exhausted: df -i (uncommon but happens with many small files)",
                "Configure logrotate if logs grow uncontrollably"
            ]
        },
        {
            q_es: "Q60. Servicio no inicia / demonio caído?",
            q_en: "Q60. Service won't start / daemon down?",
            level: "L2",
            a_es: [
                "Verificar estado: systemctl status <servicio>",
                "Ver logs: journalctl -u <servicio> -n 50 --no-pager",
                "Intentar start manual: sudo systemctl start <servicio> y ver errores",
                "Verificar config syntax si aplica: nginx -t, sshd -t, apachectl configtest",
                "Verificar dependencias: systemctl list-dependencies <servicio>",
                "Verificar puerto no ocupado: ss -tlnp | grep <puerto>"
            ],
            a_en: [
                "Check status: systemctl status <service>",
                "View logs: journalctl -u <service> -n 50 --no-pager",
                "Try manual start: sudo systemctl start <service> and watch for errors",
                "Verify config syntax if applicable: nginx -t, sshd -t, apachectl configtest",
                "Check dependencies: systemctl list-dependencies <service>",
                "Verify port not in use: ss -tlnp | grep <port>"
            ]
        },
        {
            q_es: "Q61. Servidor Linux no responde (colgado)?",
            q_en: "Q61. Linux server unresponsive (hung)?",
            level: "L3",
            a_es: [
                "Si SSH responde: ejecutar top/htop, verificar OOM killer: dmesg | grep -i oom",
                "Verificar load average: uptime — si > núcleos de CPU, hay saturación",
                "Verificar I/O wait: iostat -x 1 5 — si %iowait alto, problema de storage",
                "Si no responde en red: usar out-of-band (iLO/iDRAC/IPMI) o pedir consola física",
                "SysRq mágico: echo b > /proc/sysrq-trigger (reinicia seguro si kernel responde)",
                "Revisar /var/log/messages o /var/log/syslog por pánico del kernel"
            ],
            a_en: [
                "If SSH responds: run top/htop, check OOM killer: dmesg | grep -i oom",
                "Check load average: uptime — if > CPU cores, saturation present",
                "Check I/O wait: iostat -x 1 5 — if %iowait high, storage issue",
                "If not responding on network: use out-of-band (iLO/iDRAC/IPMI) or request physical console",
                "Magic SysRq: echo b > /proc/sysrq-trigger (safe reboot if kernel responds)",
                "Check /var/log/messages or /var/log/syslog for kernel panic"
            ]
        },
        {
            q_es: "Q62. Firewall (iptables/nftables/ufw) bloqueando conexiones?",
            q_en: "Q62. Firewall (iptables/nftables/ufw) blocking connections?",
            level: "L3",
            a_es: [
                "UFW: sudo ufw status numbered — ver reglas activas",
                "iptables: sudo iptables -L -n -v — ver cadenas y contadores de hits",
                "nftables: sudo nft list ruleset",
                "Probar conectividad local: sudo nmap -sS localhost -p <puerto>",
                "Agregar regla temporal para test: sudo iptables -A INPUT -p tcp --dport <puerto> -j ACCEPT",
                "Si hay Docker: recordar que Docker bypassa iptables con su propia cadena DOCKER"
            ],
            a_en: [
                "UFW: sudo ufw status numbered — check active rules",
                "iptables: sudo iptables -L -n -v — check chains and hit counters",
                "nftables: sudo nft list ruleset",
                "Test local connectivity: sudo nmap -sS localhost -p <port>",
                "Add temporary test rule: sudo iptables -A INPUT -p tcp --dport <port> -j ACCEPT",
                "If Docker is present: Docker bypasses iptables with its own DOCKER chain"
            ]
        },
        {
            q_es: "Q63. Cómo revisar logs en Linux?",
            q_en: "Q63. How to check logs on Linux?",
            level: "L2",
            a_es: [
                "systemd: journalctl -xe (últimos), journalctl -u <servicio> (por unidad)",
                "Logs legacy: /var/log/syslog, /var/log/messages, /var/log/auth.log",
                "Seguir log en tiempo real: tail -f /var/log/syslog o journalctl -fu <servicio>",
                "Filtrar por tiempo: journalctl --since \"1 hour ago\"",
                "Buscar errores: journalctl -p err -b (errores del boot actual)",
                "Verificar que rsyslog/journald están funcionando: systemctl status rsyslog"
            ],
            a_en: [
                "systemd: journalctl -xe (latest), journalctl -u <service> (by unit)",
                "Legacy logs: /var/log/syslog, /var/log/messages, /var/log/auth.log",
                "Follow log in real-time: tail -f /var/log/syslog or journalctl -fu <service>",
                "Filter by time: journalctl --since \"1 hour ago\"",
                "Search errors: journalctl -p err -b (errors from current boot)",
                "Verify rsyslog/journald is running: systemctl status rsyslog"
            ]
        },
        {
            q_es: "Q64. Usuario no puede ejecutar sudo?",
            q_en: "Q64. User cannot run sudo?",
            level: "L1",
            a_es: [
                "Verificar usuario está en grupo sudo o wheel: groups <usuario>",
                "Agregar: sudo usermod -aG sudo <usuario> (Debian) o wheel (RHEL)",
                "Verificar /etc/sudoers con visudo — no editarlo directamente",
                "Si sudoers tiene error, recuperar con pkexec visudo o boot en single-user mode",
                "Si cuenta root está bloqueada: sudo passwd root o sudo usermod -U root"
            ],
            a_en: [
                "Check if user is in sudo or wheel group: groups <user>",
                "Add: sudo usermod -aG sudo <user> (Debian) or wheel (RHEL)",
                "Check /etc/sudoers with visudo — never edit directly",
                "If sudoers has error, recover with pkexec visudo or boot into single-user mode",
                "If root account is locked: sudo passwd root or sudo usermod -U root"
            ]
        },
        {
            q_es: "Q65. Actualización de paquetes de seguridad?",
            q_en: "Q65. Security package updates?",
            level: "L2",
            a_es: [
                "Debian/Ubuntu: sudo apt update && sudo apt upgrade (o apt dist-upgrade)",
                "RHEL/CentOS: sudo yum update (o dnf upgrade)",
                "Ver solo actualizaciones de seguridad: sudo apt list --upgradable 2>/dev/null | grep -i security",
                "RHEL: sudo yum update --security (solo actualizaciones de seguridad)",
                "Revisar kernel: uname -r vs versiones disponibles",
                "Programar reinicio si se actualizó kernel: sudo reboot o con livepatch (Canonical) / kpatch (RHEL)"
            ],
            a_en: [
                "Debian/Ubuntu: sudo apt update && sudo apt upgrade (or apt dist-upgrade)",
                "RHEL/CentOS: sudo yum update (or dnf upgrade)",
                "View only security updates: sudo apt list --upgradable 2>/dev/null | grep -i security",
                "RHEL: sudo yum update --security (security-only updates)",
                "Check kernel: uname -r vs available versions",
                "Schedule reboot if kernel updated: sudo reboot or with livepatch (Canonical) / kpatch (RHEL)"
            ]
        }
    ]
}
```

- [ ] **Step 2: Add Docker category (10 items)**

```js
'Docker': {
    platform: 'docker',
    color: '#0db7ed',
    items: [
        {
            q_es: "Q66. Contenedor no arranca / se detiene inmediatamente?",
            q_en: "Q66. Container won't start / exits immediately?",
            level: "L2",
            a_es: [
                "Ver logs: docker logs <container>",
                "Ver estado: docker ps -a — chequear Exit Code (code 0 = ok, >0 = error)",
                "Ejecutar interactivo para debug: docker run -it --rm <image> sh",
                "Verificar entrypoint/cmd en Dockerfile: docker inspect <container> | grep Cmd",
                "Probar sin entrypoint para ver error real: docker run --entrypoint sh <image>",
                "Si app necesita config: verificar variables de entorno y volúmenes montados correctamente"
            ],
            a_en: [
                "View logs: docker logs <container>",
                "Check status: docker ps -a — check Exit Code (code 0 = ok, >0 = error)",
                "Run interactive to debug: docker run -it --rm <image> sh",
                "Verify entrypoint/cmd in Dockerfile: docker inspect <container> | grep Cmd",
                "Test without entrypoint to see real error: docker run --entrypoint sh <image>",
                "If app needs config: verify environment variables and mounted volumes are correct"
            ]
        },
        {
            q_es: "Q67. Puerto ya en uso / contenedor no responde en puerto esperado?",
            q_en: "Q67. Port already in use / container not responding on expected port?",
            level: "L2",
            a_es: [
                "Verificar bind: docker ps — ver columna PORTS si se asignó correctamente",
                "Probar: curl localhost:<puerto> o curl http://<container-ip>:<puerto>",
                "Verificar que app dentro del contenedor escucha en 0.0.0.0 (no 127.0.0.1)",
                "Si puerto local ya usado: cambiar mapeo (-p 8081:80) o matar proceso ocupante",
                "Puertos ephemeral: en Mac/Windows Docker corre en VM, probar con localhost no IP de container"
            ],
            a_en: [
                "Verify binding: docker ps — check PORTS column for correct mapping",
                "Test: curl localhost:<port> or curl http://<container-ip>:<port>",
                "Verify app inside container listens on 0.0.0.0 (not 127.0.0.1)",
                "If local port in use: change mapping (-p 8081:80) or kill occupying process",
                "Ephemeral ports: on Mac/Windows Docker runs in VM, test with localhost not container IP"
            ]
        },
        {
            q_es: "Q68. \"Permission denied\" al ejecutar docker sin sudo?",
            q_en: "Q68. \"Permission denied\" running docker without sudo?",
            level: "L1",
            a_es: [
                "Agregar usuario al grupo docker: sudo usermod -aG docker $USER",
                "Cerrar sesión y volver a entrar (o newgrp docker)",
                "Si el grupo docker no existe: crearlo con sudo groupadd docker",
                "⚠ Riesgo de seguridad: grupo docker da acceso root equivalente al socket",
                "Alternativa rootless: seguir docs.docker.com/engine/security/rootless/"
            ],
            a_en: [
                "Add user to docker group: sudo usermod -aG docker $USER",
                "Log out and back in (or newgrp docker)",
                "If docker group doesn't exist: create with sudo groupadd docker",
                "⚠ Security risk: docker group grants equivalent root access via socket",
                "Rootless alternative: follow docs.docker.com/engine/security/rootless/"
            ]
        },
        {
            q_es: "Q69. Imagen no se descarga / Docker Hub inaccesible?",
            q_en: "Q69. Image won't pull / Docker Hub inaccessible?",
            level: "L2",
            a_es: [
                "Verificar conectividad: docker pull hello-world",
                "Revisar rate limits anónimos: Docker Hub permite 100 pulls/6h sin login",
                "Hacer login: docker login (si no hay cuenta, rate limit es menor)",
                "Si hay proxy corporativo: configurar ~/.docker/config.json con proxy settings",
                "Configurar mirror registry en /etc/docker/daemon.json (registry-mirrors)",
                "Si usa self-hosted registry: probar curl http://registry:5000/v2/_catalog"
            ],
            a_en: [
                "Check connectivity: docker pull hello-world",
                "Check anonymous rate limits: Docker Hub allows 100 pulls/6h without login",
                "Login: docker login (without account, rate limit is lower)",
                "If behind corporate proxy: configure ~/.docker/config.json with proxy settings",
                "Set up registry mirror in /etc/docker/daemon.json (registry-mirrors)",
                "If using self-hosted registry: test curl http://registry:5000/v2/_catalog"
            ]
        },
        {
            q_es: "Q70. Volumen montado no aparece dentro del contenedor?",
            q_en: "Q70. Mounted volume not visible inside container?",
            level: "L2",
            a_es: [
                "Verificar mount: docker inspect <container> | jq '.[].Mounts'",
                "Si el path destino no existe en la imagen: Docker lo crea como root (puede no tener permisos)",
                "Verificar permisos: ls -la en el host vs dentro del contenedor (UID/GID pueden diferir)",
                "Bind mount: la ruta host debe ser absoluta (no funciona relativa sin $(pwd))",
                "Named volume: docker volume ls para listar, docker volume inspect <name> para ruta real",
                "En Mac: /Users, /private, /tmp son compartidos por defecto; otros paths no"
            ],
            a_en: [
                "Verify mount: docker inspect <container> | jq '.[].Mounts'",
                "If target path doesn't exist in image: Docker creates it as root (may lack permissions)",
                "Check permissions: ls -la on host vs inside container (UID/GID may differ)",
                "Bind mount: host path must be absolute (relative won't work without $(pwd))",
                "Named volume: docker volume ls to list, docker volume inspect <name> for real path",
                "On Mac: /Users, /private, /tmp are shared by default; other paths are not"
            ]
        },
        {
            q_es: "Q71. Espacio en disco / imágenes huérfanas ocupando GB?",
            q_en: "Q71. Disk space / dangling images taking GBs?",
            level: "L2",
            a_es: [
                "Ver uso: docker system df",
                "Limpiar todo lo no usado: docker system prune -a --volumes (cuidado con volúmenes!)",
                "Limpiar solo imágenes colgantes: docker image prune",
                "Limpiar contenedores parados: docker container prune",
                "Ver imágenes por tamaño: docker images --format \"{{.Repository}}:{{.Tag}} {{.Size}}\" | sort -k2 -h",
                "Si overlay2 crece sin control: verificar logs de contenedores caídos y rotación"
            ],
            a_en: [
                "Check usage: docker system df",
                "Clean all unused: docker system prune -a --volumes (careful with volumes!)",
                "Clean only dangling images: docker image prune",
                "Clean stopped containers: docker container prune",
                "View images by size: docker images --format \"{{.Repository}}:{{.Tag}} {{.Size}}\" | sort -k2 -h",
                "If overlay2 grows uncontrollably: check logs from stopped containers and rotation"
            ]
        },
        {
            q_es: "Q72. Red entre contenedores no funciona / DNS interno falla?",
            q_en: "Q72. Container-to-container networking / internal DNS failing?",
            level: "L3",
            a_es: [
                "Verificar ambos contenedores están en la misma network: docker network inspect <network>",
                "Probar conectividad: docker exec <c1> ping <c2-name>",
                "DNS interno resuelve por container-name, solo en user-defined networks (no default bridge)",
                "Verificar bridge network default tiene comunicación solo por IP, no por nombre",
                "docker-compose: los servicios se resuelven por nombre de servicio (no container name)",
                "Verificar network_mode: if network_mode: host, el container comparte namespace de red del host"
            ],
            a_en: [
                "Verify both containers are on the same network: docker network inspect <network>",
                "Test connectivity: docker exec <c1> ping <c2-name>",
                "Internal DNS resolves by container-name, only on user-defined networks (not default bridge)",
                "Default bridge only allows communication by IP, not by name",
                "docker-compose: services resolve by service name (not container name)",
                "Verify network_mode: if network_mode: host, container shares host network namespace"
            ]
        },
        {
            q_es: "Q73. Logs del contenedor / cómo debuggear un container que falla?",
            q_en: "Q73. Container logs / how to debug a failing container?",
            level: "L2",
            a_es: [
                "Ver logs recientes: docker logs --tail 100 -f <container>",
                "Logs con timestamps: docker logs -t <container>",
                "Inspeccionar estado: docker inspect <container> | jq '.[0].State'",
                "Ejecutar comando dentro de container activo: docker exec -it <container> sh/bash",
                "Copiar archivos: docker cp <container>:/path/to/file ./local",
                "Exportar filesystem: docker export <container> -o debug.tar (para inspeccionar offline)"
            ],
            a_en: [
                "View recent logs: docker logs --tail 100 -f <container>",
                "Logs with timestamps: docker logs -t <container>",
                "Inspect state: docker inspect <container> | jq '.[0].State'",
                "Run command inside running container: docker exec -it <container> sh/bash",
                "Copy files: docker cp <container>:/path/to/file ./local",
                "Export filesystem: docker export <container> -o debug.tar (for offline inspection)"
            ]
        },
        {
            q_es: "Q74. Docker daemon caído o no responde?",
            q_en: "Q74. Docker daemon down or not responding?",
            level: "L2",
            a_es: [
                "Verificar daemon: sudo systemctl status docker",
                "Ver logs del daemon: journalctl -u docker -n 50 --no-pager",
                "Iniciar: sudo systemctl start docker",
                "Si no inicia: revisar /etc/docker/daemon.json por errores de sintaxis",
                "Verificar que containerd está corriendo: sudo systemctl status containerd",
                "Probar socket: sudo docker version (vs docker version sin sudo para probar socket)"
            ],
            a_en: [
                "Check daemon: sudo systemctl status docker",
                "View daemon logs: journalctl -u docker -n 50 --no-pager",
                "Start: sudo systemctl start docker",
                "If won't start: check /etc/docker/daemon.json for syntax errors",
                "Verify containerd is running: sudo systemctl status containerd",
                "Test socket: sudo docker version (vs docker version without sudo to test socket)"
            ]
        },
        {
            q_es: "Q75. Build de imagen falla / errores en Dockerfile?",
            q_en: "Q75. Image build fails / Dockerfile errors?",
            level: "L2",
            a_es: [
                "Ver error exacto en la línea donde falló el build",
                "Re-build sin cache: docker build --no-cache -t <tag> .",
                "Errores comunes: RUN usa shell diferente (apt-get no funciona en Alpine sin apt),
                "Layer cache expira en COPY si cambian archivos — ordenar instrucciones de menos a más cambiantes",
                "Si COPY no encuentra el archivo: verificar .dockerignore y contexto de build",
                "Para debuggear: docker build --target <stage> (si usa multi-stage)"
            ],
            a_en: [
                "Check exact error at the line where build failed",
                "Rebuild without cache: docker build --no-cache -t <tag> .",
                "Common errors: RUN uses different shell (apt-get doesn't work on Alpine without apt)",
                "Layer cache expires on COPY when files change — order instructions from least to most changing",
                "If COPY can't find file: check .dockerignore and build context",
                "To debug: docker build --target <stage> (if using multi-stage)"
            ]
        }
    ]
}
```

- [ ] **Step 3: Add Docker Compose category (8 items)**

```js
'Docker Compose': {
    platform: 'docker',
    color: '#0db7ed',
    items: [
        {
            q_es: "Q76. docker compose up falla / error de sintaxis en YAML?",
            q_en: "Q76. docker compose up fails / YAML syntax error?",
            level: "L1",
            a_es: [
                "Validar YAML: docker compose config (muestra el YAML procesado o el error)",
                "Indentación incorrecta es la causa #1 — YAML usa espacios (no tabs)",
                "Verificar que la versión de compose sea compatible con la sintaxis usada",
                "Errores comunes: puertos (\"8080:80\" bien, 8080:80 mal — necesita string para ranges si >1)",
                "Verificar que las imágenes referenciadas existen o los builds Dockerfile existen",
                "Usar linter online o local: yamllint docker-compose.yml"
            ],
            a_en: [
                "Validate YAML: docker compose config (shows parsed YAML or the error)",
                "Incorrect indentation is cause #1 — YAML uses spaces (not tabs)",
                "Verify compose version is compatible with the syntax used",
                "Common errors: ports (\"8080:80\" correct, 8080:80 wrong — needs string for ranges if >1)",
                "Verify referenced images exist or Dockerfile builds exist",
                "Use linter online or local: yamllint docker-compose.yml"
            ]
        },
        {
            q_es: "Q77. Servicio depende de otro y no espera / dependency error?",
            q_en: "Q77. Service depends on another but doesn't wait / dependency error?",
            level: "L2",
            a_es: [
                "depends_on solo espera a que el container inicie, NO a que la app esté lista",
                "Usar condition: service_healthy con healthcheck para esperar que app esté lista",
                "Ejemplo healthcheck: test: [\"CMD\", \"pg_isready\", \"-U\", \"postgres\"]",
                "Herramientas como wait-for-it.sh o dockerize para scripts de espera en entrypoint",
                "Verificar nombres de servicio en depends_on coinciden exactamente con el servicio"
            ],
            a_en: [
                "depends_on only waits for container to start, NOT for the app to be ready",
                "Use condition: service_healthy with healthcheck to wait for app readiness",
                "Example healthcheck: test: [\"CMD\", \"pg_isready\", \"-U\", \"postgres\"]",
                "Tools like wait-for-it.sh or dockerize for wait scripts in entrypoint",
                "Verify service names in depends_on match the service name exactly"
            ]
        },
        {
            q_es: "Q78. Variables de entorno no se cargan (.env file)?",
            q_en: "Q78. Environment variables not loading (.env file)?",
            level: "L2",
            a_es: [
                "docker compose lee .env automáticamente del mismo directorio que docker-compose.yml",
                "Verificar que .env tiene formato correcto: CLAVE=valor (sin espacios, sin comillas)",
                "Variables en env_file: require archivo diferente al .env por defecto",
                "Precedencia: environment > env_file > .env file",
                "Probar: docker compose run <servicio> env para listar variables pasadas",
                "Si la variable no se expande: usar ${VAR:?error} para forzar error en tiempo de compose"
            ],
            a_en: [
                "docker compose reads .env automatically from the same directory as docker-compose.yml",
                "Verify .env has correct format: KEY=value (no spaces, no quotes)",
                "Variables in env_file: requires different file than default .env",
                "Precedence: environment > env_file > .env file",
                "Test: docker compose run <service> env to list passed variables",
                "If variable doesn't expand: use ${VAR:?error} to force error at compose time"
            ]
        },
        {
            q_es: "Q79. Puertos expuestos no redirigen correctamente?",
            q_en: "Q79. Exposed ports not forwarding correctly?",
            level: "L2",
            a_es: [
                "Verificar que app dentro del contenedor escucha en 0.0.0.0 no 127.0.0.1",
                "Ver mapeo: docker compose ps — ver columna PORTS",
                "Si múltiples servicios exponen el mismo puerto: usar diferentes binds",
                "Probar: docker compose exec <servicio> curl http://localhost:<puerto>",
                "Recordar: ports mapea al host, expose solo documenta (no publica)",
                "En Mac/Windows: localhost funciona pero no la IP de la VM de Docker"
            ],
            a_en: [
                "Verify app inside container listens on 0.0.0.0 not 127.0.0.1",
                "Check mapping: docker compose ps — check PORTS column",
                "If multiple services expose same port: use different binds",
                "Test: docker compose exec <service> curl http://localhost:<port>",
                "Remember: ports maps to host, expose only documents (doesn't publish)",
                "On Mac/Windows: localhost works but Docker VM IP does not"
            ]
        },
        {
            q_es: "Q80. Volumen nombrado no se crea o persiste datos?",
            q_en: "Q80. Named volume not created or persisting data?",
            level: "L2",
            a_es: [
                "Volúmenes nombrados se declaran en top-level volumes: del archivo compose",
                "Verificar: docker volume ls, docker volume inspect <name>",
                "docker compose down NO borra volúmenes nombrados (solo ephemeral containers)",
                "docker compose down -v SÍ borra volúmenes — usar con cuidado!",
                "Si datos no persisten: verificar que la app escribe en el path correcto del mount",
                "Verificar permisos de escritura dentro del contenedor en el path montado"
            ],
            a_en: [
                "Named volumes must be declared in top-level volumes: in compose file",
                "Verify: docker volume ls, docker volume inspect <name>",
                "docker compose down does NOT delete named volumes (only ephemeral containers)",
                "docker compose down -v DOES delete volumes — use with caution!",
                "If data not persisting: verify app writes to the correct mounted path",
                "Check write permissions inside container on the mounted path"
            ]
        },
        {
            q_es: "Q81. Red interna entre servicios no funciona?",
            q_en: "Q81. Internal network between services not working?",
            level: "L3",
            a_es: [
                "docker compose crea red default automáticamente — servicios se ven por nombre de servicio",
                "Verificar: docker compose exec <servicio> ping <otro-servicio>",
                "Si usa network externa: debe existir antes de levantar el compose",
                "network_mode: host rompe la red interna de compose (container usa host stack)",
                "Si usa static IPs: solo posible en redes con subnet definida manualmente",
                "Verificar firewall del host no bloquea tráfico entre contenedores"
            ],
            a_en: [
                "docker compose creates a default network automatically — services resolve by service name",
                "Verify: docker compose exec <service> ping <other-service>",
                "If using external network: it must exist before starting compose",
                "network_mode: host breaks compose internal networking (container uses host stack)",
                "If using static IPs: only possible on networks with manually defined subnet",
                "Check host firewall isn't blocking container-to-container traffic"
            ]
        },
        {
            q_es: "Q82. docker compose down borra datos (volumen efímero)?",
            q_en: "Q82. docker compose down deletes data (ephemeral volume)?",
            level: "L1",
            a_es: [
                "docker compose down borra contenedores y networks, NO volúmenes nombrados",
                "docker compose down -v borra todo incluyendo volúmenes — datos PERDIDOS",
                "docker compose stop vs down: stop solo para contenedores, down los elimina",
                "Siempre usar volúmenes nombrados para datos persistentes (no anonymous volumes)",
                "Backup de datos antes de docker compose down -v en producción"
            ],
            a_en: [
                "docker compose down removes containers and networks, NOT named volumes",
                "docker compose down -v removes everything including volumes — data LOST",
                "docker compose stop vs down: stop only pauses containers, down removes them",
                "Always use named volumes for persistent data (not anonymous volumes)",
                "Backup data before docker compose down -v in production"
            ]
        },
        {
            q_es: "Q83. Healthcheck de servicio no pasa?",
            q_en: "Q83. Service healthcheck not passing?",
            level: "L3",
            a_es: [
                "Ver healthchecks: docker compose ps — columna STATUS muestra (healthy)/(unhealthy)",
                "Ver logs del healthcheck: docker inspect <container> | jq '.[0].State.Health'",
                "Test: interval, retries, start_period — dar tiempo para que app arranque",
                "Errores comunes: healthcheck usa curl que no está en la imagen (instalar en Dockerfile)",
                "Sintaxis: test: [\"CMD-SHELL\", \"curl -f http://localhost || exit 1\"]",
                "start_period evita que reinicios tempranos fallen el healthcheck por startup lento"
            ],
            a_en: [
                "View healthchecks: docker compose ps — STATUS column shows (healthy)/(unhealthy)",
                "View healthcheck logs: docker inspect <container> | jq '.[0].State.Health'",
                "Tuning: interval, retries, start_period — give time for app startup",
                "Common errors: healthcheck uses curl which isn't in image (install in Dockerfile)",
                "Syntax: test: [\"CMD-SHELL\", \"curl -f http://localhost || exit 1\"]",
                "start_period prevents early restarts from failing healthcheck due to slow startup"
            ]
        }
    ]
}
```

- [ ] **Step 4: Add Kubernetes category (10 items)**

```js
'Kubernetes': {
    platform: 'kubernetes',
    color: '#326ce5',
    items: [
        {
            q_es: "Q84. Pod en CrashLoopBackOff / no ready?",
            q_en: "Q84. Pod in CrashLoopBackOff / not ready?",
            level: "L2",
            a_es: [
                "kubectl describe pod <pod> — ver Events y Reason del fallo",
                "kubectl logs <pod> (o logs <pod> -c <container> para multi-container)",
                "kubectl logs --previous <pod> — logs de la ejecución anterior (útil en CrashLoop)",
                "Causas comunes: error en entrypoint, falta de config/env, recurso insuficiente",
                "Verificar resource requests/limits no son muy restrictivos",
                "Probar correr el container localmente con docker run <image> para aislar el problema"
            ],
            a_en: [
                "kubectl describe pod <pod> — check Events and Reason for failure",
                "kubectl logs <pod> (or logs <pod> -c <container> for multi-container)",
                "kubectl logs --previous <pod> — logs from previous run (useful in CrashLoop)",
                "Common causes: entrypoint error, missing config/env, insufficient resources",
                "Verify resource requests/limits aren't too restrictive",
                "Try running the container locally with docker run <image> to isolate the issue"
            ]
        },
        {
            q_es: "Q85. Namespace no existe / contexto incorrecto?",
            q_en: "Q85. Namespace doesn't exist / wrong context?",
            level: "L1",
            a_es: [
                "Ver contexto actual: kubectl config current-context",
                "Listar contextos: kubectl config get-contexts",
                "Cambiar contexto: kubectl config use-context <name>",
                "Ver namespace por defecto del contexto: kubectl config view --minify | grep namespace",
                "Listar namespaces: kubectl get namespaces",
                "Crear namespace: kubectl create namespace <name>",
                "Usar namespace sin cambiar contexto: kubectl get pods -n <namespace>"
            ],
            a_en: [
                "Check current context: kubectl config current-context",
                "List contexts: kubectl config get-contexts",
                "Switch context: kubectl config use-context <name>",
                "Check default namespace for context: kubectl config view --minify | grep namespace",
                "List namespaces: kubectl get namespaces",
                "Create namespace: kubectl create namespace <name>",
                "Use namespace without switching context: kubectl get pods -n <namespace>"
            ]
        },
        {
            q_es: "Q86. Imagen no se puede descargar (ImagePullBackOff / ErrImagePull)?",
            q_en: "Q86. Image won't pull (ImagePullBackOff / ErrImagePull)?",
            level: "L2",
            a_es: [
                "Verificar nombre de imagen en el deployment: kubectl describe pod <pod>",
                "Si imagen privada: crear Secret de registry y agregar imagePullSecrets al pod",
                "kubectl create secret docker-registry regcred --docker-server=... --docker-username=...",
                "Verificar imagePullPolicy: Always vs IfNotPresent vs Never",
                "En Minikube: evaluar minikube docker-env para usar daemon local",
                "Rate limits de Docker Hub aplican también en K8s — usar mirror o pull-through cache"
            ],
            a_en: [
                "Verify image name in deployment: kubectl describe pod <pod>",
                "If private image: create registry Secret and add imagePullSecrets to pod",
                "kubectl create secret docker-registry regcred --docker-server=... --docker-username=...",
                "Check imagePullPolicy: Always vs IfNotPresent vs Never",
                "On Minikube: eval minikube docker-env to use local daemon",
                "Docker Hub rate limits apply in K8s too — use mirror or pull-through cache"
            ]
        },
        {
            q_es: "Q87. Servicio no expone el pod / Service sin endpoints?",
            q_en: "Q87. Service not exposing pod / Service with no endpoints?",
            level: "L2",
            a_es: [
                "kubectl describe svc <service> — ver Endpoints y Selector",
                "kubectl get endpoints <service> — si está vacío, el selector no matchea pods",
                "Verificar labels del pod: kubectl get pods --show-labels",
                "El selector del Service debe coincidir con labels del pod exactamente",
                "Verificar puertos: targetPort en Service debe coincidir con containerPort del pod",
                "Verificar service type: ClusterIP (solo interno), NodePort, LoadBalancer"
            ],
            a_en: [
                "kubectl describe svc <service> — check Endpoints and Selector",
                "kubectl get endpoints <service> — if empty, selector doesn't match pods",
                "Verify pod labels: kubectl get pods --show-labels",
                "Service selector must match pod labels exactly",
                "Verify ports: targetPort in Service must match containerPort in pod",
                "Check service type: ClusterIP (internal only), NodePort, LoadBalancer"
            ]
        },
        {
            q_es: "Q88. Ingress no enruta al servicio correcto?",
            q_en: "Q88. Ingress not routing to the correct service?",
            level: "L3",
            a_es: [
                "kubectl describe ingress <name> — ver reglas y backends",
                "Verificar que el Ingress Controller está instalado: kubectl get pods -n ingress-nginx",
                "El host del Ingress debe coincidir con el Host header de la request",
                "Si usa TLS: verificar secreto existe y está en el namespace correcto",
                "Verificar que el Service existe y tiene endpoints (ver Task Q87)",
                "Probar conectividad: kubectl port-forward svc/<service> 8080:80 y curl localhost:8080"
            ],
            a_en: [
                "kubectl describe ingress <name> — check rules and backends",
                "Verify Ingress Controller is installed: kubectl get pods -n ingress-nginx",
                "Ingress host must match the request's Host header",
                "If using TLS: verify secret exists and is in the correct namespace",
                "Verify Service exists and has endpoints (see Task Q87)",
                "Test connectivity: kubectl port-forward svc/<service> 8080:80 and curl localhost:8080"
            ]
        },
        {
            q_es: "Q89. PersistentVolume no se monta / PVC pending?",
            q_en: "Q89. PersistentVolume not mounting / PVC pending?",
            level: "L3",
            a_es: [
                "kubectl describe pvc <name> — ver Events: por qué está pendiente",
                "Verificar StorageClass existe: kubectl get storageclass",
                "Si usa dynamic provisioning: verificar provisioner configurado y cloud provider",
                "PV debe tener accessModes compatibles (ReadWriteOnce, ReadOnlyMany, ReadWriteMany)",
                "Capacity: el PV debe tener suficiente capacidad para el claim del PVC",
                "Si PV manual: verificar phase (Available/Bound), reclaim policy, y selector match"
            ],
            a_en: [
                "kubectl describe pvc <name> — check Events: why it's pending",
                "Verify StorageClass exists: kubectl get storageclass",
                "If using dynamic provisioning: verify provisioner config and cloud provider",
                "PV must have compatible accessModes (ReadWriteOnce, ReadOnlyMany, ReadWriteMany)",
                "Capacity: PV must have enough capacity for the PVC claim",
                "If manual PV: verify phase (Available/Bound), reclaim policy, and selector match"
            ]
        },
        {
            q_es: "Q90. Recurso no se aplica con kubectl apply / error de validación?",
            q_en: "Q90. Resource won't apply with kubectl apply / validation error?",
            level: "L2",
            a_es: [
                "Validar YAML: kubectl apply --dry-run=client -f <file.yaml> — muestra errores sin aplicar",
                "Errores comunes: apiVersion incorrecta (apps/v1 vs extensions/v1beta1)",
                "Verificar versión de K8s: kubectl version — determinar apiVersions disponibles",
                "Errores de campo: kubectl explain <resource>.<field> para ver schema",
                "Si el recurso ya existe y se actualiza: --server-side apply para merge strategies complejas",
                "Si falla por webhook de validación: kubectl apply --validate=false (solo debug)"
            ],
            a_en: [
                "Validate YAML: kubectl apply --dry-run=client -f <file.yaml> — shows errors without applying",
                "Common errors: incorrect apiVersion (apps/v1 vs extensions/v1beta1)",
                "Check K8s version: kubectl version — determine available apiVersions",
                "Field errors: kubectl explain <resource>.<field> to see schema",
                "If resource exists and is updated: --server-side apply for complex merge strategies",
                "If failing due to validation webhook: kubectl apply --validate=false (debug only)"
            ]
        },
        {
            q_es: "Q91. Resource limits / pod evicted por falta de memoria?",
            q_en: "Q91. Resource limits / pod evicted due to memory pressure?",
            level: "L2",
            a_es: [
                "Pod evictado se ve con: kubectl get pods — status Evicted",
                "Ver razón: kubectl describe pod <pod> — Status Reason: Evicted",
                "Ajustar resource requests/limits: revisar usage actual vs asignado",
                "Comando útil: kubectl top pod — ver consumo real de CPU/Memoria",
                "Si node está overcommitted: revisar otros pods en el mismo nodo",
                "Soluciones: aumentar recursos, agregar nodos, configurar resource quotas",
                "Quality of Service: Guaranteed > Burstable > BestEffort (requests == limits es mejor)"
            ],
            a_en: [
                "Evicted pods visible with: kubectl get pods — status Evicted",
                "Check reason: kubectl describe pod <pod> — Status Reason: Evicted",
                "Adjust resource requests/limits: review actual usage vs assigned",
                "Useful command: kubectl top pod — view real CPU/Memory consumption",
                "If node is overcommitted: check other pods on same node",
                "Solutions: increase resources, add nodes, configure resource quotas",
                "Quality of Service: Guaranteed > Burstable > BestEffort (requests == limits is best)"
            ]
        },
        {
            q_es: "Q92. Cómo ver logs de un pod / kubectl logs y describe?",
            q_en: "Q92. How to view pod logs / kubectl logs and describe?",
            level: "L1",
            a_es: [
                "Logs básicos: kubectl logs <pod>",
                "Logs en tiempo real: kubectl logs -f <pod>",
                "Multi-container: kubectl logs <pod> -c <container-name>",
                "Últimas 50 líneas: kubectl logs --tail=50 <pod>",
                "Describe completo: kubectl describe pod <pod> — Events, Conditions, Status",
                "Formato YAML/JSON: kubectl get pod <pod> -o yaml (o -o json)",
                "Logs de deployments: kubectl logs deployment/<name>"
            ],
            a_en: [
                "Basic logs: kubectl logs <pod>",
                "Real-time logs: kubectl logs -f <pod>",
                "Multi-container: kubectl logs <pod> -c <container-name>",
                "Last 50 lines: kubectl logs --tail=50 <pod>",
                "Full describe: kubectl describe pod <pod> — Events, Conditions, Status",
                "YAML/JSON output: kubectl get pod <pod> -o yaml (or -o json)",
                "Deployment logs: kubectl logs deployment/<name>"
            ]
        },
        {
            q_es: "Q93. RBAC / permisos insuficientes del service account?",
            q_en: "Q93. RBAC / insufficient service account permissions?",
            level: "L3",
            a_es: [
                "Verificar service account del pod: kubectl describe pod <pod> | grep Service Account",
                "Ver roles asociados: kubectl get role,rolebinding,clusterrole,clusterrolebinding -n <ns>",
                "kubectl auth can-i — verificar permisos: kubectl auth can-i create pods --as system:serviceaccount:<ns>:<sa>",
                "Errores típicos: 403 Forbidden en API calls internas",
                "Verificar que RoleBinding referencia el Role y ServiceAccount correctos",
                "Para debugging temporal: kubectl create clusterrolebinding debug --clusterrole=cluster-admin --serviceaccount=<ns>:<sa>",
                "⚠ No dejar clusterrolebindings temporales en producción"
            ],
            a_en: [
                "Check pod's service account: kubectl describe pod <pod> | grep Service Account",
                "View associated roles: kubectl get role,rolebinding,clusterrole,clusterrolebinding -n <ns>",
                "kubectl auth can-i — verify permissions: kubectl auth can-i create pods --as system:serviceaccount:<ns>:<sa>",
                "Typical errors: 403 Forbidden on internal API calls",
                "Verify RoleBinding references the correct Role and ServiceAccount",
                "For temporary debugging: kubectl create clusterrolebinding debug --clusterrole=cluster-admin --serviceaccount=<ns>:<sa>",
                "⚠ Don't leave temporary clusterrolebindings in production"
            ]
        }
    ]
}
```

### Task 4: Update render function for bilingual support + level badges

**Files:**
- Modify: `troubleshooting-guide-v2.html`

- [ ] **Step 1: Update `render()` and stats text to use `t()`**

In `render()`, change stats line:
```js
document.getElementById('resultStats').textContent = `${t('statsShowing')} ${totalItems} ${t('statsItems')}`;
```

Initial stats in HTML:
```html
<span id="resultStats">Mostrando todos los elementos</span>
```
Set via JS in `init()`:
```js
document.getElementById('resultStats').textContent = t('statsAll');
```

No results text:
```html
<div id="noResults" class="no-results" style="display: none;">
    No se encontraron resultados. Intenta otra búsqueda.
</div>
```
Change to use `t()`:
```js
// In render(), when no results:
noResults.textContent = t('noResults');
```

- [ ] **Step 2: Update `createCategoryElement()` for bilingual + level badge**

```js
createCategoryElement(categoryName, categoryData, delay) {
    const categoryDiv = document.createElement('div');
    categoryDiv.className = 'category';
    categoryDiv.style.animationDelay = `${delay}s`;

    const header = document.createElement('div');
    header.className = 'category-header';
    header.innerHTML = `
        <span>${categoryName}</span>
        <span class="toggle-icon">▼</span>
    `;

    header.addEventListener('click', () => {
        categoryDiv.classList.toggle('expanded');
    });

    const itemsDiv = document.createElement('div');
    itemsDiv.className = 'items';

    categoryData.items.forEach((item, idx) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'item';

        const qText = currentLang === 'es' ? item.q_es : item.q_en;
        const aTexts = currentLang === 'es' ? item.a_es : item.a_en;
        const level = item.level || 'L2';

        const questionEl = document.createElement('div');
        questionEl.className = 'item-question';
        questionEl.innerHTML = `
            <span>${qText}</span>
            <span class="item-arrow">→</span>
        `;

        const answerEl = document.createElement('div');
        answerEl.className = 'item-answer';
        const platformBadge = `<span class="platform-badge ${categoryData.platform}">${categoryData.platform.toUpperCase()}</span>`;
        const levelBadge = `<span class="level-badge ${level.toLowerCase()}">${level}</span>`;
        answerEl.innerHTML = `
            <div class="answer-content">
                ${platformBadge}${levelBadge}
                <ul>${aTexts.map(a => `<li>${a}</li>`).join('')}</ul>
            </div>
        `;

        questionEl.addEventListener('click', () => {
            itemEl.classList.toggle('active');
        });

        itemEl.appendChild(questionEl);
        itemEl.appendChild(answerEl);
        itemsDiv.appendChild(itemEl);
    });

    categoryDiv.appendChild(header);
    categoryDiv.appendChild(itemsDiv);
    return categoryDiv;
}
```

- [ ] **Step 3: Update init to set initial UI strings**

```js
init() {
    this.setupEventListeners();
    this.updateUIStrings();
    this.render();
}
```

### Task 5: Verify and polish

**Files:**
- Modify: `troubleshooting-guide-v2.html`

- [ ] **Step 1: Open in browser and verify**
  - Language toggle switches all content ES/EN
  - Level badges show correct colors
  - Platform filter works with new categories
  - Level filter works (Todos/L1/L2/L3)
  - Search works across both languages
  - All 17 categories render

- [ ] **Step 2: Verify original v1 is untouched**
```bash
diff <(grep -c "Q56" troubleshooting-guide.html) <(echo 0)
```
Expected: original v1 has no Q56-Q93.

- [ ] **Step 3: Fix any issues found during verification**

---
