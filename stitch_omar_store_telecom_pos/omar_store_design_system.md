---
name: "Omar Store POS Design System"
description: "RTL Arabic Point of Sale & Telecom Central Management System for Omar Store, featuring a Deep Navy sidebar, Royal Blue accents, crisp bordered cards, and isolated department financial controls."
---

## Overview

**Omar Store** is a modern, high-precision Arabic RTL Point of Sale (POS) and Telecom Central management system. It is designed for daily retail counter operations, mobile phone inventory tracking, accessory sales, and 18 independent Vodafone Cash lines.

The visual language pairs a high-authority **Deep Navy** navigation shell (`#0F172A` / `#1E293B`) with a clean, glare-free **Light Slate** workspace (`#F8FAFC`) and crisp white cards (`#FFFFFF`). **Vibrant Royal Blue** (`#2563EB` / `#3B82F6`) guides the operator's eye to primary actions, active departments, barcode scanning, and key financial totals. Every interface starts in a **strict empty state (`0.00`)** ready for live manual entry and barcode scanning.

## Colors

Brand and status colors stay consistent across the system, while light-mode surface and text roles ensure WCAG AA contrast for long counter shifts.

- **Deep Navy (`navy-deep`, `navy-surface`):** Anchors the right-aligned RTL sidebar and main header bars.
- **Royal Blue (`royal-blue`, `royal-blue-bright`):** Powers primary CTAs, active navigation states, badges, and barcode focus rings.
- **Light Slate (`surface` / `surface-container-lowest`):** Keeps tables, financial strips, and forms crisp and scannable.
- **Semantic Status:** `success` for cash inflows and positive net profit, `warning` for low stock or drawer alerts, and `error` for withdrawals, expenses, and destructive confirmations.

```yaml
colors:
  navy-deep: "#0F172A"
  navy-surface: "#1E293B"
  navy-border: "#334155"
  royal-blue: "#2563EB"
  royal-blue-bright: "#3B82F6"
  royal-blue-tint: "#EFF6FF"
  slate-canvas: "#F8FAFC"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#004AC6"
    on-primary: "#FFFFFF"
    primary-container: "#2563EB"
    on-primary-container: "#FFFFFF"
    secondary: "#495C95"
    on-secondary: "#FFFFFF"
    secondary-container: "#DBEAFE"
    on-secondary-container: "#1E3A8A"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FEE2E2"
    on-error-container: "#7F1D1D"
    background: "#F8FAFC"
    on-background: "#0F172A"
    surface: "#F8FAFC"
    surface-dim: "#E2E8F0"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F5F9"
    surface-container: "#E2E8F0"
    surface-container-high: "#CBD5E1"
    surface-container-highest: "#94A3B8"
    on-surface: "#0F172A"
    surface-variant: "#E2E8F0"
    on-surface-variant: "#475569"
    outline: "#64748B"
    outline-variant: "#E2E8F0"
    inverse-surface: "#0F172A"
    inverse-on-surface: "#F8FAFC"
    inverse-primary: "#93C5FD"
```

## Typography

**Cairo** handles all Arabic UI headlines, navigation items, table headers, and body text, delivering crisp geometric legibility in RTL layouts. **IBM Plex Mono** is reserved for barcodes, IMEI numbers, and technical identifiers, while all currency figures, capital balances, and drawer totals use `tabular-nums` for vertical column alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Cairo"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: 0px
  display-lg-mobile:
    fontFamily: "Cairo"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Cairo"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Cairo"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Cairo"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Cairo"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Cairo"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Cairo"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Cairo"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Cairo"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Cairo"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  mono-md:
    fontFamily: "IBM Plex Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a strict **Right-to-Left (`dir="rtl"`)** desktop POS layout: a persistent `280px` Deep Navy sidebar anchored on the right edge, paired with a fluid main workspace (`#F8FAFC`) featuring a sticky top barcode scanner & status header. Spacing follows a `4px` / `8px` grid so financial metric cards, tables, and action bars align cleanly.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Omar Store uses **crisp 1px borders (`#E2E8F0`) on pure white (`#FFFFFF`) cards** over the `#F8FAFC` workspace to separate financial metrics, tables, and forms without heavy shadows. Modals, confirmation dialogs, and dropdowns use a clean `shadow-lg` scrim layer over `rgba(15, 23, 42, 0.55)` so destructive actions and data entry forms command immediate focus.

## Shapes

Corners are structured and modern—soft enough to feel approachable at the counter, sharp enough for dense financial tables.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are immediate and mechanical so barcode scans, tab switches, and modal confirmations feel instantaneous at the register.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, operational Arabic tailored to Egyptian/Arab telecom & mobile retail (`رأس المال`, `درج النقدية`, `مسح الباركود`, `تحويل / إرسال`, `استلام / سحب`).
- **Action Labels:** Clear verb-first labels (`+ إضافة جديد`, `تعديل رأس المال`, `حركة الدرج - سحب/إيداع`, `بيع بالباركود`, `تأكيد الحذف`).
- **Empty States:** Every table, counter, capital figure, and cash drawer initializes at `0.00` with a helpful empty-state prompt inviting the user to add their first item or scan a barcode—never pre-populated with dummy data.
- **Numbers:** Western/Arabic numerals (`0.00 ج.م`) with `tabular-nums` for instant scanning across columns.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
