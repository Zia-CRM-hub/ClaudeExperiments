# ACN Job Listings

A small Next.js project to list the latest Accenture job openings for Germany and the Middle East, with an optional live facial expression reader.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the app locally:

```bash
npm run dev
```

3. Open http://localhost:3000

## What it does

- Fetches job listings from Accenture career search data.
- Filters listings for Germany and Middle East.
- Displays job title, location, team, and a link to the posting.
- Provides a live facial expression analyzer page.

## Facial expression reader

- Navigate to `/face`.
- Allow camera permission.
- The page detects facial expression, infers likely intent, and generates a live script suggestion.

## Notes

- The app uses a server API route at `/api/jobs`.
- If the live scraping endpoint fails, the project returns sample placeholder listings.
