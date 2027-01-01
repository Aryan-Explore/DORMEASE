# DormEase

**Hostel life, finally in order.**

DormEase is a frontend webpage for hostel living — presenting the five things every hostel runs on, in one calm, considered page: food, maintenance, laundry, attendance and announcements, for the students who live there and the wardens who run it.

## What the page covers

- **Six modules** — Food, Maintenance, Laundry, Attendance & Leave, Announcements, and the Warden Control Room, each with a clear promise.
- **Inside DormEase** — an interactive student/warden toggle showing the same hostel from both points of view.
- **The mess, this week** — a day-by-day menu explorer for the full week.
- **For students / For wardens** — the case for each audience, in their own language.
- **How it works** — a maintenance request from “the tap is leaking” to resolved, in three steps.
- **Questions** — the practical things people ask first, answered plainly.

## Design

Warm ivory and near-black, one terracotta accent, editorial display type against quiet body text, pill buttons and large rounded panels. No gradients, no glass, no decorative noise — the confidence comes from scale, spacing and restraint. Fully responsive, with a mobile-first layout and reduced-motion support.

## Tech

- React 19 + TypeScript
- Vite 6
- Tailwind CSS 4
- Lucide icons

Frontend only — no server, no database, no environment variables. It builds to a static page that can be hosted anywhere.

## Run it

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Structure

```
src/
  App.tsx                 Page entry
  index.css               Design tokens and shared styles
  components/
    Landing.tsx           The DormEase webpage
    ui.tsx                Logo and shared marks
public/
  favicon.svg
```
