# 📅 Journal Calendar

A scrollable infinite calendar built with **React + TypeScript** that displays journal entries on their respective dates. Includes a modal to view details.

---

## Run Locally

```bash
# Clone repo
git clone https://github.com/shikhasoumya1612/quinn-calendar
cd quinn-calendar

# Install dependencies
npm install


# Start dev server
npm run dev

```

## Features & Design

- **Initial Load** → Generates the current month calendar padded to full weeks (Sunday → Saturday).  
- **Downward Scroll** → Loads the next month when near the bottom (within 50px).  
- **Upward Scroll** → Adds one week at a time when reaching the top.  
- **Gestures** → Supports mouse wheel (desktop) & touch swipe (mobile) for smooth infinite scrolling.  
- **Visible Month Banner** → Always shows the currently visible month at the top.  
- **Journal Entries** → Dates with entries display a marker; clicking opens a modal.  

---

## Assumptions

- Journals are matched to dates via a `journalData` array.  
- Date format used for matching: **`dd/mm/yyyy` (en-GB locale)**.  

---

## Tech Stack

- **React + TypeScript**  
- **CSS Grid** for layout  
- **Local state & refs** for scroll handling  
