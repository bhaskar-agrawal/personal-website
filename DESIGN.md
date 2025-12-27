# Personal Website - High Level Design

## Overview

Minimalistic personal website with four sections:
- **Portfolio**: Projects organized by year
- **Resume**: Experience, education, skills
- **Blog**: Posts with year/month filtering
- **Connect**: Social links (Instagram, LinkedIn, X)

## Tech Stack

- **Next.js 14** (App Router) - File-based routing, SSR
- **Tailwind CSS** - Minimal styling
- **TypeScript** - Type-safe data files
- **Static Data Files** - No database needed

## Site Structure

```
Home (/)
├── Portfolio (/portfolio)
├── Resume (/resume)
├── Blog (/blog)
│   └── Post (/blog/[id])
└── Connect (/connect)
```

## Pages & Data

### Home (/)
- Name/title header
- Brief intro
- 4 cards linking to sections

### Portfolio (/portfolio)
**Data**: `data/projects.ts`
```typescript
Project { id, title, description, technologies[], link?, github?, year }
```
- Projects grouped by year (newest first)
- Shows: title, description, tech tags, links

### Resume (/resume)
**Data**: `data/resume.ts`
```typescript
ResumeData { name, contact, summary, experience[], education[], skills[] }
```
- Contact info, summary, experience, education, skills

### Blog (/blog)
**Data**: `data/blog.ts`
```typescript
BlogPost { id, title, excerpt, content, date, year, month, monthName }
```
- Filter by year → then by month
- List shows: title, date, excerpt
- Click to view full post with markdown support

### Connect (/connect)
**Data**: `data/social.ts`
```typescript
SocialLinks { instagram?, linkedin?, x?, email? }
```
- Social links as cards/buttons
- Opens in new tabs

## File Structure

```
components/
└── Navigation.tsx

app/
├── layout.tsx
├── page.tsx (Home)
├── portfolio/page.tsx
├── resume/page.tsx
├── blog/
│   ├── page.tsx
│   └── [id]/page.tsx
└── connect/page.tsx

data/
├── projects.ts
├── resume.ts
├── blog.ts
└── social.ts
```

## Key Design Decisions

- **Static Data Files**: Simple, version-controlled, fast, easy to migrate later
- **Client-Side Blog Filtering**: Instant, no server requests needed
- **Minimal Design**: Content-focused, fast, accessible

## Content Management

Edit TypeScript files directly:
- `data/projects.ts` - Add projects
- `data/blog.ts` - Add posts (with date/year/month)
- `data/resume.ts` - Update resume
- `data/social.ts` - Update social links

Save and rebuild to see changes.
