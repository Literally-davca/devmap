# DevMap Node YAML Schemas

All `.md` files in `.devmap/` use YAML frontmatter as the source of truth.

## Feature / Fix (`features/<id>.md`, `fixes/<id>.md`)
```yaml
---
id: feat-example
type: feature # feature | fix | module | concept | design
title: Short human title
summary: Mandatory 1-line summary for low-token status output
status: idea # idea | planned | blocked | approved | in_progress | review | functional_ok | done | rejected
zone: auth # public | auth | internal
guard: false # optional: true marks an intentional validated boundary
i18n_checked: false # optional: true when multi-language strings verified
links: [mod-core]
code_refs: [src/file.ts#fnName]
implemented_in: []
verify_at: [] # optional: list of places/URLs/commands where user can verify changes in review
done_note: "" # optional user note on done
polish_note: "" # user design feedback when status=functional_ok
rejected_reason: "" # reason when status=rejected
---
```

## Collision (`collisions/<id>.md`)
```yaml
---
id: col-example
type: collision
title: Conflict between A and B
summary: 1-line summary of the conflict
status: open # open | custom_proposal | resolved | dismissed
zone: public
severity: blocker # blocker | warning
collision_type: security # technical | security | architecture | product
affects: [feat-example, mod-db]
links: []
code_refs: [src/file.ts#fnName]
options:
  - id: A
    label: Recommended fix
    summary: Short explanation
    pros: [Safe, Low diff]
    cons: [Extra check]
    recommended: true
  - id: B
    label: Alternative
    summary: Short explanation
    pros: [Faster]
    cons: [Higher coupling]
    recommended: false
chosen_option: null
custom_solution: null
---
```
