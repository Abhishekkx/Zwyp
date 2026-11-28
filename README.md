# Zwyp

A barter website. Post something you no longer use, say what you would take for it, and swap with people in your city. No money involved.

## What it does

- **Explore** items by keyword, category and city, with infinite scroll.
- **Post an item** with up to 5 photos (compressed to WebP in the browser before upload), condition, details, and what you want in return: free text, up to 4 categories, or "open to any offer".
- **Offer a swap** on any item with one of your own listings or something not listed yet, plus a note.
- **Trades**: the owner accepts or declines. Accepting opens a live chat. Each side taps "We swapped" and both items are marked as swapped. Either side can call it off before then.
- **Matches**: items whose owners have what your listings ask for. When they also want what you have, they show up first as two-way matches.
- **Profiles** with photo, city, bio and swap count. Save items with the heart.
- Works from 320px phones up to wide desktops. Phones get a bottom tab bar and sheets, desktops get a top nav and dialogs.

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19, TypeScript, React Router (lazy routes, view transitions) |
| Styling | Tailwind CSS 4, Bricolage Grotesque + Instrument Sans, Phosphor icons |
| Motion | Motion (sheets, tab pill, card loop), native View Transitions between pages |
| Backend | Firebase Auth (email + Google), Cloud Firestore, Cloud Storage |
| Hosting | Vercel (static SPA) |

## Project structure

```
src/
  lib/          firebase init, constants, keyword builder, image compression, formatting
  services/     all Firestore and Storage access (listings, offers, users, storage)
  providers/    auth + profile, live trades, saved items, toasts
  components/
    ui/         buttons, sheet, field, avatar, segmented control, empty state
    layout/     app shell, top bar, mobile tab bar, auth layout, route guard
    listing/    card, gallery, photo picker, offer sheet, category rail, city sheet
    trade/      trade row, status pill
  pages/        one file per route
firestore.rules           security rules for every collection
firestore.indexes.json    composite indexes for every query the app runs
storage.rules             image upload rules
```

## Data model

```
users/{uid}
  name, photoURL, photoPath, city, bio, swapCount, onboarded, createdAt
  saved/{listingId}        createdAt

listings/{listingId}
  ownerId, owner { name, photoURL }
  title, description, category, condition, city
  wants, wantCategories[], openToAnything
  images[] { url, thumbUrl, path, thumbPath }
  keywords[], wantKeywords[]          search and matching tokens
  status: active | swapped
  createdAt, updatedAt

offers/{listingId_fromUid}           one offer per person per item
  listingId, ownerId, fromId, participants[ownerId, fromId]
  listing { id, title, image }       snapshot of the wanted item
  offered { id | null, title, image } a listing of theirs, or free text
  note, owner {…}, from {…}
  status: pending | accepted | declined | withdrawn | cancelled | completed
  doneBy { uid: true }               both must confirm to complete
  readAt { uid: timestamp }          drives unread badges
  lastMessage { text, senderId, at }
  createdAt, updatedAt, updatedBy
  messages/{messageId}               senderId, text, createdAt
```

Storage:

```
listings/{uid}/{listingId}/{id}.webp         full size, max 1600px
listings/{uid}/{listingId}/{id}_thumb.webp   card size, max 560px
avatars/{uid}/{id}.webp                      400px
```

Why it scales:

- Feeds are cursor-paginated queries backed by composite indexes. Nothing loads a whole collection.
- Cards and inboxes read denormalized snapshots (owner name, item title and thumbnail), so a list needs one query and no per-row lookups.
- Offer ids are deterministic (`listingId_uid`), which blocks duplicate offers without a transaction.
- Images are resized on the client and cached for a year, so Storage egress stays low.
- The rules check ownership, field shapes, sizes and every allowed status change. A client cannot accept its own offer, edit someone else's listing, read a chat it is not part of, or upload anything but small WebP images into its own folder.

## Run locally

```bash
npm install
cp .env.example .env.local    # fill in your Firebase web app config
npm run dev
```

Without any config the site shows a setup screen listing the keys it needs.

### Try it without a Firebase project

The emulators run Auth, Firestore and Storage locally with the real security rules. They need Java 11+ on your PATH.

```bash
npm run emulators       # terminal 1
npm run dev:emulators   # terminal 2, uses .env.emulator
```

## Firebase setup

1. Create a project at console.firebase.google.com and add a **Web app**. Copy its config into `.env.local`.
2. **Authentication**: enable *Email/Password* and *Google*. Under *Settings → Authorized domains*, add your Vercel domain.
3. **Firestore**: create a database in production mode.
4. **Storage**: create the default bucket.
5. Deploy the rules and indexes:

```bash
npm i -g firebase-tools
firebase login
firebase use --add                       # pick your project
firebase deploy --only firestore,storage
```

## Deploy to Vercel

1. Import the repository in Vercel. It detects Vite: build `npm run build`, output `dist`.
2. Add the six `VITE_FIREBASE_*` variables under *Settings → Environment Variables*.
3. Deploy, then add the domain to Firebase Auth's authorized domains.

`vercel.json` rewrites every route to `index.html` and caches hashed assets for a year.
