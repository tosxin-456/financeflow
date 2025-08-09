# Overview

Tasiri is a comprehensive African fintech application that combines digital banking, payments, savings, investments, and secure messaging into a unified platform. The application provides traditional African financial services like group savings (Ajo) alongside modern digital banking features including virtual cards, instant transfers, bill payments, and end-to-end encrypted messaging.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses a React-based single-page application (SPA) with TypeScript for type safety. The UI is built using shadcn/ui components with Tailwind CSS for styling, providing a modern and responsive design system. The application implements client-side routing using Wouter for navigation between different pages (dashboard, transfers, savings, profile).

State management is handled through React Query (TanStack Query) for server state and React hooks for local component state. The application follows a component-based architecture with reusable UI components, modals for complex interactions, and custom hooks for shared logic like authentication.

## Backend Architecture
The backend is built on Express.js with TypeScript, providing a REST API architecture. The server implements middleware-based request processing with custom logging, error handling, and authentication layers. The application uses a modular route structure that separates concerns between authentication, transactions, savings, and user management.

Authentication is handled through Replit's OpenID Connect (OIDC) integration using Passport.js, providing secure user authentication and session management. Sessions are stored in PostgreSQL using connect-pg-simple for persistence across server restarts.

## Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations and migrations. The database schema includes tables for users, transactions, savings goals, group savings, virtual cards, and session storage. The schema supports decimal precision for financial calculations and includes proper indexing for performance.

Neon Database is used as the PostgreSQL provider, offering serverless database capabilities with automatic scaling. The database connection is pooled for efficient resource utilization and supports both development and production environments.

## Authentication and Authorization
User authentication is implemented using Replit's OIDC provider, allowing seamless integration with the Replit platform. The system includes session-based authentication with secure HTTP-only cookies and CSRF protection. 

For financial transactions, the application implements a secondary PIN-based authentication system using bcrypt for secure PIN hashing. This provides an additional security layer for sensitive operations like money transfers and balance updates.

## Financial Transaction System
The application implements a comprehensive transaction system supporting multiple transaction types including transfers, bill payments, airtime top-ups, and group savings contributions. All financial operations are processed with decimal precision to ensure accuracy in monetary calculations.

The system includes balance management across multiple account types (main, savings, investment) with atomic transaction processing to maintain data consistency. Transaction history is maintained with proper categorization and metadata for financial reporting and user tracking.

## Component Architecture
The frontend follows a hierarchical component structure with layout components (Sidebar, MobileNav, BottomNav) providing consistent navigation across devices. Feature-specific components handle complex functionality like transaction lists, savings overview, and virtual card management.

Modal components are used for user interactions requiring input validation and confirmation, such as PIN setup and money transfers. The application includes responsive design patterns that adapt to both mobile and desktop viewports.

# External Dependencies

## Database and ORM
- **Neon Database**: Serverless PostgreSQL database provider with automatic scaling
- **Drizzle ORM**: Type-safe database operations and schema management with PostgreSQL dialect
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Authentication Services
- **Replit OIDC**: Primary authentication provider using OpenID Connect
- **Passport.js**: Authentication middleware with openid-client strategy
- **bcrypt**: Password/PIN hashing for secondary authentication

## Frontend Libraries
- **React Query (TanStack)**: Server state management and data fetching
- **Wouter**: Lightweight client-side routing
- **React Hook Form**: Form handling with validation
- **Zod**: Runtime type validation and schema parsing
- **shadcn/ui**: Modern React component library built on Radix UI
- **Tailwind CSS**: Utility-first CSS framework for styling

## Development Tools
- **Vite**: Fast development server and build tool with React plugin
- **TypeScript**: Static type checking for improved developer experience
- **ESBuild**: Fast JavaScript bundler for production builds

## UI Components
- **Radix UI**: Headless UI components for accessibility and functionality
- **Lucide React**: Modern icon library for consistent iconography
- **class-variance-authority**: Utility for creating variant-based component APIs

## Backend Services
- **Express.js**: Web application framework with middleware support
- **tsx**: TypeScript execution environment for development
- **memoizee**: Function memoization for performance optimization