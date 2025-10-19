# Amazon Keyword Rank Tracker - Design Guidelines

## Design Approach
**System-Based Approach**: Material Design principles adapted for data-rich analytics dashboard. This utility-focused application prioritizes clarity, efficiency, and professional data presentation over decorative elements.

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Primary: 220 90% 56% (Professional blue for trust and analytics)
- Primary Variant: 220 90% 48% (Deeper blue for hover states)
- Surface: 0 0% 100% (White backgrounds)
- Surface Variant: 220 14% 96% (Light gray for cards/sections)
- Border: 220 13% 91% (Subtle borders for tables/cards)
- Text Primary: 220 9% 15% (Near-black)
- Text Secondary: 220 9% 46% (Muted gray)
- Success: 142 76% 36% (Positive rank movement)
- Warning: 38 92% 50% (Neutral/minor changes)
- Error: 0 84% 60% (Negative rank movement/alerts)

**Dark Mode:**
- Primary: 220 90% 62% (Brighter blue for dark backgrounds)
- Surface: 220 13% 9% (Dark gray base)
- Surface Variant: 220 13% 13% (Elevated surfaces)
- Border: 220 13% 20% (Visible borders)
- Text Primary: 220 9% 98% (Near-white)
- Text Secondary: 220 9% 65% (Muted text)

### B. Typography
- **Font Family**: Inter (Google Fonts) - exceptional readability for data-dense interfaces
- **Headings**: 
  - H1: text-3xl font-bold (Dashboard titles)
  - H2: text-2xl font-semibold (Section headers)
  - H3: text-xl font-semibold (Card titles)
- **Body**: text-base font-normal (General content)
- **Data/Metrics**: text-sm font-medium tabular-nums (Tables, numbers)
- **Labels**: text-xs font-medium uppercase tracking-wide (Form labels)

### C. Layout System
**Spacing Units**: Consistent use of Tailwind units 2, 4, 6, 8, 12, 16 for vertical/horizontal rhythm
- Component padding: p-6 (cards), p-4 (smaller containers)
- Section spacing: space-y-8 (major sections), space-y-4 (related items)
- Grid gaps: gap-6 (dashboard cards), gap-4 (form elements)

**Container Strategy**:
- Max width: max-w-7xl mx-auto (main dashboard)
- Sidebar width: w-64 (navigation if needed)
- Full-width tables with horizontal scroll on mobile

### D. Component Library

**Dashboard Layout:**
- Top navigation bar with app title, user menu, theme toggle
- Main content area with responsive grid (grid-cols-1 lg:grid-cols-3)
- Summary metrics cards (3-4 across) showing total tracked keywords, products, average rank
- Primary data table with sticky header for keyword tracking list

**Input Components:**
- **Keyword Entry Form**: Clean card with labeled inputs for ASIN, keyword, check frequency
- Text inputs with clear labels, helper text, validation states
- Action buttons: Primary (Add Keyword), Secondary (Cancel/Clear)
- Multi-select for bulk operations

**Data Display:**
- **Tracking Table**: Striped rows, sortable columns (Keyword, ASIN, Current Rank, Previous Rank, Change, Last Updated)
- Rank change indicators: Up arrow (green), down arrow (red), neutral (gray) with numerical delta
- Inline actions: Edit icon, Delete icon, View history icon
- Pagination controls at bottom

**Visualizations:**
- **Rank History Chart**: Line chart with time on X-axis, rank on Y-axis (inverted - rank 1 at top)
- Multiple keywords as different colored lines
- Tooltip on hover showing exact rank and date
- Time range selector (7 days, 30 days, 90 days, All time)

**Status Indicators:**
- Loading states: Skeleton loaders for table rows
- Empty states: Friendly illustration with "Add your first keyword" CTA
- Error states: Alert banners with retry option

**Modal Dialogs:**
- Edit keyword modal: Form overlay with blur backdrop
- Delete confirmation: Simple confirm/cancel dialog
- Rank history detail: Larger modal with expanded chart

### E. Interactions & Micro-animations
- Smooth transitions on hover states (transition-colors duration-200)
- Row highlight on table hover (subtle background change)
- Button press states with slight scale (active:scale-95)
- Chart data point pulse on hover
- NO elaborate page transitions or decorative animations

## Page Structure

**Dashboard View:**
1. **Header Section** (h-16): Logo/title left, quick actions/user menu right
2. **Metrics Overview** (py-8): 4-card grid showing key stats with icons
3. **Primary Actions Bar** (py-4): "Add Keyword" button, filters dropdown, search input
4. **Data Table Section**: Full-width table with all tracking data
5. **Chart Section** (collapsible): Rank trends visualization below table

**No Hero Image**: This is a dashboard application - focus on immediate data access, not marketing visuals.

## Visual Hierarchy
- **Emphasis on data**: Large, clear numbers for ranks and changes
- **Color-coded status**: Immediate visual feedback through green/red indicators
- **Card elevation**: Subtle shadows (shadow-sm) to separate content sections
- **Whitespace**: Generous padding in cards (p-6) prevents visual crowding

## Responsive Behavior
- **Desktop (lg:)**: Multi-column layout, expanded table view
- **Tablet (md:)**: Stacked metrics, full-width table with horizontal scroll
- **Mobile**: Single column, card-based layout, compact table with essential columns only