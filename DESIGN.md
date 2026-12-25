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
  status: "22px"
  tile: "11px"
  tab: "30px"
  capsule: "24px"
  filter: "22px"
  field: "14px"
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
    rounded: "{rounded.capsule}"
  secondary-action:
    textColor: "{colors.accent}"
    rounded: "{rounded.capsule}"
    padding: "8px 14px"
  search:
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "12px 13px"
  selected-filter:
    backgroundColor: "{colors.action}"
    textColor: "{colors.white}"
    rounded: "{rounded.filter}"
  packing-status:
    padding: "12px 20px"
    rounded: "{rounded.status}"
  active-preview:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.accent}"
    rounded: "{rounded.field}"
    padding: "10px 6px"
  active-tab:
    backgroundColor: "{colors.selected}"
    rounded: "{rounded.tab}"
---

# Design System: Packwell

<!-- impeccable:design-map -->
Name: Packwell
Colors: primary: sage #818d66; neutral: canvas #f5f1ef; primary: accent #505c3b; primary: selected #e8e9de; primary: action #6a7751; neutral: ink #111110; neutral: muted #555456 (+1 more in the sidecar)
Fonts: -apple-system (brand, section); Fraunces (trip-title)
Type sizes: brand 30px, trip-title 26.5px, section 19px
Spacing: phone-gutter 16px, trip-inset 20px, section-gap 17px, heading-gap 8px
Radius: trip 23px, group 20px, status 22px, tile 11px, tab 30px, capsule 24px, filter 22px, field 14px
North Star: "The Packing Checklist"
Don't:
- Don't mark an item packed just because it was selected.
- Don't use an unrelated city illustration or turn sample artwork into saved inventory.
Do:
- Do test the empty list, the last remaining item, and an entirely packed bag.
- Do preserve access to the checklist when a forecast fails or covers only part of the trip.
Components (23): TripCard, PackingStatus, Preparation, Weather, History, TripNav, TripForm, Detail actions., Buttons and search., Daily outfits., DailyOutfitSheet., Piece picker., Selection., Packing list., Pack bag., Artwork., New trip, Secondary action, Item search, Remaining filter, Trip navigation, Packing status, Outfit preview
Map: cloud/public/clay-ui.js
Map: cloud/public/outfit-sheet.js
Map: cloud/public/clay.css
Map: cloud/public/art.js
Map: cloud/public/wardrobe.js
Full: .impeccable/design-full.md (read a section when you need its detail)
