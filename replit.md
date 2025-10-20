# Amazon Keyword Rank Tracker

## Overview
This project is a professional web application designed for Amazon sellers and marketers to track their product's keyword rankings. It enables users to monitor product visibility in Amazon search results, track rank changes over time, and visualize historical trends. The application aims to facilitate data-driven decisions for optimizing Amazon SEO strategies.

## User Preferences
- Professional, data-focused design
- Material Design principles adapted for analytics
- Clarity and efficiency prioritized
- Clean, modern interface

## System Architecture
The application is built with a React 18 frontend (TypeScript, Wouter, Tailwind CSS, Shadcn UI, TanStack React Query, React Hook Form, Zod, Recharts) and an Express.js backend (PostgreSQL, Drizzle ORM, Zod, node-cron).

## Development Mode Behavior
**Important**: Playwright requires production deployment (missing browser dependencies in Replit dev environment).

**In Development Mode:**
- Amazon scraping returns 503 errors (rate limiting)
- System automatically generates **mock data** with:
  - Product titles: "Sample Product for {ASIN}"
  - Ranks: Small random variations from previous rank (±5 positions)
  - Simulates realistic rank fluctuations for UI testing

**In Production Mode:**
- Uses real Playwright-based scraping
- Returns actual Amazon search rankings
- Filters sponsored ads and hidden elements
- Provides accurate position + page number

**To verify real data:** Check for "Sample Product" labels in the dashboard. If present, the app is using mock data (development mode).

**UI/UX Decisions:**
- **Color Scheme**: Professional blue as primary, green for success, red for destructive actions.
- **Typography**: Inter font for readability, bold headings, tabular numbers.
- **Components**: Utilizes Shadcn UI components, custom rank indicator badges, professional data tables, and modal dialogs.
- **Design Principles**: Prioritizes a clean, modern, and responsive design with light/dark theme support, loading skeletons, and empty states.

**Technical Implementations:**
- **Data Models**: `Keywords`, `Products`, and `RankHistory` are defined with TypeScript, establishing a one-to-many relationship from Keywords to Products, and Products to RankHistory.
- **Data Persistence**: PostgreSQL with Drizzle ORM for robust data storage and relational integrity, including cascade deletes.
- **Amazon Scraping**: Dual-mode system:
  - Cheerio-based scraper for basic rank checks with development mode fallback
  - Playwright browser automation (server/services/rankChecker.ts) for production-grade accuracy
  - Supports both Books (`i=stripbooks`) and Kindle Store (`i=digital-text`) departments
  - **Advanced filtering**: Excludes sponsored ads (badge + text scan), hidden elements (aria-hidden), empty ASINs
  - Handles lazy loading with automatic scrolling (6 iterations, 500ms delay)
  - Returns position + page number for accurate rank tracking
  - Correct position math: only counts visible organic results across all pages
- **Advanced Rank API**: POST /api/rank endpoint with department selection, marketplace support, and debug endpoint (/api/debug/serp)
- **Automated Rank Checking**: `node-cron` schedules daily rank checks at 2:00 AM, with a manual trigger option. Batch processing handles all keywords/products.
- **Bulk Operations**: Supports bulk import of keywords and ASINs via text paste or CSV upload with client-side parsing and validation.
- **Competitor Comparison**: Database schema supports tracking multiple ASINs per keyword, allowing side-by-side comparison of product rankings within the UI.

**Feature Specifications:**
- **Keyword Management**: Add, view, delete, and search keyword/ASIN combinations.
- **Rank Tracking Dashboard**: Displays current rank, change indicators, and last checked timestamps.
- **Statistics Overview**: Provides total keywords, average rank, improved/declined rankings.
- **Historical Visualization**: Line charts with inverted Y-axis for rank changes over time.
- **User Experience**: Responsive design, light/dark theme, loading states, form validation, and toast notifications.

## External Dependencies
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **Frontend Libraries**: React, Wouter, Tailwind CSS, Shadcn UI, TanStack React Query, React Hook Form, Zod, Recharts
- **Backend Libraries**: Express.js, Cheerio, node-cron, Playwright