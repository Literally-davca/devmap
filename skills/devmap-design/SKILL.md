---
name: devmap-design
description: Maintain .devmap/design.md (tokens, colors, typography, light/dark, accessibility) and polish nodes marked functional_ok where logic works but UI/UX needs refinement.
---

# DevMap Design & Polish

Keep visual direction consistent and refine `functional_ok` nodes without breaking verified logic.

## 1. Design Direction (`.devmap/design.md`)
When creating or updating `design.md` (`devmap add design design --title "Design Direction" --summary "..."`):
- **Palette & Tokens:** primary, surface, text, semantic status colors (light & dark tokens).
- **Typography & Spacing:** font stack, scale, consistent spacing/radius rules.
- **Accessibility & Responsive:** keyboard focus, contrast, touch targets, mobile-first layout, reduced motion.

## 2. Polishing `functional_ok` Nodes
When `devmap status` lists a node under `FUNCTIONAL_OK`:
1. Run `devmap context <id>` and read `POLISH_NOTE` carefully.
2. Read `.devmap/design.md` (if present).
3. Read only the UI/style lines listed in `CODE_LOCATIONS`.
4. **Preserve working business logic:** adjust layout, spacing, states, hierarchy, responsiveness, or tokens without rewriting verified backend/domain logic unless `polish_note` explicitly requires it.
5. Verify visually/tests, set `devmap set-status <id> review`, and run `devmap sync && devmap check`.
