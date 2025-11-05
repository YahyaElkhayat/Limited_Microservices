# Smart Pop-Up Retail Shop

## Overview

A microservices-based e-commerce platform for limited-edition product drops, featuring a modern customer-facing storefront and a real-time monitoring dashboard. The application uses a React frontend with Express backend, implementing a service-oriented architecture with separate services for users, orders, inventory, and payments.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript via Vite for fast development and optimized production builds
- Single-page application with client-side routing using Wouter
- TanStack Query (React Query) for server state management with automatic refetching and caching

**UI Component System**
- shadcn/ui component library built on Radix UI primitives (New York style variant)
- Tailwind CSS for styling with custom design tokens
- Dual design system approach:
  - **Shop Interface**: Modern e-commerce aesthetic inspired by limited-edition drops (Supreme, Nike SNKRS)
  - **Dashboard Interface**: Material Design for professional admin monitoring

**Styling Strategy**
- CSS custom properties for theming with light/dark mode support
- Consistent spacing system using Tailwind units (2, 4, 6, 8, 12, 16)
- Custom color system with HSL-based tokens for semantic colors (primary, secondary, destructive, muted, accent)
- Typography: Inter for shop, Roboto/Roboto Mono for dashboard

### Backend Architecture

**Microservices Pattern**
- Express.js main server acts as API gateway (port 3000)
- Four independent microservices running on separate ports:
  - User Service (port 3001): Authentication, user management
  - Order Service (port 3002): Order creation, status updates
  - Inventory Service (port 3003): Stock checking, inventory updates
  - Payment Service (port 3004): Payment processing with simulated 90% success rate

**Service Communication**
- RESTful HTTP APIs between services
- Main server proxies client requests to appropriate microservices
- Error handling with graceful fallbacks for service communication failures

**Data Layer**
- Drizzle ORM for type-safe database operations
- PostgreSQL dialect configuration (via Neon serverless driver)
- In-memory storage implementation for development (storage.ts)
- Schema defined with proper TypeScript types and Zod validation

**Monitoring & Observability**
- Prometheus metrics integrated in each microservice
- Real-time metrics collection for:
  - Request counts and error rates per service
  - Latency histograms and percentiles
  - Custom business metrics (order values, stock levels, payment success rates)
- Dashboard aggregates metrics from all services with 5-second refresh

### Data Models

**Core Entities**
- Users: Authentication credentials, profile information
- Products: Name, description, price, stock, images, edition info, category
- Orders: User association, total, status (pending/completed/failed), timestamps
- Order Items: Junction table linking orders to products with quantities
- Payments: Order association, amount, payment method, status

**Type Safety**
- Drizzle schema generates TypeScript types
- Zod schemas for runtime validation
- Insert types exclude auto-generated fields (id, timestamps)

### State Management

**Client-Side State**
- Local component state (useState) for UI interactions
- TanStack Query for server state with configured defaults:
  - No automatic refetching on window focus
  - Infinite stale time (manual invalidation)
  - Custom query functions with credential support

**Shopping Cart**
- Ephemeral client-side state (not persisted)
- Product validation against current stock levels
- Quantity management with stock constraints

### Authentication & Authorization

**Current Implementation**
- User service handles signup/login endpoints
- Session-based authentication (connect-pg-simple for session store)
- Username and email uniqueness validation
- Password storage (implementation details in user service)

### Error Handling

**Service-Level**
- Try-catch blocks with specific error responses
- HTTP status codes (400 for validation, 404 for not found, 500 for server errors, 503 for service unavailable)
- Graceful degradation when microservices are unreachable

**Client-Level**
- Toast notifications for user feedback
- Error boundaries (via Vite runtime error overlay in development)
- Optimistic UI updates with rollback on failure

## External Dependencies

### Database & Storage
- **Neon Database** (@neondatabase/serverless): Serverless PostgreSQL provider
- **Drizzle ORM** (drizzle-orm): Type-safe ORM with PostgreSQL dialect
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI Component Libraries
- **Radix UI**: Unstyled, accessible component primitives (20+ components including dialog, dropdown, popover, toast, tabs, etc.)
- **shadcn/ui**: Pre-styled components built on Radix UI
- **Tailwind CSS**: Utility-first CSS framework with PostCSS processing

### Data Visualization
- **Recharts**: Charts for dashboard metrics (line charts, bar charts, pie charts)

### Form Handling & Validation
- **React Hook Form** (@hookform/resolvers): Form state management
- **Zod** (drizzle-zod): Schema validation and TypeScript type inference

### Utilities
- **date-fns**: Date manipulation and formatting
- **class-variance-authority**: CSS class variant management
- **clsx/tailwind-merge**: Conditional className composition
- **cmdk**: Command palette component
- **embla-carousel-react**: Carousel/slider functionality
- **lucide-react**: Icon library

### Monitoring
- **prom-client**: Prometheus metrics collection for Node.js services

### Development Tools
- **Vite**: Build tool and dev server with HMR
- **TypeScript**: Type safety across frontend and backend
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Fast JavaScript bundler for production builds
- **Replit plugins**: Development tooling (cartographer, runtime error modal, dev banner)

### Build & Runtime
- **Express**: Web framework for backend API
- **Wouter**: Lightweight client-side routing (alternative to React Router)
- **nanoid**: Unique ID generation