# Overview

FANTA FIGA is a mobile-first scoring game application built with a modern full-stack architecture. The application allows multiple players to track scoring events across various categories, maintain leaderboards, and share game rooms via URL. It's designed as a single-page application (SPA) with real-time scoring capabilities and mobile-optimized user interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Mobile-First Design**: Responsive design optimized for mobile devices (≤420px) with bottom navigation

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **Request Processing**: Express middleware for JSON parsing, URL encoding, and request logging
- **Error Handling**: Centralized error handling with proper HTTP status codes

## Data Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless connection pooling
- **Schema**: Relational design with players, categories, and events tables
- **Migrations**: Database schema versioning with Drizzle Kit
- **Connection**: WebSocket-enabled serverless connection for optimal performance

## Development Environment
- **Build System**: Vite for fast development and optimized production builds
- **Development Server**: Vite dev server with HMR (Hot Module Replacement)
- **Bundling**: esbuild for server-side bundling in production
- **Type Checking**: TypeScript with strict mode enabled
- **Code Quality**: Consistent imports and path resolution with TypeScript path mapping

## Application Features
- **Player Management**: CRUD operations for game participants
- **Category System**: Predefined scoring categories with customizable points (positive/negative)
- **Event Tracking**: Score recording with timestamps, notes, and undo functionality
- **Real-time Leaderboard**: Live scoring updates and ranking calculations
- **Room Sharing**: URL-based room sharing for multi-device participation
- **Mobile UX**: Touch-optimized interface with confirmation dialogs and toast notifications

# External Dependencies

## Database & ORM
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-kit**: Database schema management and migrations

## Frontend UI & Interaction
- **@radix-ui/**: Comprehensive set of accessible UI primitives (dialogs, menus, forms)
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing library for React
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant API for component styling

## Development & Build Tools
- **vite**: Modern build tool and development server
- **@vitejs/plugin-react**: Vite plugin for React support
- **typescript**: Static type checking
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Replit-specific development tooling

## Validation & Forms
- **zod**: TypeScript-first schema validation
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation
- **@hookform/resolvers**: Form validation resolvers for React Hook Form

## Utilities
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional CSS class name utility
- **nanoid**: URL-safe unique string ID generator
- **ws**: WebSocket library for real-time connections