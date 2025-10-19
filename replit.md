# Amazon Keyword Rank Tracker

## Overview
A professional web application for tracking Amazon product keyword rankings. Monitor where your products appear in Amazon search results, track rank changes over time, and visualize historical trends with beautiful charts.

## Purpose
Help Amazon sellers and marketers monitor their product visibility by tracking keyword rankings, identifying improvements or declines, and making data-driven decisions to optimize their Amazon SEO strategy.

## Current State
**Phase 1 Complete**: Frontend architecture and all components built with exceptional visual quality
- Complete data schema defined for keywords and rank history
- All React components implemented with professional design
- Theme system (light/dark mode) fully functional
- Responsive design across all breakpoints
- Beautiful loading states, empty states, and error handling UI

**Next Phase**: Backend implementation and integration

## Recent Changes (October 19, 2025)
- Defined complete data models: Keywords, RankHistory with TypeScript types
- Configured design tokens in index.html (Inter font, SEO meta tags)
- Built all frontend components:
  - Dashboard page with metrics overview
  - Stats cards showing total keywords, average rank, improvements, declines
  - Keyword tracking table with sortable columns
  - Add keyword dialog with form validation
  - Rank indicator badges with visual feedback
  - Rank history chart using Recharts
  - Theme toggle for dark/light mode
  - Empty states and loading skeletons
  - Search functionality for filtering keywords

## Architecture

### Frontend Stack
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with Shadcn UI components
- **Data Fetching**: TanStack React Query v5
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for data visualization
- **Theme**: Custom theme provider with dark mode support

### Backend Stack (To be implemented)
- **Server**: Express.js
- **Storage**: In-memory storage (MemStorage)
- **Scraping**: Cheerio for Amazon search result parsing
- **Validation**: Zod schemas for API request validation

### Data Models

#### Keywords
- `id`: Unique identifier (UUID)
- `keyword`: Search term being tracked
- `asin`: Amazon product identifier (B + 9 alphanumeric)
- `productTitle`: Product name from Amazon
- `currentRank`: Latest rank position
- `previousRank`: Prior rank for comparison
- `lastChecked`: Timestamp of last rank check

#### RankHistory
- `id`: Unique identifier (UUID)
- `keywordId`: Reference to tracked keyword
- `rank`: Rank position at check time
- `checkedAt`: Timestamp of rank check

## Project Structure
```
client/src/
  ├── components/
  │   ├── ui/ (Shadcn components)
  │   ├── theme-provider.tsx
  │   ├── theme-toggle.tsx
  │   ├── add-keyword-dialog.tsx
  │   ├── keyword-table.tsx
  │   ├── rank-indicator.tsx
  │   ├── rank-history-chart.tsx
  │   ├── rank-history-dialog.tsx
  │   ├── stats-cards.tsx
  │   ├── empty-state.tsx
  │   └── loading-skeleton.tsx
  ├── pages/
  │   ├── dashboard.tsx
  │   └── not-found.tsx
  └── App.tsx

server/
  ├── routes.ts (API endpoints - to be implemented)
  └── storage.ts (Data persistence - to be implemented)

shared/
  └── schema.ts (Data models and Zod schemas)
```

## Features

### MVP Features (Complete UI, Backend Pending)
1. ✅ **Keyword Management UI**
   - Add new keyword/ASIN combinations
   - View all tracked keywords in table
   - Delete keywords from tracking
   - Search/filter keywords

2. ✅ **Rank Tracking Dashboard**
   - Display current rank for each keyword
   - Show rank change indicators (up/down/neutral)
   - Visual badges for rank movements
   - Last checked timestamps

3. ✅ **Statistics Overview**
   - Total keywords tracked
   - Average rank across products
   - Count of improved rankings
   - Count of declined rankings

4. ✅ **Historical Visualization**
   - Line chart showing rank changes over time
   - Inverted Y-axis (rank 1 at top)
   - Responsive chart with tooltips
   - Time-based X-axis

5. ✅ **User Experience**
   - Light/dark theme toggle
   - Responsive design (mobile, tablet, desktop)
   - Loading skeletons during data fetch
   - Empty states with clear CTAs
   - Form validation with helpful error messages

### API Endpoints (To Implement)
- `GET /api/keywords` - Fetch all tracked keywords
- `POST /api/keywords` - Add new keyword to track
- `DELETE /api/keywords/:id` - Remove keyword from tracking
- `POST /api/keywords/:id/check` - Manually trigger rank check
- `GET /api/rank-history/:keywordId` - Get historical rank data

## Design System

### Colors
- **Primary**: Professional blue (220 90% 56%) for trust and analytics
- **Success**: Green (142 76% 36%) for rank improvements
- **Destructive**: Red (0 84% 60%) for rank declines
- **Chart Colors**: Distinct colors for data visualization

### Typography
- **Font**: Inter for exceptional readability
- **Headings**: Bold, clear hierarchy
- **Data**: Tabular numbers for aligned digits

### Spacing
- Consistent use of Tailwind spacing units (4, 6, 8, 12, 16)
- Card padding: p-6
- Section spacing: space-y-8

### Components
- Shadcn UI components for consistency
- Custom rank indicator badges
- Professional data tables with hover states
- Modal dialogs for detailed views

## User Preferences
- Professional, data-focused design
- Material Design principles adapted for analytics
- Clarity and efficiency prioritized
- Clean, modern interface

## Next Steps
1. Implement backend storage interface for keywords and rank history
2. Create API endpoints for CRUD operations
3. Build Amazon scraping functionality with Cheerio
4. Connect frontend to backend with React Query
5. Add error handling and loading states
6. Test complete user journeys
7. Deploy to production
