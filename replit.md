# Overview

Kindness Quest is a community service platform designed for children under 18 to discover, share, and participate in volunteer opportunities. The application features a gamified experience where users earn "kindness points" and level up through community service participation. Posts are AI-moderated to ensure safety and quality before being published to the community.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite for build tooling
- **Routing**: Client-side routing with Wouter library for lightweight navigation
- **State Management**: TanStack Query (React Query) for server state management with local storage for user authentication
- **Styling**: Tailwind CSS with custom design system featuring "quest-themed" colors and Shadcn/ui component library
- **Form Handling**: React Hook Form with Zod validation schemas for type-safe form management

## Backend Architecture
- **Framework**: Express.js with TypeScript running in ESM mode
- **Database ORM**: Drizzle ORM with PostgreSQL using @neondatabase/serverless for serverless database connections
- **Storage Layer**: Abstracted storage interface (IStorage) with in-memory implementation for development and database implementation for production
- **API Design**: RESTful API with structured error handling and request/response logging middleware

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations (Database setup completed - August 26, 2025)
- **Storage Implementation**: DatabaseStorage class replaces MemStorage for production database persistence
- **Schema Management**: Shared schema definitions between client and server using Drizzle-Zod integration
- **Database Tables**:
  - Users: Authentication, kindness points, levels, parental consent tracking
  - Posts: Community service opportunities with AI moderation status
  - Quotes: Daily inspirational kindness quotes with active/inactive states

## Authentication and Authorization
- **Client-Side Authentication**: Simple localStorage-based user session management
- **User Registration**: Email-based registration with birthdate and parental consent requirements
- **Authorization**: Basic user identification for post creation and profile management
- **Age Verification**: Built-in parental consent workflow for users under 18

## Content Moderation System
- **AI Integration**: OpenAI GPT-5 integration for automatic post moderation and content improvement
- **Moderation Workflow**: Three-state system (pending, approved, rejected) with automated content enhancement
- **Safety Features**: Content filtering for inappropriate material, spam detection, and personal information removal
- **Points System**: AI-determined point awards (25-100) based on community impact potential

## External Dependencies

### Third-Party Services
- **OpenAI API**: GPT-5 model for content moderation, improvement, and daily quote generation
- **Neon Database**: Serverless PostgreSQL hosting for production database
- **Replit Services**: Development environment integration with cartographer plugin and runtime error modal

### UI Component Libraries
- **Radix UI Primitives**: Comprehensive set of accessible React components for dialogs, dropdowns, forms, and navigation
- **Lucide React**: Icon library for consistent iconography throughout the application
- **Embla Carousel**: Carousel/slider functionality for featured content display

### Development Tools
- **TypeScript**: Type safety across full-stack application
- **ESBuild**: Fast bundling for production server builds
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer plugins
- **Drizzle Kit**: Database migration and schema management tooling