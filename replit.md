# Amazon Keyword Rank Tracker

## Overview
A professional web application for tracking Amazon product keyword rankings. Monitor where your products appear in Amazon search results, track rank changes over time, and visualize historical trends with beautiful charts.

## Purpose
Help Amazon sellers and marketers monitor their product visibility by tracking keyword rankings, identifying improvements or declines, and making data-driven decisions to optimize their Amazon SEO strategy.

## Current State
**Production Ready**: Fully functional Amazon Keyword Rank Tracker with Competitor Comparison
- ✅ Complete data schema with TypeScript types
- ✅ All React components with professional, polished design
- ✅ PostgreSQL database with persistent storage
- ✅ Competitor comparison: track multiple ASINs per keyword
- ✅ Expandable keyword rows showing all products
- ✅ Automated daily rank checking (scheduled at 2 AM)
- ✅ Manual "Check All Ranks" trigger button
- ✅ Amazon scraping with development mode fallback
- ✅ Theme system (light/dark mode)
- ✅ Responsive design across all breakpoints
- ✅ Complete integration with error handling
- ✅ Comprehensive end-to-end testing passed

**Status**: Production ready with competitor comparison and automated rank tracking

## Recent Changes (October 19, 2025)

### Phase 1: MVP Development (Complete)
**Frontend:**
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

**Backend:**
- Implemented complete storage interface
- Created all API endpoints with proper error handling
- Built Amazon scraper with Cheerio
- Added development mode fallback (mock data when scraping fails)
- Integrated rank history tracking

**Integration & Testing:**
- Connected all components to backend APIs
- Implemented React Query with proper cache invalidation
- Added comprehensive error handling and loading states
- Passed all end-to-end tests
- Verified complete user journeys

### Phase 2: Database & Automation (Complete)
**Database Persistence:**
- Migrated from in-memory storage to PostgreSQL with Drizzle ORM
- Added database relations with cascade delete for rank history
- Implemented DatabaseStorage class replacing MemStorage
- All data now persists across server restarts
- Tested database operations with end-to-end tests

**Automated Rank Checking:**
- Implemented node-cron scheduled jobs for daily rank checks
- Scheduler runs daily at 2:00 AM automatically
- Added manual trigger API endpoint: POST /api/check-all-ranks
- Built "Check All Ranks Now" button in dashboard UI
- Shows loading state with spinning icon during checks
- Toast notifications for success/failure with statistics
- Batch processes all keywords with error handling
- Development mode fallback for testing without Amazon access

### Phase 3: Bulk Import (Complete)
**Bulk Import Dialog:**
- Created BulkImportDialog component with tabbed interface
- Two import methods: Text Paste and CSV Upload
- Text paste: comma-separated format (keyword, ASIN per line)
- CSV upload: drag-and-drop file upload with header detection
- Client-side parsing with FileReader API
- Real-time validation with helpful error messages

**Backend Bulk Processing:**
- POST /api/keywords/bulk endpoint for batch inserts
- Validates each keyword independently
- Returns success/failure counts with error details
- Continues processing remaining keywords even if some fail
- Toast notifications show detailed import results

### Phase 4: Competitor Comparison (Complete)
**Database Schema Restructure:**
- Separated keywords and products into distinct tables
- One-to-many relationship: one keyword can have multiple products
- Each product tracked independently with its own rank history
- Cascade delete: deleting keyword removes all associated products

**UI Enhancements:**
- Expandable keyword rows with chevron icons
- Product count badges on keyword rows
- Individual product management (view history, check rank, delete)
- Keyword-level actions (delete all products at once)
- Updated Add Keyword dialog to accept multiple ASINs (one per line)

**Backend Updates:**
- Updated all API endpoints to support new schema
- Modified scraper to handle products within keywords
- Scheduler now checks all products for each keyword
- Separate delete endpoints for keywords vs. products
- Individual rank checking per product

## Architecture

### Frontend Stack
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with Shadcn UI components
- **Data Fetching**: TanStack React Query v5
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for data visualization
- **Theme**: Custom theme provider with dark mode support

### Backend Stack
- **Server**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **Storage**: DatabaseStorage with persistent data
- **Scraping**: Cheerio for Amazon search result parsing
- **Validation**: Zod schemas for API request validation
- **Scheduling**: node-cron for automated rank checks

### Data Models

#### Keywords
- `id`: Unique identifier (UUID)
- `keyword`: Search term being tracked
- Relationship: One keyword → Many products

#### Products
- `id`: Unique identifier (UUID)
- `keywordId`: Reference to parent keyword (foreign key)
- `asin`: Amazon product identifier (B + 9 alphanumeric)
- `productTitle`: Product name from Amazon
- `currentRank`: Latest rank position
- `previousRank`: Prior rank for comparison
- `lastChecked`: Timestamp of last rank check
- Relationship: One product → Many rank history entries

#### RankHistory
- `id`: Unique identifier (UUID)
- `productId`: Reference to tracked product (foreign key)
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
  │   ├── bulk-import-dialog.tsx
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
  ├── routes.ts (API endpoints)
  ├── storage.ts (Database persistence)
  ├── scraper.ts (Amazon rank scraper)
  ├── scheduler.ts (Automated rank checking)
  ├── db.ts (Database connection)
  └── index.ts (Server initialization)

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
   - Toast notifications for actions

6. ✅ **Automated Rank Checking**
   - Daily scheduled rank checks at 2:00 AM
   - "Check All Ranks Now" button for manual triggers
   - Loading state with spinning icon during checks
   - Success/failure toast notifications with statistics
   - Batch processing with error handling per keyword

7. ✅ **Bulk Import**
   - Import multiple keywords at once via text paste or CSV upload
   - Text format: "keyword, ASIN" (one per line)
   - CSV format: Headers optional, keyword and ASIN columns
   - Validation with detailed error reporting
   - Automatic header detection for CSV files

8. ✅ **Competitor Comparison**
   - Track multiple ASINs (products) for the same keyword
   - Side-by-side comparison of how different products rank
   - Expandable keyword rows showing all tracked products
   - Individual product management (check rank, view history, delete)
   - Product count badges on keyword rows
   - Aggregate statistics across all products

### API Endpoints
- `GET /api/keywords` - Fetch all tracked keywords with products
- `POST /api/keywords` - Add new keyword with multiple ASINs (body: `{ keyword, asins: [] }`)
- `POST /api/keywords/bulk` - Bulk import keywords (array of keyword/ASIN pairs)
- `DELETE /api/keywords/:id` - Remove keyword and all products (cascade delete)
- `DELETE /api/products/:id` - Remove individual product from tracking
- `POST /api/products/:id/check` - Manually trigger rank check for single product
- `GET /api/rank-history/:productId` - Get historical rank data for product
- `POST /api/check-all-ranks` - Trigger rank check for all products (returns statistics)
- `GET /api/keywords/:id` - Get single keyword by ID with products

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
- PostgreSQL database with Drizzle ORM
- DatabaseStorage implementation with full CRUD operations
- Relations with cascade delete (deleting keyword removes rank history)
- Data persists across server restarts
- Database migrations via `npm run db:push`

### Automated Rank Checking
- **Scheduler**: node-cron running daily at 2:00 AM
- **Job Function**: `runRankCheckJob()` in server/scheduler.ts
- **Process**: Iterates all keywords and products, scrapes ranks, updates database, creates history
- **Manual Trigger**: POST /api/check-all-ranks endpoint
- **UI Button**: "Check All Ranks Now" with loading state and toast notifications
- **Error Handling**: Per-product try/catch, returns success/failure counts
- **Development Mode**: Mock rank generation when scraping fails

### Competitor Comparison
- **Database Structure**: Keywords table → Products table → Rank History table
- **One-to-Many**: Each keyword can have multiple products (ASINs)
- **Expandable UI**: Click chevron to show/hide products under each keyword
- **Individual Actions**: Check rank, view history, or delete per product
- **Bulk Actions**: Delete keyword removes all associated products
- **Add Multiple ASINs**: Enter ASINs one per line in the Add Keyword dialog
- **Aggregate Stats**: Dashboard shows statistics across all products

## Completed Production Features
1. ✅ PostgreSQL database for persistent storage
2. ✅ Scheduled rank checking (cron jobs daily at 2 AM)
3. ✅ Manual rank check trigger with UI button
4. ✅ Bulk import (text paste and CSV upload)
5. ✅ Competitor comparison (multiple ASINs per keyword)

## Future Enhancements
1. Email notifications for rank changes
2. User authentication and multi-user support
3. Rate limiting for API endpoints
4. Proxy rotation for Amazon scraping
5. CSV/PDF export functionality (import done, export next)
6. Customizable notification thresholds
7. Weekly/monthly rank reports
8. Advanced filtering and sorting options
9. Keyword grouping and tagging
