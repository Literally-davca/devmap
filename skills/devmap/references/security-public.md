# Public & Hybrid Security Checklist

Load this checklist only when a node has `zone: public` or crosses `public <-> internal` in a `public` or `hybrid` project.

- **Auth & Authorization:** Every protected route or mutation checks session/token and object-level ownership (no trust of client-supplied user IDs).
- **Boundary Guard:** Any `public` node calling `internal` logic must go through an explicit validation/auth layer (`guard: true` on the boundary node or a resolved `security` collision).
- **Input Validation:** Strict schema/type validation at every public entry point; reject unexpected fields and oversized payloads.
- **Rate Limiting & Abuse:** Public endpoints (login, search, webhooks, uploads, AI calls) define rate limits and abuse controls.
- **No Secret / PII Leak:** Never return internal stack traces, tokens, internal IDs, or unfiltered DB rows to public callers.
- **Open-Source / Source-Available Hardening:** Assume every line of code, comment, client route, and schema is public to attackers — zero security-by-obscurity, no hardcoded non-public URLs/keys/internal comments, and keep `.devmap/` in `.gitignore`.
