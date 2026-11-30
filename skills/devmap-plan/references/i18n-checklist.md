# Multi-Language (i18n) Checklist

Load only when `.devmap/project.yaml` defines more than one language in `languages`.

1. No hardcoded user-facing strings in UI components, emails, or notifications.
2. Add keys for every language listed in `.devmap/project.yaml`.
3. Check long translations (e.g., Czech / German) for mobile layout overflow.
4. Once verified, mark the feature with `devmap set-status <id> review --i18n true`.
