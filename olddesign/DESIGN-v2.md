# DESIGN.md — The Cardiac Journal

> Design reference for AI coding agents and developers building The Cardiac Journal from scratch. It keeps every value detected from the original site (Firecrawl branding extraction of `https://sites.google.com/view/thecardiacjournal/home`, fetched 2026-12-18) and extends it with the missing pieces a full build needs: a complete type scale, spacing scale, components, page templates, accessibility rules, and content guidelines. Nothing here is a Figma conversion or a pixel-perfect clone.

---

## How To Read This Document

Every rule carries an evidence tag so you know how firm it is.

| Tag | Meaning |
|---|---|
| `[detected]` | Taken directly from the original site extraction. Treat as the brand baseline. |
| `[inferred]` | Reasoned from detected values (for example, 0px radius implies no pill buttons). |
| `[proposed]` | New recommendation added for this rebuild. Safe to follow; change deliberately if you disagree. |
| `[needs review]` | Uncertain or unmeasured. Confirm before treating as final. |

When a `[proposed]` value conflicts with a `[detected]` value, the detected value wins.

## Contents

1. [Overview](#1-overview)
2. [Brand Personality And Voice](#2-brand-personality-and-voice)
3. [Site Map And Information Architecture](#3-site-map-and-information-architecture)
4. [Colors](#4-colors)
5. [Typography](#5-typography)
6. [Layout And Grid](#6-layout-and-grid)
7. [Spacing, Shape, And Depth](#7-spacing-shape-and-depth)
8. [Components](#8-components)
9. [Page Templates](#9-page-templates)
10. [Imagery, Media, And Iconography](#10-imagery-media-and-iconography)
11. [Motion](#11-motion)
12. [Accessibility](#12-accessibility)
13. [Responsive Behavior](#13-responsive-behavior)
14. [Content And Medical Guidelines](#14-content-and-medical-guidelines)
15. [SEO And Performance](#15-seo-and-performance)
16. [Suggested Project Structure](#16-suggested-project-structure)
17. [Do's And Don'ts](#17-dos-and-donts)
18. [Evidence Review And Open Questions](#18-evidence-review-and-open-questions)

---

## 1. Overview

The Cardiac Journal is an educational hub for cardiology learning, described as "Welcome to The Cardiac Journal" with a secondary heading "Your Learning Hub For Cardiology" `[detected]`. It is organized as a content library: cardiology notes split by study year, exam preparation pages, an ECG library, an echo library, AI mock tests, an animation lab, and an about page `[detected]`.

The visual identity is a restrained, editorial-academic system `[detected]`:

- One deep crimson brand color used for primary, accent, and link roles
- A light neutral page background and near-black body text
- A serif heading face (Libre Baskerville) paired with a sans-serif body face (Inter)
- Square-cornered geometry (0px radius)

The original was a Google Sites property, so its chrome (heading copy-link anchors, embedded SVG logo, favicon, Open Graph image) was platform-generated rather than authored brand design `[detected]`. The rebuild replaces that chrome with its own authored header, footer, and assets.

**Design goals for the rebuild** `[proposed]`

1. Make study material fast to find: students arrive with a specific year, subject, or exam in mind.
2. Make long reading comfortable: notes are read for extended periods, often on phones.
3. Keep the calm, authoritative academic tone of the original while adding the hierarchy and components a real site needs.

---

## 2. Brand Personality And Voice

| Trait | Expression in design | Evidence |
|---|---|---|
| Authoritative | Serif headings, restrained palette, generous whitespace | `[detected]` / `[inferred]` |
| Calm | No shadows, no bright accents, minimal motion | `[inferred]` |
| Clear | Plain labels, predictable layouts, strong hierarchy | `[proposed]` |
| Academic | Structured by study year, citation-friendly content blocks | `[detected]` / `[proposed]` |

**Voice** `[proposed]`

- Address the student directly and plainly ("Choose your year", not "Embark on your learning journey").
- Use sentence case for headings and buttons; keep the brand name capitalized as "The Cardiac Journal".
- Prefer precise clinical terms, and spell out abbreviations on first use (for example, electrocardiogram (ECG)).
- No hype, no exclamation marks, no emoji in UI copy.

---

## 3. Site Map And Information Architecture

### 3.1 Source Structure (original site) `[detected]`

| Field | Value |
|---|---|
| Source URL | `https://sites.google.com/view/thecardiacjournal/home` (final URL identical) |
| Page title | "The Cardiac Journal" |
| Meta description | "Welcome to The Cardiac Journal" |
| Fetch status | HTTP 200, fetched 2026-12-18T16:43:41.428Z |
| CTAs | None detected `[needs review]` |
| Media | 6 images counted; a rendered viewport screenshot was available |

**Original headings**

| Level | Text |
|---|---|
| H1 | "The Cardiac Journal" |
| H1 | "Welcome to The Cardiac Journal" |
| H2 | "Your Learning Hub For Cardiology" |

Note: the original had two H1s. In the rebuild, use one H1 per page `[proposed]` (see section 12).

### 3.2 Navigation Tree (19 links) `[detected]`

- **Home:** `/home`
- **Cardiology Notes:** `/cardiology-notes`
  - **Second Year:** `/cardiology-notes/second-year`
    - Applied Pathology & Applied Microbiology
    - Introduction to Cardiac Care Technology
    - Medicine Relevant to Cardiac Care Technology
    - Pharmacology
  - **Third Year:** `/cardiology-notes/third-year`
    - Advance
    - Applied
    - Clinical
- **Second Year Exam Preparation:** `/cardiology-notes/second-year-exam-preparation`
- **Third Year Exam Preparation:** `/cardiology-notes/third-year-exam-preparation`
- **ECG Library:** `/ecg-library`
- **Echo Library:** `/echo-library`
- **AI Mock Tests:** `/ai-mock-tests`
- **Animation Lab:** `/animation-lab`
- **About:** `/about`
- **In-page anchors:** `#h.w9hbj2268jbp`, `#h.imke2vofjqch` (Google Sites artifacts; do not reproduce)

Preserve the year-based content hierarchy (Second Year / Third Year) in navigation `[detected]`.

### 3.3 Navigation Behavior In The Rebuild `[proposed]`

| Element | Behavior |
|---|---|
| Header | Sticky top bar with logo wordmark at left and primary links at right |
| Primary links | Cardiology Notes, Exam Preparation, ECG Library, Echo Library, AI Mock Tests, Animation Lab, About |
| Cardiology Notes | Opens a dropdown (desktop) or accordion (mobile) listing Second Year and Third Year with their subjects |
| Exam Preparation | Groups the two existing exam preparation pages (Second Year, Third Year) under one menu label while keeping their original URLs |
| Current page | Crimson text plus a 2px crimson underline; also set `aria-current="page"` |
| Breadcrumbs | Shown on all pages below Home, mirroring the URL hierarchy |
| Footer | Repeats the full site map, plus About and a medical disclaimer link |
| Mobile | Hamburger button opens a full-height panel; nested year items collapse into accordions |

---

## 4. Colors

### 4.1 Core Palette `[detected]`

| Token | Value | Role |
|---|---|---|
| `color-primary` | `#A30F2D` | Brand primary |
| `color-accent` | `#A30F2D` | Accent (same value as primary) |
| `color-background` | `#F2F2F2` | Page background |
| `color-text-primary` | `#1C1C1C` | Body and heading text |
| `color-link` | `#A30F2D` | Hyperlinks |

Primary, Accent, and Link resolve to the same crimson, so the palette is effectively two colors: crimson plus neutral `[detected]`. Extraction confidence for these values is about 0.59, so treat exact hex values as directional until confirmed against the live site `[needs review]`.

### 4.2 Extended Palette `[proposed]`

Added so components have the states and surfaces they need, without introducing new hues.

| Token | Value | Use |
|---|---|---|
| `color-surface` | `#FFFFFF` | Cards, inputs, and content panels sitting on the page background |
| `color-primary-hover` | `#850C25` | Hover state for primary buttons and links |
| `color-primary-pressed` | `#6B091E` | Active/pressed state |
| `color-primary-tint` | `#F6E6EA` | Subtle crimson wash for selected rows, callouts, and badges |
| `color-text-secondary` | `#4A4A4A` | Captions, metadata, helper text |
| `color-text-on-primary` | `#FFFFFF` | Text on crimson backgrounds |
| `color-border` | `#D4D4D4` | Default 1px borders and dividers |
| `color-border-strong` | `#1C1C1C` | Emphasized borders and input focus outlines |
| `color-focus-ring` | `#A30F2D` | Keyboard focus outline (2px, 2px offset) |

### 4.3 Semantic Colors `[proposed]`

Used only for feedback states (mock tests, forms, alerts). Never use them as decoration. Always pair color with an icon and text so meaning does not depend on color alone.

| Token | Value | Use |
|---|---|---|
| `color-success` | `#1E6B3A` | Correct answer, success message |
| `color-warning` | `#8A5A00` | Caution, incomplete content |
| `color-error` | `#B3261E` | Validation error, wrong answer |
| `color-info` | `#1F4E79` | Neutral notice |

Error red sits close to the brand crimson. Distinguish them with an icon and label, and keep brand crimson out of error contexts `[proposed]`.

### 4.4 Contrast `[proposed]`

Approximate WCAG contrast ratios, calculated for this document. Re-verify in a contrast tool when final values are locked.

| Pair | Ratio | Result |
|---|---|---|
| `#1C1C1C` on `#F2F2F2` | about 15:1 | Passes AAA for all text |
| `#A30F2D` on `#F2F2F2` | about 7:1 | Passes AA and AAA for normal text |
| `#FFFFFF` on `#A30F2D` | about 7.9:1 | Passes AA and AAA; safe for button labels |
| `#4A4A4A` on `#F2F2F2` | about 7.5:1 | Passes AA and AAA |

---

## 5. Typography

### 5.1 Families `[detected]`

| Role | Family | Fallback stack |
|---|---|---|
| Heading | Libre Baskerville | `["Libre Baskerville"]` as detected; add `Georgia, "Times New Roman", serif` `[proposed]` |
| Body / Paragraph | Inter | `sans-serif` as detected; add `system-ui, -apple-system, "Segoe UI", sans-serif` `[proposed]` |

Headings use a serif face; body and paragraph text use a sans-serif face `[detected]`. Fonts are referenced by name only; licensing and self-hosting status are unknown `[needs review]`. Both are open-licensed Google Fonts, so self-hosting them is recommended for speed and privacy `[proposed]`.

### 5.2 Type Scale

| Style | Family | Size (desktop) | Size (mobile) | Weight | Line height | Evidence |
|---|---|---|---|---|---|---|
| Display / H1 | Libre Baskerville | 45.3333px | 32px | 700 | 1.15 | Size `[detected]`; rest `[proposed]` |
| H2 | Libre Baskerville | 24px | 22px | 700 | 1.3 | Size `[detected]`; rest `[proposed]` |
| H3 | Libre Baskerville | 20px | 18px | 700 | 1.35 | `[proposed]` |
| H4 | Inter | 18px | 17px | 600 | 1.4 | `[proposed]` |
| H5 | Inter | 16px | 16px | 600 | 1.4 | `[proposed]` |
| H6 / Overline | Inter | 12px | 12px | 600, uppercase, +0.08em tracking | 1.4 | `[proposed]` |
| Body | Inter | 16px | 16px | 400 | 1.65 | Size `[detected]`; rest `[proposed]` |
| Body large (lead) | Inter | 18px | 17px | 400 | 1.6 | `[proposed]` |
| Small / Caption | Inter | 14px | 14px | 400 | 1.5 | `[proposed]` |
| Button label | Inter | 16px | 16px | 600 | 1 | `[proposed]` |

**Notes**

- The H1 size of 45.3333px is a non-integer, likely a computed/rendered size rather than an authored token `[inferred]`. In the rebuild, define it as 2.833rem (or round to 45px) and use the same value across pages `[proposed]`.
- The detected jump from H1 (45px) to H2 (24px) is large. The scale above keeps both detected sizes and fills in H3–H6 around them `[proposed]`.
- Keep reading lines between 60 and 75 characters (about 68ch) `[proposed]`.
- Use tabular numerals for tables of measurements and doses `[proposed]`.
- Never use more than two font families, and never use heading serif for UI labels or buttons `[proposed]`.

---

## 6. Layout And Grid

The original was a single-column Google Sites layout with a top-level H1, a welcome H1, and an H2 subheading `[inferred from heading order]`. No grid, breakpoint, or container values were captured `[needs review]`, so the following are proposed.

| Property | Value | Evidence |
|---|---|---|
| Max page container | 1200px, centered | `[proposed]` |
| Reading column (notes, articles) | 720px max (about 68ch) | `[proposed]` |
| Grid | 12 columns, 24px gutters (16px on mobile) | `[proposed]` |
| Page side padding | 16px mobile, 24px tablet, 32px desktop | `[proposed]` |
| Section vertical spacing | 64px mobile, 96px desktop between major sections | `[proposed]` |
| Notes page layout | Left sidebar (240px) with subject list + reading column + optional right "On this page" outline on wide screens | `[proposed]` |
| Library page layout | Filter bar on top, then a responsive card grid (1 / 2 / 3 / 4 columns) | `[proposed]` |

### Breakpoints `[proposed]`

| Name | Min width | Typical device |
|---|---|---|
| `sm` | 640px | Large phones |
| `md` | 768px | Tablets |
| `lg` | 1024px | Small laptops |
| `xl` | 1280px | Desktops |

Design mobile first: base styles target phones, and breakpoints add complexity upward.

---

## 7. Spacing, Shape, And Depth

### 7.1 Spacing

Base spacing unit is 4px `[detected]`. All padding, gaps, and margins use multiples of it `[inferred]`.

| Token | Value | Typical use `[proposed]` |
|---|---|---|
| `space-1` | 4px | Icon-to-label gap |
| `space-2` | 8px | Tight inline gaps |
| `space-3` | 12px | Button vertical padding |
| `space-4` | 16px | Default component padding, grid gutter on mobile |
| `space-5` | 24px | Card padding, grid gutter on desktop |
| `space-6` | 32px | Gap between related blocks |
| `space-7` | 48px | Gap between sections inside a page |
| `space-8` | 64px | Major section spacing on mobile |
| `space-9` | 96px | Major section spacing on desktop |

### 7.2 Shape

- **Border radius: 0px** `[detected]`. The system is square-cornered; avoid rounded cards and pill buttons unless intentionally diverging `[inferred]`.
- **Border width:** 1px for default borders, 2px for emphasis, active tabs, and focus rings `[proposed]`.
- Circular shapes are allowed only for avatars and icon-only status dots `[proposed]`.

### 7.3 Depth

- **Shadows: none confirmed.** An extracted shadow value was discarded as provider chrome rather than a reusable token `[detected]`.
- No elevation system was detected; rely on background contrast (`#F2F2F2` page versus white `#FFFFFF` content surfaces) and 1px borders rather than shadows `[inferred]`.
- Allowed exception: dropdown menus and modal dialogs may use a single flat 1px border plus a dimmed backdrop, not a blur shadow `[proposed]`.

---

## 8. Components

All components use 0px radius, no shadows, and the tokens above.

### 8.1 Buttons `[proposed]`

The original site had no detected CTA labels, so the button hierarchy is new `[needs review]`.

| Variant | Background | Text | Border | Hover | Use |
|---|---|---|---|---|---|
| Primary | `#A30F2D` | `#FFFFFF` | none | `#850C25` background | One per view: start a mock test, open a library, begin a year |
| Secondary | transparent | `#A30F2D` | 2px `#A30F2D` | `#F6E6EA` background | Supporting actions |
| Tertiary / Text | transparent | `#A30F2D` | none, underlined on hover | Darker text | Low-emphasis actions such as "View all" |
| Disabled | `#D4D4D4` | `#4A4A4A` | none | none | Unavailable actions |

- Height 44px minimum (touch target); horizontal padding `space-5` (24px); label sentence case.
- Focus: 2px crimson outline with 2px offset on every variant.
- Suggested CTA labels: "Start a mock test", "Browse the ECG Library", "Open notes", "Explore exam preparation".

### 8.2 Links `[detected]` color, `[proposed]` behavior

- Color `#A30F2D`; underlined by default inside body copy so links do not rely on color alone.
- Hover: `#850C25` with a thicker underline. Visited: keep the same color to preserve the two-color system.
- External links get a small arrow icon and open in the same tab unless they leave the site for a file download.

### 8.3 Header And Navigation Bar `[proposed]`

- Height 72px desktop, 56px mobile; white `#FFFFFF` background with a 1px bottom border `#D4D4D4`.
- Wordmark "The Cardiac Journal" set in Libre Baskerville Bold, crimson; no logo imagery is required at launch. Do not reuse the Google Sites logo SVG `[detected]`.
- Nav links in Inter 600, 16px, text color `#1C1C1C`; hover turns crimson; current page has a 2px crimson underline.
- Dropdown panel: white surface, 1px border, 0px radius, items 44px tall, two-level list (Year, then subjects).

### 8.4 Cards `[proposed]`

| Card | Content | Use |
|---|---|---|
| Section card | Overline label, H3 title, 1–2 line description, text link | Home page entry points (Notes, ECG Library, Echo Library, AI Mock Tests, Animation Lab) |
| Subject card | Subject title, year tag, short summary, "Open notes" link | Year pages |
| Library item card | Image or thumbnail, title, category tag, short caption | ECG and Echo libraries |

Style: white surface, 1px `#D4D4D4` border, `space-5` padding, 0px radius, no shadow. Hover: border changes to `#A30F2D` and the title underlines. The entire card is one link target.

### 8.5 Input `[detected]` base, `[proposed]` states

Detected values: background transparent, text color `#000000`, border radius 0px, shadow none. Extraction confidence is 0, so treat this as a weak signal `[needs review]`.

| State | Style `[proposed]` |
|---|---|
| Default | White fill, 1px `#D4D4D4` border, 44px height, 16px text, 12px horizontal padding |
| Hover | Border `#4A4A4A` |
| Focus | Border `#1C1C1C` plus 2px crimson outline |
| Error | Border `#B3261E`, error icon, message below the field |
| Disabled | `#F2F2F2` fill, muted text |

Labels sit above fields, always visible; placeholders are hints only, never labels. Search field (header and library pages) uses the same style with a search icon at the left.

### 8.6 Tags And Badges `[proposed]`

Small rectangular labels (0px radius) on `#F6E6EA` with crimson text, 12px Inter 600, uppercase optional. Used for year (Second Year, Third Year), content type (Notes, Exam prep), and difficulty levels in mock tests.

### 8.7 Tabs And Accordions `[proposed]`

- Tabs: text tabs with a 2px bottom border on the active tab (crimson); used for switching between views such as Overview / Notes / Practice within a subject.
- Accordions: full-width rows with a 1px bottom border, plus and minus icon at right; used for syllabus topics and mobile navigation.

### 8.8 Callouts `[proposed]`

For clinical emphasis inside notes. Left 4px border, tinted background, icon plus bold label.

| Type | Border and tint | Label |
|---|---|---|
| Key point | Crimson on `#F6E6EA` | "Key point" |
| Clinical note | Info blue on light blue | "Clinical note" |
| Caution | Warning amber on light amber | "Caution" |
| Exam tip | Success green on light green | "Exam tip" |

### 8.9 Tables `[proposed]`

Header row with 2px `#1C1C1C` bottom border and Inter 600; rows separated by 1px `#D4D4D4`; zebra striping not used; numeric columns right-aligned; on mobile, tables scroll horizontally inside a bordered container with a visible hint.

### 8.10 Library Viewer (ECG and Echo) `[proposed]`

- Grid of item cards with a filter bar (category, rhythm or view type, search).
- Detail view: large image or video on a white surface, caption block below (title, key findings, interpretation steps), and previous/next navigation.
- Images support zoom; videos have visible controls and captions or transcripts.
- Each item shows its source or attribution line.

### 8.11 Mock Test Interface `[proposed]`

| Part | Design |
|---|---|
| Start screen | Title, number of questions, timer information, one primary button |
| Question view | Progress indicator ("Question 5 of 20") with a 4px crimson progress bar; question in Body large; options as full-width bordered rows (radio style) |
| Selected option | 2px crimson border plus `#F6E6EA` fill |
| Feedback | Correct and incorrect states use semantic colors plus an icon and text label; explanation panel below with a "Next question" button |
| Results | Score summary, topic-wise breakdown table, "Review answers" and "Retake" buttons |
| AI label | A small "AI-generated" tag on questions so students know the source |

### 8.12 Animation Lab Player `[proposed]`

Large media area on a white surface, controls beneath (play/pause, scrub bar, speed, fullscreen), a transcript or step list beside or below on mobile. Animations never autoplay with sound, and respect reduced-motion settings (see section 11).

### 8.13 Footer `[proposed]`

Background `#1C1C1C` with `#F2F2F2` text and crimson-tinted link hover (`#F6E6EA`). Contents: wordmark, site map links in columns (Notes, Libraries, Practice, About), medical and educational disclaimer line, copyright year.

### 8.14 Not Detected In The Original `[needs review]`

Buttons, cards, navigation bars, footers, tabs, accordions, badges, and form controls other than the input above were not captured from the source. Components 8.1 to 8.13 are therefore proposals built from the detected tokens.

---

## 9. Page Templates `[proposed]`

| Page | Route | Structure |
|---|---|---|
| Home | `/home` | Hero with H1 "The Cardiac Journal" and subheading "Your Learning Hub For Cardiology"; short welcome line ("Welcome to The Cardiac Journal"); grid of section cards for Notes, Exam Preparation, ECG Library, Echo Library, AI Mock Tests, Animation Lab; closing About link |
| Cardiology Notes | `/cardiology-notes` | Intro paragraph; two large cards for Second Year and Third Year |
| Second Year | `/cardiology-notes/second-year` | Subject cards: Applied Pathology & Applied Microbiology, Introduction to Cardiac Care Technology, Medicine Relevant to Cardiac Care Technology, Pharmacology |
| Third Year | `/cardiology-notes/third-year` | Subject cards: Advance, Applied, Clinical |
| Subject page | child of the year page | Breadcrumbs, H1, contents sidebar, reading column with callouts and tables, previous/next links |
| Exam Preparation (Second / Third Year) | `/cardiology-notes/second-year-exam-preparation`, `/cardiology-notes/third-year-exam-preparation` | Intro, list of resources grouped by subject, link to relevant mock tests |
| ECG Library | `/ecg-library` | Filter bar and card grid, detail view |
| Echo Library | `/echo-library` | Filter bar and card grid, detail view |
| AI Mock Tests | `/ai-mock-tests` | Test picker by year and subject, then the test interface |
| Animation Lab | `/animation-lab` | Grid of animation cards, then player view |
| About | `/about` | Purpose of the site, who it is for, contact, disclaimer |

---

## 10. Imagery, Media, And Iconography

- **Brand assets:** Do not copy the Google Sites logo SVG, favicon, or Open Graph image `[detected]`. Create original ones: a wordmark, a favicon (crimson square with a serif "C"), and a 1200×630 Open Graph image on `#F2F2F2` with the wordmark `[proposed]`.
- **Photography and illustration:** Prefer clean clinical diagrams and real ECG and echo images over stock photography. Keep backgrounds white or `#F2F2F2` `[proposed]`.
- **Diagrams:** One crimson accent color plus neutrals (black, grays); label directly on the diagram where possible `[proposed]`.
- **Icons:** One outline icon set, 1.5px stroke, 24px default, square line caps to match the 0px geometry; icons always accompany text labels except for universally understood ones (menu, search, close) `[proposed]`.
- **Aspect ratios:** 16:9 for video and animations, 4:3 for ECG strips and echo stills, 1:1 for thumbnails `[proposed]`.
- **Alt text:** Required for every image; describe clinical content, not just the filename `[proposed]`.

---

## 11. Motion `[proposed]`

The brand is calm; motion is minimal and functional.

| Use | Duration | Easing |
|---|---|---|
| Hover and focus color changes | 150ms | ease-out |
| Dropdown and accordion open | 200ms | ease-out |
| Page transitions | none (instant) | none |

Respect `prefers-reduced-motion`: remove transitions and never autoplay animations for those users. No parallax, no looping decorative motion.

---

## 12. Accessibility `[proposed]`

Target WCAG 2.2 AA at minimum.

- One H1 per page; headings descend in order without skipping levels (the original had two H1s `[detected]`).
- All text meets 4.5:1 contrast (3:1 for large text); see section 4.4.
- Keyboard: every interactive element is reachable and operable by keyboard; visible 2px crimson focus ring; logical tab order; "Skip to main content" link as the first focusable element.
- Touch targets at least 44×44px.
- Do not rely on color alone for state (links underlined, answers labeled, errors with icons).
- Landmarks: header, nav, main, footer; navigation menus use proper list markup and `aria-expanded` for dropdowns.
- Media: captions for video, transcripts for animations, alt text for images, no autoplay with sound.
- Forms: visible labels, error messages linked to fields, errors never conveyed by color only.
- Respect user text-size settings; use relative units (rem) for type and spacing.

---

## 13. Responsive Behavior `[proposed]`

| Area | Mobile (under 768px) | Tablet (768–1023px) | Desktop (1024px and up) |
|---|---|---|---|
| Header | Logo plus hamburger | Logo plus hamburger or condensed links | Full link row with dropdowns |
| Home cards | 1 column | 2 columns | 3 columns |
| Library grids | 1 column (2 for thumbnails) | 3 columns | 4 columns |
| Notes pages | Reading column only; subject list in a "Contents" accordion at top | Same, with wider margins | Sidebar plus reading column, optional right outline |
| Tables | Horizontal scroll inside container | Fit or scroll | Fit |
| H1 | 32px | 40px | 45.3333px |
| Section spacing | 64px | 80px | 96px |

---

## 14. Content And Medical Guidelines `[proposed]`

- **Educational purpose:** State clearly on the home page, About page, and footer that content is for education and exam preparation, not for diagnosing or treating patients.
- **Accuracy and sources:** Every notes page and library item shows its source or reference list and a "Last reviewed" date.
- **AI content:** Mark AI-generated questions and explanations with a visible label, and give students a way to report an error.
- **Units and terms:** Use SI units with conventional clinical units where appropriate; define abbreviations on first use; keep drug names generic first.
- **Patient privacy:** Library images must be anonymized, with no names, dates of birth, or hospital identifiers visible.
- **Reading structure:** Start each notes page with a short "What you'll learn" summary; use headings, short paragraphs, tables, and callouts rather than long unbroken text.
- **Naming consistency:** Keep the original page names exactly as listed in section 3.2 for navigation labels and page titles.

---

## 15. SEO And Performance `[proposed]`

- **Titles:** "Page name | The Cardiac Journal"; Home uses "The Cardiac Journal" `[detected]` as its title.
- **Descriptions:** 150–160 characters per page; Home description starts from "Welcome to The Cardiac Journal" `[detected]`.
- **URLs:** Keep the detected routes in section 3.2 so existing links continue to work.
- **Open Graph and Twitter cards:** Original 1200×630 image per site, not per page, unless a page is shared often.
- **Structured data:** Use `Course` or `Article` metadata on notes pages where suitable.
- **Performance budget:** Largest Contentful Paint under 2.5s on mid-range mobile; self-host fonts with `font-display: swap` and subset to Latin; lazy-load below-the-fold images and videos; serve images in modern formats with explicit width and height to avoid layout shift.
- **Sitemap and robots:** Provide `sitemap.xml` and `robots.txt`.

---

## 16. Suggested Project Structure `[proposed]`

A neutral layout that works for most static-site or framework setups in VS Code:

```
cardiac-journal/
├─ DESIGN.md
├─ public/            fonts, favicon, Open Graph image, library media
├─ src/
│  ├─ styles/         design tokens, base styles, component styles
│  ├─ components/     header, footer, card, button, callout, table, player, quiz
│  ├─ pages/          home, notes, exam-prep, ecg-library, echo-library,
│  │                  ai-mock-tests, animation-lab, about
│  └─ content/        notes and library data
└─ README.md
```

Keep all design tokens (colors, type, spacing, breakpoints) in one place so the whole site updates from a single source.

---

## 17. Do's And Don'ts

### Do

- Use `#A30F2D` for primary, accent, and link roles `[detected]`.
- Use `#F2F2F2` as the page background and `#1C1C1C` for primary text `[detected]`.
- Pair Libre Baskerville headings with Inter body text `[detected]`.
- Keep corners square (0px radius) `[detected]`.
- Use a 4px spacing rhythm `[detected]`.
- Preserve the year-based content hierarchy (Second Year / Third Year) in navigation `[detected]`.
- Use white surfaces and 1px borders to create separation `[proposed]`.
- Underline links in body copy and show visible focus states `[proposed]`.
- Label AI-generated content and show sources on medical material `[proposed]`.

### Don't

- Don't introduce rounded corners or pill shapes without an explicit design decision `[inferred from 0px radius]`.
- Don't add drop shadows as a default depth mechanism; none were confirmed `[detected]`.
- Don't copy the Google Sites logo SVG, favicon, or Open Graph image into your implementation `[detected]`.
- Don't reproduce Google Sites heading-link markup or copy-link anchors `[detected]`.
- Don't treat the 0.59-confidence color values as pixel-exact brand truth `[needs review]`.
- Don't introduce new brand hues; extend with neutrals and semantic colors only `[proposed]`.
- Don't use color alone to convey correctness, errors, or the current page `[proposed]`.
- Don't use more than one primary button per view `[proposed]`.
- Don't autoplay media or use decorative animation `[proposed]`.

---

## 18. Evidence Review And Open Questions

### 18.1 Evidence From The Original Extraction

| Signal | Status | Detail |
|---|---|---|
| Color tokens | `[detected]` | 5 tokens from Firecrawl branding |
| Typography tokens | `[detected]` | 5 tokens from Firecrawl branding |
| Spacing rhythm | `[detected]` | 2 tokens (base unit 4, radius 0px) |
| CTA hierarchy | `[needs review]` | No clear CTA labels detected |
| Component patterns | `[detected]` | 1 component signal (Input) |
| Rendered screenshot | `[detected]` | Screenshot evidence available |
| Semantic cleanup | `[detected]` | Provider cleanup used gateway-default/deepseek-flash, confidence 0.59 |

**Discarded as noisy or protected during semantic cleanup** `[detected]`

- Firecrawl metadata image, thumbnail, ogImage, favicon, and logo URLs
- Embedded SVG logo data and Google Sites image URLs
- Raw JSON-like font, color, typography, component, shadow, and personality fragments
- Google Sites heading-link markup and copy-link URLs
- Extracted shadow value (tied to provider chrome)
- Branding confidence and design-system framework metadata

### 18.2 Limitations

- The source material is a single Firecrawl branding extraction, not source code, a Figma file, or a design system `[detected]`.
- Color and typography confidence is limited (about 0.59), so hex values and font sizes should be verified against the live site `[needs review]`.
- The original limitations note was cut off mid-sentence in the file provided; if the full text exists, restore it here `[needs review]`.

### 18.3 Decisions To Confirm Before Launch `[needs review]`

1. Exact brand crimson (`#A30F2D`) and background (`#F2F2F2`) against the live site.
2. Whether the H1 should stay at 45.3333px or round to 45px or 44px.
3. Font licensing and self-hosting plan for Libre Baskerville and Inter.
4. Whether to group the two exam preparation pages under a single "Exam Preparation" nav label.
5. Final wording for the medical and educational disclaimer.
6. Whether AI Mock Tests need accounts, saved scores, or stay anonymous.
