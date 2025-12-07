# Competitor Ads Intelligence Agent

Full-stack Next.js application that surfaces live competitor ads from the Facebook Ads Library, distills the angles that drive performance, and auto-generates fresh ad copy inspired by those winning creatives.

## Features
- Search the public Facebook Ads Library by brand, product, or keyword
- Filter by target country and result count (up to 50 items per query)
- Aggregate insights that reveal dominant keywords, tone, CTA patterns, and launch cadence
- One-click generation of remix-ready ad copy with headline, primary text, CTA, and creative direction
- Direct links to the official Ad Library snapshot for compliance and creative review

## Getting Started
```bash
cd agentic
npm install
```

### Environment variables
Create a `.env.local` file in `agentic/` using `.env.example` as a template:
```
FACEBOOK_ACCESS_TOKEN=your_long_lived_token
```
The token must have access to the Facebook Ads Library API.

### Local development
```bash
npm run dev
```
Open `http://localhost:3000` to load the app.

### Production build
```bash
npm run build
npm start
```

## Deployment
This project is optimized for Vercel. Deploy with:
```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-515fb5f4
```

## Tech Stack
- Next.js 16 (App Router, TypeScript)
- Tailwind CSS 4 (via `@tailwindcss/postcss`)
- Edge-ready API route for Facebook Ads Library queries

## Notes
- Requests without `FACEBOOK_ACCESS_TOKEN` return a descriptive error.
- Facebook rate limits requests; cache is set to revalidate every 60 seconds server-side.
- Generated ad copy is rule-based to avoid external LLM dependencies and can be customized in `src/lib/adSynthesis.ts`.
