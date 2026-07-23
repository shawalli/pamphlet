---
version: alpha
name: Pamphlet
description: A calm, private workspace for turning chosen email signals into focused applications.
colors:
  primary: "#286749"
  primary-strong: "#174831"
  on-primary: "#F8FFF7"
  background: "#F8F7F2"
  surface: "#FFFEFA"
  surface-muted: "#F0EEE6"
  on-surface: "#19221C"
  on-surface-muted: "#657068"
  outline: "#DEDDD5"
  error: "#A63737"
  dark-background: "#111612"
  dark-surface: "#182019"
  dark-surface-muted: "#202A21"
  dark-on-surface: "#F2F3EC"
  dark-on-surface-muted: "#ACB7AD"
  dark-outline: "#354037"
  dark-primary: "#9AD685"
  dark-primary-strong: "#B8E7A8"
  dark-on-primary: "#10200F"
  dark-error: "#FFAAA4"
typography:
  display-hero:
    fontFamily: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 6.6rem
    fontWeight: 700
    lineHeight: 0.96
    letterSpacing: -0.075em
  headline-page:
    fontFamily: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 4.4rem
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.075em
  headline-section:
    fontFamily: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 1.65rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.035em
  body-lg:
    fontFamily: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 1.35rem
    fontWeight: 400
    lineHeight: 1.55
  body-md:
    fontFamily: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  navigation:
    fontFamily: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 0.94rem
    fontWeight: 650
    lineHeight: 1.2
  label-caps:
    fontFamily: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 0.75rem
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: 0.12em
  label-sm:
    fontFamily: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    fontSize: 0.78rem
    fontWeight: 700
    lineHeight: 1.2
spacing:
  xs: 0.25rem
  sm: 0.5rem
  md: 0.65rem
  lg: 1rem
  xl: 1.6rem
  section: 2rem
  page: 4rem
  shell-gutter: 1rem
  shell-max-width: 1120px
rounded:
  sm: 0.5rem
  md: 0.65rem
  lg: 0.8rem
  xl: 1rem
  full: 9999px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.navigation}"
    rounded: "{rounded.md}"
    padding: "0.65rem 0.95rem"
  button-primary-hover:
    backgroundColor: "{colors.primary-strong}"
  button-secondary:
    backgroundColor: transparent
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "0.65rem 0.95rem"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xl}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
    height: 2.45rem
    padding: "0.4rem 0.55rem"
  icon-button:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
    size: 2.45rem
  status-pill:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.primary-strong}"
    rounded: "{rounded.full}"
    padding: "0.35rem 0.55rem"
---

# Pamphlet Design System

## Overview

Pamphlet is a private, personal email workspace. Its design should feel quiet,
capable, and considered: closer to a well-kept paper desk than an inbox or a
high-volume dashboard. It turns selected email signals into small, focused
applications, so the platform must create confidence without visual noise.

The visual character is warm editorial minimalism. Use a soft parchment canvas,
near-black forest text, restrained evergreen actions, generous whitespace, and
simple outlined surfaces. The product is personal but not cute; useful but not
utilitarian. Let content and decisions have room to breathe.

Pamphlet is the umbrella platform. Each application, such as Deal Me In, lives
inside that consistent platform shell. An app may bring a narrowly scoped
domain accent or illustration when it improves recognition, but it must not
replace the navigation, theme system, type scale, interaction language, or
privacy-first tone of Pamphlet.

## Colors

The default light theme is warm and low-glare. `background` is parchment rather
than pure white; `surface` is a gently brighter paper layer; and `surface-muted`
is the quiet tonal layer for controls and secondary grouping. Text is a deep,
slightly green charcoal. Evergreen is the single action color and should make
important choices clear without turning the screen into a field of green.

- **Primary:** Evergreen (`#286749`) for the primary action, focused control,
  active tab underline, and key links. Its stronger variant is hover-only.
- **Surface and outline:** Use the warm neutrals for hierarchy. Borders are
  subtle 1px outlines, not heavy separators.
- **Text:** Use `on-surface` for primary content and `on-surface-muted` for
  explanatory copy, metadata, and inactive navigation.
- **Error:** Reserve red for destructive actions and actionable error states.
  It is never a decorative accent.

Dark mode is a true dark-forest interpretation, not an inverted light theme.
Use its dedicated background, surfaces, outline, text, and brighter green
action tokens. Theme selection supports Light, Dark, and Auto; Auto follows the
system preference. Never hard-code a light-mode color in an app surface.

Application accents, if needed, are secondary and local: use them for an app's
illustration, empty-state mark, or a compact category cue. They must preserve
the semantic roles above and must not change global error, warning, text,
surface, or primary-action behavior.

## Typography

Use the Inter system stack throughout. Typography is direct and editorial:
large, tight display headlines create a calm focal point; readable body text
explains the workspace; compact, strongly weighted labels organize metadata.

- **Hero:** Use `display-hero` only for the platform splash and similarly rare
  top-level moments. Keep it short (roughly 12 characters wide) and avoid a
  second competing display element.
- **Pages:** Use `headline-page` for a page title and `headline-section` for
  card and section titles. Do not make routine settings labels into headlines.
- **Body:** Use `body-lg` for splash introduction and `body-md` for application,
  settings, alert, and helper copy. Muted body copy remains comfortably spaced.
- **Labels:** `label-caps` is reserved for the small uppercase eyebrow that
  provides page or app context. `label-sm` is for form and filter labels.
- **Navigation and actions:** Use `navigation` with a confident medium-heavy
  weight. Avoid all-caps button text.

## Layout

The platform uses a centered shell with a maximum content width of 1120px and a
minimum 1rem viewport gutter. A persistent header anchors the workspace; its
bottom border is the only divider needed at the top level. On narrow screens,
hide secondary navigation before compressing the account and alert controls.

Use a relaxed, mostly 8px-derived rhythm. `md` is the control gap, `lg` is the
standard grouping gap, `xl` is card padding, and `section` separates meaningful
blocks. Page padding is intentionally generous and may scale with viewport
width. Prefer a small number of clearly bounded sections over dense nested
panels.

Platform pages follow these patterns:

- **Home:** A splash first, then a small grid of available applications and
  platform entry points. It introduces Pamphlet before asking the user to do
  anything.
- **Application page:** A compact application eyebrow, page heading, concise
  purpose statement, optional status, then the app's focused workspace. An app
  should not reproduce the platform header or account controls.
- **Alerts:** A page heading, filters/sorting controls, then a chronological
  list. Bulk actions belong beside the heading and individual actions stay with
  the relevant alert row.
- **Settings:** A stable tab bar separates Site settings from each application's
  configuration. Site settings come first and general controls precede advanced
  routing or connection details.

## Elevation & Depth

Pamphlet is primarily flat. Create hierarchy with warm tonal layering, a 1px
outline, grouping, and whitespace—not persistent shadows. Standard cards,
empty states, settings sections, and filters sit on `surface` against the page
canvas.

Only transient overlays may cast a shadow. The account dropdown uses a soft,
wide shadow to establish it above the header; menus, dialogs, and popovers may
use the same restrained treatment. Do not add shadows to ordinary cards,
buttons, or inputs.

## Shapes

Rectangular components are gently rounded, not pill-shaped by default.

- Inputs and secondary controls use `sm`.
- Primary buttons use `md`.
- Menus and grouped filter bars use `lg`.
- Cards, empty states, and major settings sections use `xl`.
- Avatars, alert badges, status pills, and the theme-cycle control use `full`.

Use circular icon buttons for compact header actions only. Icons are simple
solid silhouettes or clean strokes with an unmistakable shape at small sizes.
The alert icon is a traditional bell silhouette, never a generic diamond or
abstract notification mark.

## Components

### Platform header and account menu

The header contains the wordmark, platform navigation, alert bell, and avatar
in that order. The alert badge is red, compact, and appears only when there are
unread alerts. The avatar opens a content-sized menu with equal internal
padding: the user's name; a centered three-state theme-cycle toggle; Settings;
then Log out. Do not show the email address in this menu.

The theme control is one compact slider with three visible icons. Each click
cycles Light → Dark → Auto → Light, moves the thumb to the active icon, and
persists the selection. Use the established sun, crescent-with-stars, and
sun/moon icon artwork exactly; do not substitute an emoji or a generic icon.

### Navigation, tabs, and links

Navigation is quiet by default, using muted text that becomes primary text on
hover. Use the evergreen underline—not a filled tab—to denote the active
settings section. The primary call to action may be filled evergreen; ordinary
in-context destinations are text links.

### Buttons and destructive actions

There is one primary filled action per decision area. Secondary actions use a
transparent background and outline. Destructive actions use the error color
and must name the outcome plainly (for example, “Delete selected”). Disable
unavailable controls rather than implying they work. Disabled controls retain
their layout but use lower opacity and a not-allowed cursor.

### Forms, filters, and settings

Form fields use the page canvas as their fill, a 1px outline, and readable
foreground text. Place a concise label above each field. Filter bars group
compact labelled controls inside one outlined surface; on mobile they wrap
naturally rather than becoming horizontally scrollable.

Settings are organized by ownership and scope:

1. **Site settings** cover the account-wide platform: mailbox connections,
   forwarding identities, routes, privacy, and other general controls.
2. **Application settings** cover only the selected application's rules,
   matching, delivery preferences, and similar domain choices.

Within either scope, put the common, low-risk control first and nuanced,
advanced configuration later. An app must link to its settings rather than
embedding account-wide configuration in its workspace.

### Cards, lists, empty states, and alerts

Cards summarize a single application or a coherent settings group. They have a
surface fill, outline, `xl` corners, and generous padding. They are not a
default layout primitive; a simple page should remain open.

Lists are content-led: use separators or grouped rows rather than a card for
every item. An alert row should show its application, meaningful message,
time/status metadata, and its individual action without hiding essential
information behind hover-only controls. Use an empty state when there is
nothing to manage: a small muted icon, clear title, a short explanation, and at
most one relevant next action.

### Application skinning and organization

An application is a Pamphlet module, not a standalone microsite. It inherits
the platform shell, theme behavior, type tokens, spacing, controls, and
semantic colors. A new app may define an app-local accent and a small icon or
illustrative motif, but the accent is subordinate to evergreen primary actions
and must have a dark-mode counterpart with accessible contrast.

Every app should have:

- a direct URL at `/app/<app-slug>`;
- a discoverable entry on the Pamphlet splash;
- an application page that explains its focused job in one short sentence;
- an application settings tab at `/settings?tab=<app-slug>`;
- alerts that appear in the shared Alerts page, labelled with the app name.

Deal Me In is the reference implementation: its visual personality should feel
like an uncluttered personal offer catalog—useful and selective, not a loud
retail feed. Product images or merchant accents, if later introduced, must sit
inside the neutral Pamphlet system rather than dictate the whole screen.

## Do's and Don'ts

- Do preserve quiet surfaces and generous whitespace as the default state.
- Do use evergreen for the key action or active state, not for every link or
  decoration.
- Do support Light, Dark, and Auto everywhere a surface or icon is rendered.
- Do maintain WCAG AA contrast for text, controls, and app-local accents in
  both themes.
- Do make empty, pending, and disabled states explicit and useful.
- Don't turn each app into a separate brand, navigation system, or dashboard.
- Don't use heavy shadows, gradients, glass effects, or decorative color fields
  in the platform shell.
- Don't use pure white as the default light background or pure black as the
  dark background.
- Don't add account-wide settings to an app page or app-only settings to Site
  settings.
- Don't rely on color alone for alert status, destructive actions, or active
  selection.
