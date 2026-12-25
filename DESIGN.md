---
name: Packwell
description: Sage design system for Trips, trip forms, Daily outfits, Packing list, Pack bag and My items.
colors:
  canvas: "#f5f1ef"
  ink: "#111110"
  muted: "#555456"
  sage: "#818d66"
  accent: "#505c3b"
  selected: "#e8e9de"
  action: "#6a7751"
  white: "#ffffff"
typography:
  brand:
    fontFamily: "-apple-system, BlinkMacSystemFont, Arial, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: "44px"
    letterSpacing: "-1.15px"
  trip-title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "26.5px"
    fontWeight: 600
    lineHeight: "35px"
    letterSpacing: "-0.9px"
  section:
    fontFamily: "-apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: "24px"
    letterSpacing: "-0.6px"
rounded:
  trip: "23px"
  group: "20px"
  tile: "11px"
  tab: "30px"
spacing:
  phone-gutter: "16px"
  trip-inset: "20px"
  section-gap: "17px"
  heading-gap: "8px"
components:
  new-trip:
    backgroundColor: "{colors.action}"
    textColor: "{colors.white}"
    padding: "0 14px"
  active-tab:
    backgroundColor: "{colors.selected}"
    rounded: "{rounded.tab}"
---

# Design System: Packwell

## Overview

A traveler returning to Trips should see the trip name, how much packing remains and which task to open next. Keep the illustrated suitcase, soft surfaces and sage checks together on this screen. Use Trips as the visual reference for the rest of Packwell. Detail screens share its backdrop, translucent groups and sage controls. Keep the suitcase and floating navigation on Trips. Keep working lists compact enough to scan while packing.

## Colors

Use canvas beneath diffuse cream, lilac and peach light. Ink carries titles. Muted text carries dates, counts and source attribution. Use sage for progress and white checkmarks on filled circles. Use the deeper action green behind small white text and accent for focus outlines and line icons. Pair selected backgrounds with a dark label and a semantic current or expanded state.

## Typography

Use the system sans stack for controls, rows and supporting text. Use the bundled Fraunces for the trip name, detail page titles and day numbers. At the reference width, row titles are 15px, metadata is 12–13px and the uppercased trip label is 10.5px. Use tabular figures for temperatures. Detail page titles use 28px Fraunces at weight 600 and reduce to 24px below 400px.

## Layout

The reference is 425 × 925 CSS pixels at 2×. The device provides status and home indicators. Use 16px side gutters, 20px card insets and a 22px gap below the brand row. The trip card starts at 148px tall. Leave 11px before the 72px status button. Group headings sit 17px after the previous group and 8px above their content.

Allow 66px for a preparation row with a meter and 57px for a completed row. The forecast shows five days across at standard phone sizes. Additional dates scroll inside the strip. Leave room below history for the 68px floating navigation and the bottom safe area.

Below 400px reduce insets and title size. Wrap long names in the left column and let dates grow vertically. At 671px and above use 24px section gaps and a 32px trip title. Center the single reading column at a maximum 688px including gutters.

Keep detail screens in the same 688px column. Place Back to trip at the upper left and the current trip name at the upper right. Let the page action wrap below a long title. Group related rows on a single glass surface with white dividers.

## Elevation & Depth

Use the shared `.glass` class on each group. The white rim, translucent fill and soft downward shadow separate surfaces. Keep row dividers white. Only the floating navigation blurs content passing behind it. Keep decorative art out of the hit targets and reading order.

## Shapes

Use 23px corners for the trip, 22px for status and 20px for shared groups. Place outline icons in 48px wide tiles with 11px corners. Use circles for completion, a capsule for New trip and a rounded active tab. Give compact controls at least a 44px touch area.

## Components

Reuse the React components in `cloud/public/clay-ui.js` and the Sage rules in `cloud/public/clay.css`.

- **TripCard** owns the title, calendar range, duration and edit control. Position the transparent suitcase 35px above the card. Use the traveler’s dates and location.
- **PackingStatus** links to list selection until the list is finalized. Show the success check only for a nonempty finalized list with every item packed.
- **Preparation** uses **StepRow** for Daily outfits, Packing list and Pack bag. Give each row its own completion state. Keep the numerical summary visible beside every meter or check.
- **Weather** uses live weekday labels, high and low temperatures, a highlight for today and expandable details. Keep attribution, partial coverage, offline and retry states visible.
- **History** uses the saved destination scene or neutral mountains. Expand in place for packed counts, items and outfits.
- **TripNav** links Trips, Packing, Discover and Profile. Discover exposes unselected catalog items. Profile opens My items and backup tools.
- **TripForm** serves first-time setup, New trip and Edit trip. Keep the history notice on New trip. Group the optional name, destination search, dates and full-width Save trip action with 20px gaps. Use native date inputs and stack the dates at 360px and below. Keep the selected city visible. A typed label alone can be saved but needs coordinates for a forecast.
- **Detail actions.** Use the same sage capsule as New trip for Save trip and Finish actions. Keep secondary actions such as Reset checks visually quieter. Use a solid background under sticky filters to keep scrolling text from showing through.
- **Buttons and search.** Use a filled button for the next action and a bordered button for secondary actions. Keep a visible focus outline, pressed feedback, and at least 44px of height for primary actions. Search within the current filter and distinguish no matches from a finished bag.
- **Daily outfits.** Pair each day with its date and garment illustrations. Mark planned dates with a dot. Show matching garment illustrations next to named pieces in the list, edit sheet and reuse picker. Leave blank fields free of sample garments. Source picker choices from saved pieces. Preserve the saved spelling when showing a match.
- **Packing list.** Start with sections collapsed. Show the category icon, title, count, and disclosure arrow together. Use 42px illustrations at regular phone widths. A kit counts once and expands to reveal its contents. Edit outfit pieces in Daily outfits.
- **Pack bag.** Pin All, Remaining, and Done above the rows. Fill the selected filter with the action green and use a white label. Open on Remaining when items are left and All otherwise. Keep totals independent of search. A checked item gets a strike-through. Offer Undo even when checking the last visible row clears the section.
- **Artwork.** Use the destination lookup in `cloud/public/art.js` and garment silhouettes in `cloud/public/wardrobe.js`. Keep the drawings independent of the interface palette. Treat repeated illustrations as decorative when adjacent text supplies the name.

## Do's and Don'ts

### Do

- **Do** test the empty list, the last remaining item, and an entirely packed bag.
- **Do** preserve access to the checklist when a forecast fails or covers only part of the trip.

### Don't

- **Don't** mark an item packed just because it was selected.
- **Don't** use an unrelated city illustration or turn sample artwork into saved inventory.
