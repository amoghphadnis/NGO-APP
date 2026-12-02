---
trigger: always_on
---
# App Version Bump Rule

For every commit that includes app code, configuration, or UI changes:

1. **Always bump the semantic version** (`expo.version` in `app.json` and `version` in `package.json` — e.g., `1.1.2` → `1.1.3`) before committing (unless the version was already bumped for the current uncommitted change set).
2. **Always increment `expo.android.versionCode` in `app.json`** (e.g., `6` → `7`).

## Why
- EAS `autoIncrement` only increments the remote Android `versionCode` and does **not** change `expo.version`.
- The in-app update detector (`src/services/appUpdate.ts`) compares `expo.version` against the Play Store listing version — without bumping `expo.version`, Play Store releases will not trigger the in-app update dialog.
