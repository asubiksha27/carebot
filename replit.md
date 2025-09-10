# Overview

DiabetesAI is a full-stack health assessment application that provides AI-powered diabetes risk prediction and personalized health guidance. The platform features user authentication, health assessments with risk scoring algorithms, chat-based AI interaction, and progress tracking over time. Users can complete health assessments, receive personalized recommendations, and engage with an AI health assistant through a modern web interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript and Vite for build tooling
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query for server state and React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Authentication**: Passport.js with local strategy and session-based auth
- **API Design**: RESTful endpoints with JSON responses
- **Middleware**: Express session management, CORS handling, and error middleware
- **Development**: Hot module replacement with Vite integration

## Database Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless driver
- **Schema**: Structured tables for users, assessments, chat sessions, and messages
- **Session Storage**: PostgreSQL-backed session store using connect-pg-simple

## Core Features
- **Risk Assessment**: Algorithm-based diabetes risk scoring using age, BMI, glucose, and insulin levels
- **Progress Tracking**: Historical assessment comparison and trend analysis
- **AI Chat Interface**: Interactive health guidance with contextual responses
- **User Dashboard**: Centralized view of health metrics and assessment history

## Security and Authentication
- **Password Security**: Scrypt-based password hashing with salt
- **Session Management**: Secure session cookies with configurable expiration
- **Route Protection**: Authentication middleware for protected routes
- **Data Isolation**: User-specific data access with proper authorization

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **WebSocket Support**: Real-time database connections via ws library

## UI and Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework with PostCSS processing
- **Lucide Icons**: SVG icon library for consistent iconography

## Development Tools
- **TypeScript**: Type safety across frontend and backend
- **Vite**: Fast development server and build tool with React plugin
- **ESBuild**: Fast JavaScript bundling for production builds

## Authentication and Security
- **Passport.js**: Authentication middleware with local strategy
- **Express Session**: Session management with PostgreSQL storage
- **Node.js Crypto**: Built-in cryptographic functions for password hashing

## Data Validation
- **Zod**: Schema validation for form data and API inputs
- **Drizzle Zod**: Integration between Drizzle ORM and Zod schemas