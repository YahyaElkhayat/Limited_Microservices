# Design Guidelines: Smart Pop-Up Retail Shop

## Design Approach

**Customer-facing Shop**: Modern e-commerce aesthetic inspired by limited-edition drops (Supreme, Nike SNKRS, Shopify stores)
**Monitoring Dashboard**: Material Design system for clear data visualization and professional admin interface

## Typography

**Shop Interface**:
- Headlines: Inter Bold, 32-40px for product names, 48-56px for hero
- Body: Inter Regular, 16px for descriptions, 14px for metadata
- Buttons/CTAs: Inter SemiBold, 14-16px uppercase tracking-wide

**Dashboard Interface**:
- Headers: Roboto Medium, 24-32px
- Metrics: Roboto Mono Bold, 28-36px for key numbers
- Labels: Roboto Regular, 14px
- Data tables: Roboto Regular, 13px

## Layout System

Use Tailwind spacing units: **2, 4, 6, 8, 12, 16** consistently across both interfaces

**Shop**: 
- Container: max-w-7xl
- Product grid: 2-3 columns desktop, 1 column mobile
- Section padding: py-16 desktop, py-8 mobile

**Dashboard**:
- Full-width layout with sidebar navigation
- Metrics cards in 2-4 column grid
- Charts and tables span full content width

## Component Library

### Shop Interface

**Hero Section**:
- Full-width banner showcasing limited-edition product drop
- Large hero image of featured product with dramatic lighting
- Overlay: Semi-transparent blur effect backdrop
- CTA button with blur background
- Countdown timer for drop urgency
- "Limited Stock Available" badge

**Product Cards**:
- Square product image (1:1 ratio)
- Product name and edition number
- Price (large, bold)
- Stock indicator (e.g., "Only 3 left")
- Quick "Add to Cart" button
- Hover: Subtle scale transform

**Navigation**:
- Sticky top bar
- Logo left, cart icon right with item count badge
- User account menu dropdown

**Cart/Checkout**:
- Slide-out panel from right
- Line items with thumbnail, quantity controls
- Running total with tax/shipping
- Prominent checkout button

### Dashboard Interface

**Sidebar Navigation**:
- Fixed left sidebar (w-64)
- Service icons with labels
- Active state indicator

**Metrics Cards**:
- Elevated cards with service-specific metrics
- Icon + label + large number display
- Trend indicator (up/down arrow with percentage)
- Timestamp of last update

**Charts**:
- Line charts for time-series (orders over time)
- Bar charts for comparisons (service latency)
- Donut charts for proportions (payment success rate)
- Real-time updates with smooth transitions

**Service Status Indicators**:
- Pill-shaped badges: "Healthy" (green), "Degraded" (yellow), "Down" (red)
- Response time indicators
- Request count per minute

**Data Tables**:
- Alternating row backgrounds
- Sortable column headers
- Pagination controls
- Action buttons (view details, retry)

## Images

**Hero Section**: High-quality lifestyle product photography showing limited-edition items in aspirational context (e.g., sneakers in studio lighting, tech gadgets in minimalist setting). Full-width, 60vh height on desktop.

**Product Grid**: Clean white-background product shots, square format, consistent lighting and angles across all items.

**Empty States**: Illustrative graphics for empty cart, no orders yet (friendly, minimal line art style).

## Animations

**Shop**: Minimal and purposeful only
- Product card hover: scale(1.02) + subtle shadow
- Add to cart: Brief success checkmark animation
- Cart slide-in: Smooth 300ms ease-out

**Dashboard**: Data-focused
- Metric number count-up on load
- Chart data smooth transitions (500ms)
- Status badge pulse for critical alerts

## Accessibility

- Ensure 4.5:1 contrast ratio for all text
- Focus indicators on all interactive elements
- ARIA labels for metrics and status indicators
- Keyboard navigation for cart and checkout flow