---
version: alpha
name: Stockflow
description: A blue parcel line for a stock and service management workspace.
colors:
  primary: "#2157eb"
  ink: "#0d1933"
  muted: "#53637d"
  line: "#dfe6f1"
  canvas: "#f5f8fd"
  surface: "#ffffff"
  danger: "#bb3048"
  success: "#087552"
  warning: "#985010"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
  body:
    fontFamily: "DM Sans, sans-serif"
rounded:
  control: "10px"
  panel: "18px"
spacing:
  gutter: "24px"
  page-max: "1224px"
components:
  button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
  workspace:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.muted}"
  divider:
    backgroundColor: "{colors.line}"
  error:
    textColor: "{colors.danger}"
  completed:
    textColor: "{colors.success}"
  pending:
    textColor: "{colors.warning}"
---

# Stockflow design system

## Overview

The blue tape on a parcel ties the public illustration to the workspace. The public page demonstrates inventory, orders and service work. The app is for staff reading records at a desktop or updating them on a phone. It uses the English vocabulary and dollar amounts of the frontend guide. No geographic market is specified.

## Colors

Use a light canvas, ink headings, white surfaces and blue for movement, focus and selection. Red denotes errors and final deletion, green confirms completed work and amber marks work in progress. Always pair status with text. Allow system colors in forced colors mode.

## Typography

Manrope gives headlines and the wordmark their tight spacing. Use DM Sans for controls and prose, tabular numerals for comparable values and the system sans fallback for other scripts. Prefer sentence case and short action verbs.

## Layout

Center public content at page-max with fluid gutters. The hero stacks on small screens. In the workspace a fixed navigation rail becomes a dismissible drawer. Rows turn into labeled records on phones. Keep forms in the document or a scrollable dialog body with visible actions.

## Elevation & Depth

Use soft blue contact shadows for the illustration and raised dialog surfaces. Tables and chart panels use fine borders with minimal shadow so rows remain easy to follow.

## Shapes

Use control corners for fields and buttons and panel corners for cards. Reserve round silhouettes for status, avatars and the illustration controls.

## Components

The runtime source is the custom properties in src/main.css. The colors above map to --color-*, typography to --font-*, rounded to --radius-* and spacing to --space-*. Button, Input, Modal, Table and the shared panel styles consume them directly. Check changes against this file in the same review.

Use outline Heroicons with text or accessible names. Buttons deepen on hover, press inward and keep their geometry while busy. Disabled controls fade. Focus uses a visible outline. Error copy belongs near the invalid field. Reserve space for loading status. Chart color comes from the same palette with numeric alternatives.

Animate the public conveyor, sequence the headline and reveal sections on entry. Use quick easing for actions, dialogs, navigation and data changes. Offer a pause control on the illustration and respect reduced motion throughout.

## Do's and Don'ts

- Keep sample data confined to the labeled product demo.
- Keep product actions reachable on touch screens.
- Avoid ornamental motion over working records and forms.
- Avoid hiding scrollbars or truncating important values.
