---
name: Packwell
description: Travel Editorial in Graphite for a personal packing checklist.
colors:
  graphite: "#30322f"
  ink: "#262622"
  paper: "#fdfcf9"
  surface: "#ffffff"
  muted: "#585953"
  divider: "#e3e3dc"
  soft: "#ebece7"
  link: "#355c93"
  complete: "#336b62"
  pending: "#895219"
typography:
  page-title-mobile:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "31px"
    fontWeight: 620
    lineHeight: 1.06
    letterSpacing: "-1.4px"
  section:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 730
    letterSpacing: "-0.45px"
  item:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 640
    lineHeight: 1.35
  note:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 530
rounded:
  check: "7px"
  button: "10px"
  field: "11px"
  history: "14px"
  trip: "20px"
spacing:
  row-gap: "10px"
  phone-gutter: "18px"
  trip-inset: "20px"
components:
  button-primary:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.paper}"
    rounded: "{rounded.button}"
    padding: "10px 14px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "10px 14px"
  search:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "12px 13px"
  filter-selected:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.surface}"
    rounded: "{rounded.field}"
  current-trip:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.trip}"
    padding: "{spacing.trip-inset}"
---

# Design System: Packwell

## Overview

**Travel Editorial in Graphite**

Give the trip name the visual weight of a travel journal heading. On the same screen, make the number of items left and the next action easy to find. Keep the interface calm even when the list is long.

Let illustrations help the traveler recognize a place or a garment. The layout must work equally well for a destination with no artwork.

- One prominent current trip, smaller past trips
- Serif headings, plainspoken checklist labels
- Illustrated items with a consistent right-hand check column

## Colors

Use Paper behind white trip cards. Use Ink for names and Muted for supporting details. Graphite fills the primary action, selected filter, and checked boxes. Soft groups related controls. Divider separates rows.

Reserve blue for links and category symbols. Pair green completion cues and amber pending cues with words or icons. A traveler should be able to identify the selected filter and finished steps in grayscale.

## Typography

Use the bundled Fraunces face for the wordmark, page titles, trip title, and large remaining count. Use Nunito for controls, section headings, dates, item names, and notes. Keep quantities next to the relevant item. Let long names wrap before they crowd a checkbox. Filter counts use tabular numerals so the controls stay steady as totals change.

## Layout

The main column caps at 1040px. At 670px and below, switch the checklist and daily outfits to one column. At 375px and below, reduce the side gutters to 12px and shrink thumbnails before shrinking text. Check the 402px phone layout and a 320px narrow layout.

Keep New trip above the current trip. Inside the card, order the trip details, progress, preparation steps, and daily weather from top to bottom. Place past trips below the card. The weather strip and date picker scroll horizontally within the page.

## Elevation & Depth

Use a fine border to separate trip cards from the page. Keep the progress area flat inside the current trip. A solid background behind sticky filters keeps scrolling rows from showing through. The dark Undo bar stays near the bottom of the scroll area.

## Shapes

Give the current trip the largest corner radius. Use smaller corners for history, controls, and checkboxes. Group checklist rows with dividers and shared headings. Keep each row open so the eye can follow the label to its check.

## Components

- **Trip navigation.** Keep Back to trip at the upper left on detail screens. Show completion separately for Daily outfits, Packing list, and Pack bag.
- **Buttons and search.** Use a filled button for the next action and a bordered button for secondary actions. Keep a visible focus outline, pressed feedback, and at least 44px of height for primary actions. Search within the current filter and distinguish no matches from a finished bag.
- **Daily outfits.** Pair each day with its date and garment illustrations. Mark planned dates with a dot. Source picker choices from saved pieces. Preserve the saved spelling when showing a match.
- **Packing list.** Start with sections collapsed. Show the category icon, title, count, and disclosure arrow together. Use 42px illustrations at regular phone widths. A kit counts once and expands to reveal its contents. Edit outfit pieces in Daily outfits.
- **Pack bag.** Pin All, Remaining, and Done above the rows. Open on Remaining when items are left and All otherwise. Keep totals independent of search. A checked item gets a strike-through. Offer Undo even when checking the last visible row clears the section.
- **Artwork.** Use the destination lookup in `cloud/public/art.js` and garment silhouettes in `cloud/public/wardrobe.js`. Keep the drawings independent of the interface palette. Treat repeated illustrations as decorative when adjacent text supplies the name.

## Do's and Don'ts

### Do

- **Do** test the empty list, the last remaining item, and an entirely packed bag.
- **Do** preserve access to the checklist when a forecast fails or covers only part of the trip.

### Don't

- **Don't** mark an item packed just because it was selected.
- **Don't** use an unrelated city illustration or turn sample artwork into saved inventory.
