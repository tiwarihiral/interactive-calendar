# Interactive Wall Calendar

I built this project for a frontend challenge where the goal was to take a static wall-calendar style reference and turn it into a real, interactive, responsive experience.

The focus was:

- strong visual design (so it still feels like a wall calendar),
- practical interaction (date range + notes + events),
- and clean frontend-only implementation (no backend, no API).

## What this calendar can do

### 1. Date selection (single date + range)

- Click once to select a date.
- Click a second date to create a range.
- Start date and end date use the same strong color.
- In-between dates use a separate lighter shade.
- "Today" is highlighted dynamically based on the current real date.

### 2. Notes

- **Monthly memo** for general notes in that month.
- **Selected date/range memo**:
  - works for a single date or a full range,
  - saved against that exact selection,
  - shown again when you reselect it.
- Saved notes are listed and clickable, so you can jump back to any saved selection quickly.

### 3. Events and reminders

- Add an event title for a specific day in the month.
- Optional reminder toggle per event.
- Event days are visually marked in the calendar.
- Reminder banner appears for events that are due today.
- Events can be removed, and reminder state updates correctly.

### 4. Holidays

- Important national holidays are marked in the calendar.
- Holiday legend is visible in the layout for quick reference.

### 5. Theme and animation polish

- Auto and manual themes (`Auto`, `Ocean`, `Sunset`, `Forest`, `Plum`).
- Theme colors affect key UI accents.
- Month navigation includes smooth transition animation with a page-flip feel.
- Includes reduced-motion fallback for accessibility.

### 6. Personalized month photos

- Each month has a default hero image.
- User can upload a custom image for any month.
- Can revert that month back to the default image.

### 7. Responsive layout

- Desktop: split layout (notes panel + calendar area).
- Mobile: stacked, touch-friendly layout.
- Lower area is intentionally used for useful cards (holidays/events), avoiding empty dead space.

## Data persistence

Everything is saved in `localStorage` (frontend-only):

- month notes
- selection-based notes
- event/reminder data
- last selected dates
- custom month photos

No backend/database is used in this project.

## Tech stack

- Next.js (App Router)
- React + TypeScript
- CSS Modules
- `date-fns`
- `clsx`

## Run locally

```bash
npm install
npm run dev
```

Open: [http://localhost:3000](http://localhost:3000)

## Production build

```bash
npm run build
npm run start
```

## Project structure

- `app/page.tsx` - renders the calendar page
- `app/layout.tsx` - root layout/meta
- `app/globals.css` - global styles
- `components/WallCalendar.tsx` - core logic + UI rendering
- `components/WallCalendar.module.css` - component styling + responsive behavior

## Why this approach

I kept everything in a single main component because:

- state is tightly connected (range, notes, events, month navigation, theming),
- this made iteration faster during challenge development,
- and it still stays readable with clear sections and helper functions.

If this were expanded into a larger production feature, I would split it into smaller components/hooks (calendar grid, notes panel, events panel, theme controls, and storage hooks).
