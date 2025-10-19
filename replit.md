# Amazon Keyword Rank Tracker

## Overview
A professional web application for tracking Amazon product keyword rankings. Monitor where your products appear in Amazon search results, track rank changes over time, and visualize historical trends with beautiful charts.

## Purpose
Help Amazon sellers and marketers monitor their product visibility by tracking keyword rankings, identifying improvements or declines, and making data-driven decisions to optimize their Amazon SEO strategy.

## Current State
**MVP Complete**: Fully functional Amazon Keyword Rank Tracker
- ✅ Complete data schema with TypeScript types
- ✅ All React components with professional, polished design
- ✅ Backend API with in-memory storage
- ✅ Amazon scraping with development mode fallback
- ✅ Theme system (light/dark mode)
- ✅ Responsive design across all breakpoints
- ✅ Complete integration with error handling
- ✅ Comprehensive end-to-end testing passed

**Status**: Ready for use and deployment

## Recent Changes (October 19, 2025)

### Frontend (Complete)
- Defined complete data models: Keywords, RankHistory with TypeScript types
- Configured design tokens in index.html (Inter font, SEO meta tags)
- Built all components with exceptional visual quality:
  - Dashboard page with metrics overview
  - Stats cards showing total keywords, average rank, improvements, declines
  - Keyword tracking table with sortable columns and hover states
  - Add keyword dialog with form validation
  - Rank indicator badges with visual feedback (up/down/neutral)
  - Rank history chart using Recharts with inverted Y-axis
  - Theme toggle for dark/light mode
  - Empty states and loading skeletons
  - Search functionality for filtering keywords

### Backend (Complete)
- Implemented complete storage interface (MemStorage)
- Created all API endpoints with proper error handling
- Built Amazon scraper with Cheerio
- Added development mode fallback (mock data when scraping fails)
- Integrated rank history tracking

### Integration & Testing (Complete)
- Connected all components to backend APIs
- Implemented React Query with proper cache invalidation
- Added comprehensive error handling and loading states
- Passed all end-to-end tests
- Verified complete user journeys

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

### MVP Features (All Complete)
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

### API Endpoints (Implemented)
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

## Implementation Notes

### Development Mode
- When `NODE_ENV=development`, the app uses mock data if Amazon scraping fails
- Mock ranks are generated (1-100) with realistic variation
- This allows testing without actual Amazon access
- In production, only real scraped data would be used

### Amazon Scraping
- Uses Cheerio to parse Amazon search results
- Searches for product by ASIN in search results
- Extracts rank position and product title
- May be blocked by Amazon's anti-scraping measures (hence dev mode fallback)

### Data Persistence
- Currently uses in-memory storage (MemStorage)
- Data resets on server restart
- To add persistence, implement PostgreSQL storage and update storage interface

## Next Steps for Production
1. Add PostgreSQL database for persistent storage
2. Implement scheduled rank checking (cron jobs)
3. Add email notifications for rank changes
4. Implement user authentication
5. Add rate limiting for API endpoints
6. Consider proxy rotation for Amazon scraping
7. Deploy to production with environment variables
