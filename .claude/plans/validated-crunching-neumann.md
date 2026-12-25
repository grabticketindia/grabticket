# Plan: Split Travellers and Class into two fields (Flights)

## Context
The flight widget currently shares a single field ("Travellers & Class", `#travField`) for both traveller counts and cabin class. Inside the existing traveller picker, there is no option to change the cabin class. The user wants to split these into two distinct fields on the homepage, and clicking the new "Class" field should open a dedicated modal for choosing cabin class (Economy, Premium Economy, Business Class, First Class) with an original design including icons and perk lists.

- Currently `#travField` is at [assets/js/widget.js:33](assets/js/widget.js:33).
- Persistent state for travellers exists (`travCounts` at [assets/js/widget.js:6](assets/js/widget.js:6)).
- Results page already consumes `cabin` parameter.

## Changes

### 1. Persistent state for Cabin Class — `assets/js/widget.js`
- Add `let cabinClass = 'Economy';` near line 6.

### 2. UI: Split the combined field — `assets/js/widget.js`
- Modify `WIDGETS.flights` to replace the single `#travField` with two fields:
  - `#travField`: Label "Travellers", value `#travLabel` (e.g. "1 Adult"), hint "Tap to change count".
  - `#classField`: Label "Class", value `#classLabel` (e.g. "Economy"), hint `#classHint` (short perk preview).

### 3. New Cabin Class Picker Modal — `assets/js/widget.js`
- In `wireCommon()`, add a handler for `#classField`.
- Implement a renderer for the "Choose Cabin Class" modal into `.modal-body`:
  - Four options: Economy, Premium Economy, Business Class, First Class.
  - Each option shows a radio button, an icon (from `GT_ICONS`), and a list of benefits.
  - Benefits to include:
    - Economy: Standard seat, 15 kg check-in, Meals for purchase.
    - Premium Economy: Wider seat, extra legroom, 25 kg baggage, Priority boarding.
    - Business: Flat-bed seat, Lounge access, 35 kg baggage, Fast-track security.
    - First: Private suite, Lounge & spa, 40 kg baggage, Chauffeur service.
  - Follow draft-on-open / commit-on-Apply pattern: use `let draftClass = cabinClass;` and update `cabinClass` only on `.tp-apply` click.
  - Update `#classLabel` and `#classHint` on Apply.

### 4. Search Submission — `assets/js/widget.js`
- Update `submit()` (line 351) to use `cabin: cabinClass` instead of reading the hidden legacy select.

### 5. Layout and Styling — `assets/css/style.css`
- Update `.fgrid` and `.fgrid.oneway` (lines 71-72) to accommodate the extra field (6 columns for round-trip, 5 for one-way).
- Add cursor style for `#classField`.
- Add styles for the class picker: card layout, radio styling, perk list, and selected state.

## Verification
1. Open flights search on homepage.
2. Confirm two separate fields for "Travellers" and "Class".
3. Click "Class", select "Business Class", click "Apply". Confirm `#classLabel` updates.
4. Click "Search" and verify the URL contains `cabin=Business`.
5. Verify on the results page that the cabin class is correctly displayed.
6. Check mobile layout (≤640px) to ensure the 2-column grid tracks still look correct with the extra field.
7. Verify that switching trip types (One Way / Round Trip / Multi City) correctly handles the new field visibility.
