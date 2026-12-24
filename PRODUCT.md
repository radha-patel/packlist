# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Packwell serves one person planning and packing for their own trips. The main question when returning to the app is “What do I still need to put in my bag?”

## Product Purpose

Help the traveler avoid forgetting anything. Success means they can identify what remains, resume packing after an interruption and verify that every planned item is packed before leaving.

## Positioning

Packwell connects daily outfit planning, reusable items and kits with a trip-specific checklist. Choosing what to bring and physically packing it are separate actions. The forecast informs those choices, and past trips provide a record of what the traveler brought.

## Operating Context

The primary device is an iPhone 17 Pro. The traveler plans on the web and checks items off on the phone while packing. They can start a new trip, review previous trips, plan daily outfits, select items and quantities, then filter the bag checklist to what remains. They may leave and return across devices or lose connectivity during a session.

## Capabilities and Constraints

- Keep the current trip easy to resume. Keep New trip available and past trips accessible with their lists and outfits.
- Show completion separately for Daily outfits, Packing list and Pack bag. Finishing a list does not mark its contents packed. An empty list is not a packed bag.
- Make daily weather available for the trip dates. Identify missing coverage when the forecast window is shorter than the trip. Keep packing available if weather fails.
- Preserve private access, cloud synchronization, offline edits, stale-write protection and backup import and export. Keep sample data separate from personal trip data.

## Brand Commitments

Keep the name Packwell. Use the Travel Editorial direction and the Graphite palette documented in [DESIGN.md](DESIGN.md).

## Evidence on Hand

- `cloud/public/clay-ui.js` contains the existing trip, weather, planning, history and checklist flows.
- `cloud/public/sync.js`, `cloud/tests/sync.test.js` and `cloud/tests/backend.test.js` document sync and data protection behavior.
- `cloud/public/art.js` and `cloud/public/wardrobe.js` match illustrations to destinations and items at runtime. Keep private trip records and inventory out of the repository.

## Product Principles

1. Lead with what remains to be packed and make the next action easy to find.
2. Distinguish planning from packing so the traveler can trust completion signals.
3. Use outfits, weather and previous trips to help catch omissions.
4. Protect progress through interruptions, device changes and connection failures.
