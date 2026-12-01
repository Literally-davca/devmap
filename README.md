# DevMap

Univerzální multi-skill plugin pro **Antigravity**, **Claude Code**, **OpenAI Codex / ChatGPT**, **Cursor** a **Gemini CLI**.

Spojuje strukturovanou **Mind Mapu** projektu s lokálním **Graphify** grafem kódu, řešením kolizí, oddělenou větví oprav (`fixes/`) a bezpečnostními zónami (`public` / `auth` / `internal`) — s hlavním cílem **vědět co dělat, kde dělat a spálit co nejméně tokenů**.

## Proč šetří tokeny
- **8 malých skillů místo 1 obřího:** agent načte jen instrukce pro aktuální typ práce (`devmap`, `devmap-concept`, `devmap-map`, `devmap-feature`, `devmap-plan`, `devmap-fix`, `devmap-design`, `devmap-install`).
- **Atomické `.md` soubory místo jednoho dlouhého dokumentu:** každý uzel má 1-řádkové `summary` a žije v samostatném souboru pod `.devmap/`.
- **Agent nikdy nečte celé `graph.json` ani `code-graph.json`:** používá chirurgické CLI dotazy (`devmap status`, `devmap blueprint`, `devmap context <id>`, `devmap find`, `devmap impact`) a otevírá rovnou přesné řádky `StartLine-EndLine`.
- **0-tokenový skener a kontroly:** inkrementální AST/regex sken kódu a kontrola kolizí (`devmap sync && devmap check`) běží čistě lokálně v Node.js bez LLM.
- **Interaktivní design partner (`v0.4.0`):** skill `devmap-feature` (`small` / `feature` / `big`) vede rozhovor po jednom rozhodnutí, hlídá dopad a rozpad velkých funkcí, přizpůsobuje checklist profilu projektu (open-source vs. veřejný SaaS), ukládá navazující nápady jako atomické `idea` uzly a v UI u nápadů nabízí přímý prompt **Rozpracovat funkci**.
- **Vizuální Mind Mapa (`v0.3.0+`):** 6 pohledů (Strom ↔, Strom ↕, Radiální 360°, Zónové swimlanes, Kanban s oddělenými sloupci Nápady/Naplánováno, Graphify), podpora touchpadu (2 prsty = posun, pinch = zoom ke kurzoru), sbalitelný levý panel, zavíratelný pravý panel s ochranou neuložených změn, formátovaný Markdown náhled + fullscreen čtečka/editor, tlačítko **Prompt pro agenta**, klikací náhled přesných řádků kódu (`Code Locations`), rychlá paleta `Ctrl+K`, bezpečné mazání do `.devmap/.trash/` a volitelné Git hooky (`devmap hook install`).

## Instalace

> **Požadavky:** `Node.js >= 20` a `git` (nulové `npm` závislosti — vše běží přímo přes `node`).

### 1. Automatická instalace (všechna detekovaná AI najednou)
Automaticky nainstaluje CLI a rozpozná `.gemini`, `.claude`, `.codex`, `.cursor` + vždy přidá `~/.agents/skills`:

**Windows (PowerShell):**
```powershell
if (!(Test-Path "$env:USERPROFILE\.devmap\src")) { git clone https://github.com/Literally-davca/devmap.git "$env:USERPROFILE\.devmap\src" } else { git -C "$env:USERPROFILE\.devmap\src" pull --ff-only }
node "$env:USERPROFILE\.devmap\src\install.mjs" --repo Literally-davca/devmap
```

**macOS / Linux (Bash):**
```bash
[ -d "$HOME/.devmap/src" ] && git -C "$HOME/.devmap/src" pull --ff-only || git clone https://github.com/Literally-davca/devmap.git "$HOME/.devmap/src"
node "$HOME/.devmap/src/install.mjs" --repo Literally-davca/devmap
```

---

### 2. Instalace jen do konkrétního AI (`--targets`)

#### Antigravity (`~/.gemini/config/plugins/devmap` + `rules/AGENTS.md` + 8 skillů)
**Windows (PowerShell):**
```powershell
if (!(Test-Path "$env:USERPROFILE\.devmap\src")) { git clone https://github.com/Literally-davca/devmap.git "$env:USERPROFILE\.devmap\src" }
node "$env:USERPROFILE\.devmap\src\install.mjs" --repo Literally-davca/devmap --targets antigravity
```
**macOS / Linux (Bash):**
```bash
[ -d "$HOME/.devmap/src" ] || git clone https://github.com/Literally-davca/devmap.git "$HOME/.devmap/src"
node "$HOME/.devmap/src/install.mjs" --repo Literally-davca/devmap --targets antigravity
```

#### Claude Code (`~/.claude/skills/devmap*`)
**Windows (PowerShell):**
```powershell
if (!(Test-Path "$env:USERPROFILE\.devmap\src")) { git clone https://github.com/Literally-davca/devmap.git "$env:USERPROFILE\.devmap\src" }
node "$env:USERPROFILE\.devmap\src\install.mjs" --repo Literally-davca/devmap --targets claude
```
**macOS / Linux (Bash):**
```bash
[ -d "$HOME/.devmap/src" ] || git clone https://github.com/Literally-davca/devmap.git "$HOME/.devmap/src"
node "$HOME/.devmap/src/install.mjs" --repo Literally-davca/devmap --targets claude
```

#### OpenAI Codex (`~/.codex/skills/devmap*`)
**Windows (PowerShell):**
```powershell
if (!(Test-Path "$env:USERPROFILE\.devmap\src")) { git clone https://github.com/Literally-davca/devmap.git "$env:USERPROFILE\.devmap\src" }
node "$env:USERPROFILE\.devmap\src\install.mjs" --repo Literally-davca/devmap --targets codex
```
**macOS / Linux (Bash):**
```bash
[ -d "$HOME/.devmap/src" ] || git clone https://github.com/Literally-davca/devmap.git "$HOME/.devmap/src"
node "$HOME/.devmap/src/install.mjs" --repo Literally-davca/devmap --targets codex
```

#### Cursor (`~/.cursor/skills/devmap*`)
**Windows (PowerShell):**
```powershell
if (!(Test-Path "$env:USERPROFILE\.devmap\src")) { git clone https://github.com/Literally-davca/devmap.git "$env:USERPROFILE\.devmap\src" }
node "$env:USERPROFILE\.devmap\src\install.mjs" --repo Literally-davca/devmap --targets cursor
```
**macOS / Linux (Bash):**
```bash
[ -d "$HOME/.devmap/src" ] || git clone https://github.com/Literally-davca/devmap.git "$HOME/.devmap/src"
node "$HOME/.devmap/src/install.mjs" --repo Literally-davca/devmap --targets cursor
```

#### Gemini CLI / univerzální agenti (`~/.agents/skills/devmap*`)
**Windows (PowerShell):**
```powershell
if (!(Test-Path "$env:USERPROFILE\.devmap\src")) { git clone https://github.com/Literally-davca/devmap.git "$env:USERPROFILE\.devmap\src" }
node "$env:USERPROFILE\.devmap\src\install.mjs" --repo Literally-davca/devmap --targets agents
```
**macOS / Linux (Bash):**
```bash
[ -d "$HOME/.devmap/src" ] || git clone https://github.com/Literally-davca/devmap.git "$HOME/.devmap/src"
node "$HOME/.devmap/src/install.mjs" --repo Literally-davca/devmap --targets agents
```

#### Kombinace více AI najednou
Stačí oddělit čárkou (např. Antigravity + Claude Code + Cursor):
```bash
node ~/.devmap/src/install.mjs --repo Literally-davca/devmap --targets antigravity,claude,cursor
```

#### Claude Desktop / ChatGPT / ostatní MCP klienti
Přidej `--mcp` pro výpis hotové `mcpServers` JSON konfigurace:
```bash
node ~/.devmap/src/install.mjs --repo Literally-davca/devmap --mcp
```

---

### 3. Přidání `devmap` CLI do PATH (jednorázově)

**Windows (PowerShell):**
```powershell
$bin = "$env:USERPROFILE\.devmap\bin"
$cur = [Environment]::GetEnvironmentVariable("Path", "User")
if ($cur -notlike "*$bin*") { [Environment]::SetEnvironmentVariable("Path", "$cur;$bin", "User") }
```

**macOS / Linux (Bash / Zsh):**
```bash
echo 'export PATH="$HOME/.devmap/bin:$PATH"' >> ~/.bashrc
```
*(U Zsh použij `~/.zshrc` a poté spusť `source ~/.bashrc` / `source ~/.zshrc`.)*

## Aktualizace z GitHubu
```bash
devmap version
devmap update --check
devmap update
```

## Rychlý start v projektu
```bash
devmap init --name "MyProject" --exposure hybrid --source open-source --license MIT --devmap-lang en --langs en
devmap blueprint
devmap status
devmap open
```
Nebo v projektu jednoduše spusť `.devmap/open.cmd` (Windows) / `.devmap/open.command` (macOS/Linux).
