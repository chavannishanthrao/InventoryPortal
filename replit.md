# InventoryPortal

## Overview

InventoryPortal is a comprehensive full-stack inventory management application designed for Mother Hub and Dock Store operations. The system enables real-time inventory tracking, vendor management, stock transfers between locations, and barcode scanning capabilities. Built with a modern React frontend and Express backend, it provides a complete solution for managing product lifecycles from procurement to distribution across multiple store locations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS with a custom design system supporting light/dark themes
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Runtime**: Node.js with Express framework using TypeScript
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: OpenID Connect (OIDC) integration with Replit authentication
- **Session Management**: Express sessions stored in PostgreSQL using connect-pg-simple
- **API Design**: RESTful API with structured error handling and request logging

### Database Design
- **Primary Database**: PostgreSQL with Neon serverless database provider
- **Schema Management**: Drizzle migrations with shared schema definitions
- **Key Entities**: 
  - Users (with role-based access for Mother Hub vs Dock Store)
  - Vendors with contact and pricing information
  - Products with barcode support and detailed tracking
  - Dock Stores for multi-location management
  - Stock Transfers for inventory movement
  - Notifications for system alerts
  - Returns handling for damaged/missing items

### Authentication & Authorization
- **Provider**: Replit OIDC for secure authentication
- **Session Storage**: PostgreSQL-backed sessions with 7-day TTL
- **Access Control**: Role-based permissions (mother_hub vs dock_store roles)
- **Security**: HTTP-only cookies with secure flags in production

### Key Features Architecture
- **Barcode System**: Integrated barcode scanning with fallback manual entry
- **Real-time Dashboard**: Metrics aggregation for inventory levels, vendor performance, and transfer status
- **Multi-location Support**: Hierarchical structure with Mother Hub managing multiple Dock Stores
- **Notification System**: Event-driven alerts for low stock, pending transfers, and returns
- **Responsive Design**: Mobile-first approach with sidebar navigation and adaptive layouts

## External Dependencies

### Core Runtime Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connectivity
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect
- **express**: Node.js web framework for API endpoints
- **@tanstack/react-query**: Server state management and caching

### UI and Design System
- **@radix-ui/react-***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe component variants
- **lucide-react**: Modern icon library

### Authentication & Session Management
- **openid-client**: OpenID Connect authentication
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

### Development and Build Tools
- **vite**: Fast build tool and dev server
- **typescript**: Type safety and development experience
- **@replit/vite-plugin-***: Replit-specific development plugins
- **drizzle-kit**: Database migration and schema management

### Form Handling and Validation
- **react-hook-form**: Performant form library
- **@hookform/resolvers**: Form validation resolvers
- **zod**: Schema validation library
- **drizzle-zod**: Integration between Drizzle and Zod

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx** & **tailwind-merge**: CSS class utility functions
- **wouter**: Lightweight routing library
- **nanoid**: Unique ID generation