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
```bash
git clone https://github.com/Literally-davca/devmap.git ~/.devmap/src
node ~/.devmap/src/install.mjs --repo Literally-davca/devmap
```
Nebo přímo ze staženého repozitáře:
```bash
node install.mjs --repo Literally-davca/devmap
```
Pro výpis volitelné MCP konfigurace (např. pro Claude Desktop / ChatGPT MCP):
```bash
node install.mjs --mcp
```
Přidání `devmap` CLI do PATH: přidej `%USERPROFILE%\.devmap\bin` (Windows) nebo `~/.devmap/bin` (macOS/Linux).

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
