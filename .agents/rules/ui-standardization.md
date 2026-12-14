---
trigger: always_on
---
# UI Standardization Rule

For all new screens, components, and UI modifications, always use the shared design tokens instead of hardcoded pixel values.

## 1. Typography (`src/theme/typography.ts` / `platform.normalize`)
Never hardcode `fontSize` or `lineHeight` values. Always use tokens from `typography` (or `platform.normalize.fontSize` / `platform.normalize.lineHeight`):

| Token | Size / Line Height | Use For |
| :--- | :--- | :--- |
| `micro` | `11 / 14` | Badges, status pills, KPI labels |
| `small` | `12 / 16` | Hints, helper text, metadata |
| `caption` | `13 / 18` | Table and card rows, secondary text |
| `body` | `14 / 20` | Default text, form labels, buttons |
| `h3` | `16 / 22` | Section and card titles |
| `h2` | `18 / 24` | Modal and screen titles |
| `h1` | `20 / 26` | Page headings (rare) |
| `display` | `24 / 30` | Large KPI numbers |

## 2. Button Sizes (`src/theme/platform.ts` -> `BUTTON_SIZES` / `AppButton`)
Prefer `AppButton` (or `BUTTON_SIZES` / `platform.button` tokens) and avoid hardcoded button heights or `paddingVertical` overrides that alter the token height:

| Size | `minHeight` | `paddingHorizontal` | `fontSize` | `borderRadius` | `hitSlop` | Use For |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `xs` | `28` | `10` | `12` | `radius.sm` (`6`) | `top/bottom: 10, left/right: 6` | Dense row actions (`Edit`, `Retry`, `View`, `Upload`) inside rows >= 44px tall; max 1 per row or >= 16px gap; never for `Delete`/`Remove`/`Submit` |
| `sm` | `32` | `12` | `13` | `radius.md` (`8`) | `8` all around | Compact card, toolbar, header, filter, and secondary actions |
| `md` | `40` | `16` | `15` | `radius.md` (`8`) | `4` all around | Default for forms, modals, and section actions |
| `lg` | `44` | `20` | `15` | `radius.md` (`8`) | `2` all around | Primary CTA per screen (`Login`, `Assign`, `Confirm`) |

- Always use `minHeight` (not fixed `height`) on custom pressables so enlarged system fonts do not clip text.
- Preserve at least a 48px effective tap target via `hitSlop` on `Pressable` / `TouchableOpacity`.

## 3. Border Radius (`src/theme/radius.ts`)
Never hardcode `borderRadius` values. Always use `radius` tokens:

| Token | Value | Use For |
| :--- | :--- | :--- |
| `radius.xs` | `4` | Progress bars, dividers |
| `radius.sm` | `6` | Badges, chips, tags, icon wells, `xs` buttons |
| `radius.md` | `8` | Buttons (`sm`/`md`/`lg`), inputs, cards, banners |
| `radius.lg` | `10` | Bottom sheets and dialogs only |
| `radius.full` | `999` | True circles only: avatars, dots, radios, FABs |

## 4. Layout, Modals, and Headers
- **Headers**: Use the standard `AppTopBar` (blue bar with back navigation) across authenticated/admin screens.
- **Modals & Bottom Sheets**: Use `AppModal` (or apply `useSafeAreaInsets()` with `statusBarTranslucent` and `navigationBarTranslucent`) so action buttons are never covered by Android system navigation bars.
- **Safe Areas**: Account for `useSafeAreaInsets()` in drawers, sticky footers, and full-screen layouts instead of hardcoded top/bottom padding.
