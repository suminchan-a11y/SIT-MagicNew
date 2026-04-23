# Design System

> SIT's design system — the complete specification for building interfaces that feel coherently SIT. Covers breakpoints, colour tokens, typography, spacing, radius, icons, images, shadows, and motion. Source of truth: [Figma Design System](https://www.figma.com/design/Ads2TI5rEfXnMoSphaebyZ/-EXTERNAL--SIT_DESIGN-SYSTEM).

---

## Logo

The official SIT logo is available via the MCP server. Call `get_asset('sit-logo')` to receive a base64 data URL you can use directly in `<img src="...">` or CSS. Do not draw or approximate the logo — always fetch the real asset.

---

## Focus Mark

The Focus Mark is SIT's red highlight band used to emphasise 1–4 words in a heading.

**Implementation rules (non-negotiable):**
- **Angle:** Always `rotate(-1deg)` — this exact tilt is mandatory. A flat (0°) rectangle is incorrect.
- **Colour:** Background `#DA291C` (SIT Red), text `#FFFFFF`
- **Scope:** Headings and subheadings only — never body copy, never the tagline
- **Word count:** Maximum 4 words per mark

**HTML/CSS pattern:**
```html
<h1>Numbers that <span class="focus-mark">mean business.</span></h1>
```
```css
.focus-mark {
  display: inline;
  background: #DA291C;
  color: #FFFFFF;
  transform: rotate(-1deg);
  display: inline-block;
  padding: 0.1em 0.3em;
}
```

> The 1° tilt is a signature detail — always apply it. Without it the mark looks generic and violates the brand spec.

---

## Breakpoints

Device tokens for responsive layouts. Use default values to adapt components across screen sizes.

| Token | Range | Context |
|---|---|---|
| `xs` | < 480px | Portrait — small to large mobile |
| `sm` | 480–767px | Portrait — small tablet / Landscape — small mobile |
| `md` | 768–1023px | Portrait — large tablet / Landscape — large mobile to small tablet |
| `lg` | 1024–1439px | Landscape — large tablet to desktop |
| `xl` | ≥ 1440px | Wide desktop |

### Column Grid

Progressive column system — scales proportionally across breakpoints.

| Breakpoint | Columns |
|---|---|
| Mobile (xs, s) | 4 |
| Tablet (m, l) | 8 |
| Desktop (l, xl) | 12 |

---

## Colours

### Brand Palette

| Name | Token | HEX | RGB | Usage |
|---|---|---|---|---|
| SIT Red | `red-500` | `#DA291C` | 218 / 41 / 28 | Primary brand color. Used sparingly for expressive moments, highlights, and primary CTAs |
| SIT Red Dark | `red-600` | `#A8071A` | 168 / 7 / 26 | Hover state for brand red |
| SIT Red Light | `red-100` | `#EF4343` | — | Lighter red accent |
| SIT Black | — | `#000000` | 0 / 0 / 0 | Primary black |
| SIT White | — | `#FFFFFF` | 255 / 255 / 255 | Primary white |

### Neutral Palette

| Name | HEX | RGB |
|---|---|---|
| Grey-50 | `#F5F5F5` | 245 / 245 / 245 |
| Grey-100 | `#E8E8E8` | 232 / 232 / 232 |
| Grey-300 | `#C5C5C5` | 197 / 197 / 197 |
| Grey-600 | `#8C8C8C` | 140 / 140 / 140 |
| Grey-700 | `#595959` | 89 / 89 / 89 |
| Grey-800 | `#242424` | 36 / 36 / 36 |

### Extended Palette

| Name | HEX | Usage |
|---|---|---|
| Gold-100 | `#BEB9B0` | Profile icon backgrounds |
| Warm Grey-500 | `#F4F3EF` | Programme info highlights |
| Green | `#00A55F` | Success states |
| Orange | `#EF7000` | Warning states |
| Bright Red | `#FF393C` | Error states |

### Semantic Tokens — Background

| Token | Source | Usage |
|---|---|---|
| `bg-default` | White `#FFFFFF` | Main canvas background. Page backgrounds and large content surfaces |
| `bg-subtle` | Grey-100 `#E8E8E8` | Secondary canvas. Form sections, region separators |
| `bg-neutral` | Grey-600 `#8C8C8C` | Use minimally only |
| `bg-brand` | Red-500 `#DA291C` | Critical content emphasis and highlights |
| `bg-brand-hovered` | Red-600 `#A8071A` | Hover state for `bg-brand` |
| `bg-programme-info` | Warm Grey-500 `#F4F3EF` | Highlighting crucial content |
| `bg-gold` | Gold-100 `#BEB9B0` | Profile icon backgrounds |
| `bg-dark-grey` | Grey-800 `#242424` | Dark surface |
| `bg-inverse` | Black `#000000` | Highlighting brand essence |

### Semantic Tokens — Borders & Dividers

| Token | Source | Usage |
|---|---|---|
| `border-default` | Grey-600 `#8C8C8C` | Primary border |
| `border-light` | Grey-100 `#E8E8E8` | Subtle dividers, lightly structured UI |
| `border-inverse` | White `#FFFFFF` | Use on `bg-dark-grey`, `bg-inverse`, or `bg-brand` |
| `border-dark` | Black `#000000` | Strong border |
| `border-emphasis` | Red-500 `#DA291C` | Brand highlight for important elements |

### Semantic Tokens — Text

| Token | Source | Usage |
|---|---|---|
| `text-default` | Grey-800 `#242424` | Headlines, body copy, captions |
| `text-inverse` | White `#FFFFFF` | Text on dark backgrounds |
| `text-light-grey` | Grey-300 `#C5C5C5` | Subtle UI text |
| `text-subtle` | Grey-600 `#8C8C8C` | Labels, secondary info, tertiary CTA |
| `text-brand` | Red-500 `#DA291C` | Emphasis highlights |
| `text-brand-hovered` | Red-600 `#A8071A` | Hover state for `text-brand` |
| `text-positive` | Green `#00A55F` | Success messages |
| `text-warning` | Orange `#EF7000` | Warning messages |
| `text-negative` | Bright Red `#FF393C` | Error messages |

### Semantic Tokens — Icons

| Token | Source | Usage |
|---|---|---|
| `icon-brand` | Red-500 `#DA291C` | Brand icon |
| `icon-brand-hovered` | Red-600 `#A8071A` | Hover state |
| `icon-default` | Black `#000000` | Default icon |
| `icon-neutral` | Grey-600 `#8C8C8C` | Secondary icon |
| `icon-subtle` | Grey-100 `#E8E8E8` | Subtle icon |
| `icon-reverse` | White `#FFFFFF` | Icon on dark bg |
| `icon-disabled` | Grey-50 `#F5F5F5` | Disabled state |
| `icon-positive` | Green `#00A55F` | Success |
| `icon-warning` | Orange `#EF7000` | Warning |
| `icon-negative` | Bright Red `#FF393C` | Error |

---

## Typography

### Typefaces

**IBM Plex Sans** — Primary font for all UI. Use in most cases.
- Text color on dark/image backgrounds: `text-inverse`
- Text color on light backgrounds: `text-default`

**IBM Plex Mono** — Use sparingly. Labels and numerical icons only.
- Text color: `text-subtle` only

### Rules
- Do not use any fonts outside these two typefaces
- IBM Plex Mono is never used for body copy or headings

---

## Padding

Internal spacing within components. Creates separation between content and component boundaries.

| Token | Use case |
|---|---|
| `padding-xsmall` | Tiny components: chips, tags |
| `padding-small` | Buttons, input fields, small cards |
| `padding-medium` | Standard card padding |
| `padding-large` | Modals, sidebars, large feature cards |
| `padding-xlarge` | Hero sections, section containers |

---

## Radius

Rounded corners for components and content surfaces.

| Token | Use case |
|---|---|
| `radius-small` | Input fields, small cards — maintains consistency with buttons |
| `radius-medium` | Modals, panels — softer, more spacious feel |
| `radius-large` | Large surfaces requiring a pronounced rounded feel |
| `radius-full` | Search bars only |

---

## Spacing (Between Sections)

- Core tokens (`XS` → `XL`) are **fixed across all devices** — predictable component spacing
- Screen margin **adapts by breakpoint** — keeps layouts comfortable at each viewport

---

## Icons

Icon library: **Lucide Icons** — https://lucide.dev/icons/

### Sizes

| Name | Size | Usage |
|---|---|---|
| Compact | 16px | Minimum size — below this, line icons lose legibility |
| Medium | 24px | Standard UI usage |
| Large | 32px | Maximum size — if larger needed, use illustrative icon style |

### Rules
- Use center-aligned strokes (avoid mixing inside/outside alignment)
- Align icons vertically or horizontally with adjacent text
- **Cards:** 24px icon stacked above content, or side-by-side at 24px
- **Desktop listing:** 24px (Medium)
- **Mobile listing:** 16px (Compact)

---

## Images

### Aspect Ratios

Fixed-ratio approach for consistent media proportions across screen sizes.

| Ratio | Use case |
|---|---|
| 1:1 (square) | Subject centered, equal visual weight on all sides. Avoid for wide landscapes |
| Portrait | Gallery views requiring more vertical context than widescreen |
| Mobile portrait | Mobile viewports only |

---

## Shadow & Blur

- **Shadow effect styles** — apply via `Effect Style` token
- **Background Blur** — apply on images with text overlay for legibility

---

## Motion

Easing curves adapted from Material UI for SIT's design language.

### Easing Curves

| Name | Curve | Behaviour | Example use |
|---|---|---|---|
| `standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | Smooth start and end, moves quickly in the middle. Neutral and consistent. | Accordion expand/collapse |
| `enter` | `cubic-bezier(0.0, 0, 0.2, 1)` | Starts quickly, settles softly. Draws attention without being showy. | Modal/bottom sheet entering |
| `exit` | `cubic-bezier(0.4, 0, 1, 1)` | Starts slowly, finishes quickly. Minimises linger. | Toast/snackbar dismissal |
| `emphasis` (sharp) | `cubic-bezier(0.4, 0, 0.6, 1)` | Crisp, decisive. Communicates precision and control. Use in short durations. | Tab indicator slide |

### Duration Tokens

| Token | Value | Usage |
|---|---|---|
| `shortest` | 150ms | Tap/press feedback, quick highlights |
| `shorter` | 200ms | Toggle, checkbox, inline validation |
| `short` | 250ms | Simple transitions |
| `standard` | 300ms | Collapse/expand, tooltips, snackbars |
| `complex` | 375ms | Complex multi-property animations |
| `enteringScreen` | 225ms | Elements entering the viewport |
| `leavingScreen` | 195ms | Elements leaving the viewport |

### Distance Tokens (MUI 8dp grid)

| Token | Value | Usage |
|---|---|---|
| Micro | 8px | Helper text, subtle nudges |
| Small | 16px | Toasts, small panels |
| Medium | 24px | Drawers/sheets, section reveals |

### Stagger & Delay

- Stagger lists: 20–40ms between items (cap at ~8–10 items)
- Avoid intentional delays on primary actions — use duration, not delay
- Use stagger to communicate list relationships, not just decoration
