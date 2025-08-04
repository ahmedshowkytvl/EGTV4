# Sahara Journeys - Travel Booking Platform

## Overview
Sahara Journeys is a comprehensive travel booking platform specializing in Middle Eastern and North African destinations. It provides a full-stack solution for managing travel packages, tours, hotels, bookings, and customer interactions through both customer-facing and administrative interfaces. The project aims to offer a seamless and efficient travel booking experience, consolidating various services into a single, intuitive platform.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS
- **Form Management**: React Hook Form with Zod validation
- **State Management**: React hooks and Context API
- **Icons**: FontAwesome
- **Maps Integration**: React Google Maps API

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript
- **Database ORM**: Drizzle ORM for PostgreSQL
- **Authentication**: Session-based with Passport.js, Scrypt hashing
- **File Uploads**: Multer
- **API Design**: RESTful

### Key Architectural Decisions
- **Comprehensive Database Schema**: Utilizes PostgreSQL for robust data management across users, geographic data, travel services (packages, tours, hotels, rooms), booking systems, content management, and transportation.
- **Role-Based Access Control**: Implemented for user management (admin, manager, user).
- **Administrative Interface**: Features a comprehensive dashboard for data management (CRUD for all entities), analytics, menu management, user/role management, and system settings.
- **Dynamic Content Management**: Supports dynamic homepage sections, navigation menus, and "Why Choose Us" sections, all manageable via the admin panel with full multilingual support (English/Arabic).
- **Bilingual Support**: Full English/Arabic translation capabilities across the platform, including RTL text direction and language switchers.
- **Modular Component Design**: Emphasizes reusable components for consistent UI/UX, such as common form patterns (e.g., input + add button for features), image upload systems, and pricing calculations.
- **Enhanced Image Management**: Supports dual image input (URL or file upload), multiple image selection, and main image selection with visual indicators.
- **Sophisticated Pricing Logic**: Features dynamic pricing modes, VAT/service fee calculations, and detailed breakdowns for transparency.
- **Flexible Date Selection**: Allows both single date and date range selection for bookings.
- **Robust Error Handling**: Implements structured error messages and user-friendly toast notifications for API failures.

## External Dependencies
- **Database**: PostgreSQL (with Neon serverless for development, Azure PostgreSQL for production)
- **UI Components**: Radix UI
- **Validation**: Zod
- **Development Tools**: TSX, Vite
- **AI Content**: Google Generative AI (for content enhancement)
- **Maps**: Google Maps API
- **Testing Data**: Faker.js
- **Payment Processing**: Stripe (integrated for checkout)
- **Process Management**: PM2 (for production deployment)
- **Charting/Analytics**: React Query (for data fetching and caching)
- **Styling Utilities**: Tailwind CSS
- **Icons**: Lucide React
- **Drag-and-Drop**: @dnd-kit

## Recent Changes (August 2025)

### Database Schema Restoration (Aug 3, 2025)
- **Issue**: Corrupted shared/schema.ts file causing module import errors and application startup failures
- **Solution**: Completely rebuilt database schema with proper Drizzle ORM table definitions for all entities
- **Fixed**: Storage.ts compatibility issues with schema field mismatches
- **Result**: Successfully restored application startup with working database connection

### Package Creation Bug Fix (Aug 3, 2025) 
- **Issue**: PostgreSQL "malformed array literal" error when creating packages through admin interface
- **Root Cause**: Database schema inconsistency - `inclusions` column was created as PostgreSQL text array instead of JSON type
- **Solution**: 
  - Fixed database column type by migrating `inclusions` from ARRAY(_text) to JSON
  - Updated API routes to properly handle JSON fields without unnecessary processing
  - Removed problematic default empty array assignments that caused string conversion
- **Technical Details**: 
  - Database migration: `ALTER TABLE packages ALTER COLUMN inclusions TYPE json`
  - API processing: Removed field defaults and let undefined JSON fields be omitted from insert
  - Column types verified: `galleryUrls`(json), `idealFor`(jsonb), `includedFeatures`(jsonb), `excludedFeatures`(jsonb), `inclusions`(json)
- **Result**: Package creation now works correctly with all JSON array fields functioning properly

### Package Form Field Mapping Fix (Aug 4, 2025)
- **Issue**: Overview field (id=package-overview) was not saving to database description field, plus unnecessary Arabic Overview input field, plus database errors from non-existent rating column
- **Root Cause**: Form payload was mapping `overview` field instead of `description` for database storage, and backend code was attempting to insert rating values into non-existent database column
- **Solution**:
  - Fixed payload mapping: `overview: formData.overview` → `description: formData.overview`
  - Removed Arabic Overview input field from form UI completely
  - Cleaned up all `overviewAr` references from schema, payload, and form handling
  - Systematically removed all `rating` field references from entire codebase
- **Technical Details**:
  - Updated SimplePackageForm.tsx payload mapping in packageMutation
  - Removed overviewAr from form schema validation, UI components, and data processing
  - Removed rating field from:
    - Frontend form payload processing
    - Backend routes.ts (processing and allowedFields array)
    - Backend storage.ts (package creation operations)
    - Database schema definition (shared/schema.ts)
    - Hardcoded numeric field defaults
- **Result**: Overview field correctly saves to database description field, cleaner form without Arabic Overview input, and no database compatibility errors

### User Display Name Implementation (Aug 4, 2025)
- **Issue**: Packages management interface was showing "User #1" placeholders instead of actual usernames for created_by and updated_by fields
- **Root Cause**: formatUserId utility function only returned placeholder text, and no actual user resolution logic existed
- **Solution**:
  - Created UserDisplay React component to fetch and display actual usernames by user ID
  - Added getUserDisplayName utility function with intelligent fallback logic (displayName → firstName lastName → username → User #ID)
  - Updated PackagesManagement.tsx to use UserDisplay component instead of formatUserId
  - Fixed property name mismatches between snake_case database fields and camelCase TypeScript interfaces
  - Created test users and updated sample packages with creator information for demonstration
- **Technical Details**:
  - Created client/src/components/ui/UserDisplay.tsx with async user fetching capability
  - Enhanced client/src/lib/date-utils.ts with getUserDisplayName function
  - API endpoint /api/users/:id already existed and returns safe user information
  - Added test users: John D. (admin), Sarah J. (manager), Mike W. (user)
  - Updated packages table with created_by and updated_by values for demonstration
- **Result**: Package management interface now displays actual usernames instead of "User #1" placeholders

### Hero Slider Display Fix (Aug 4, 2025)
- **Issue**: New hero slides created through admin panel were not appearing on homepage despite being saved to database
- **Root Cause**: `/api/hero-slides/active` endpoint was returning hardcoded static slides instead of fetching actual database content
- **Solution**:
  - Fixed hero-slides-routes.ts to properly call `storage.getActiveHeroSlides()` for both admin and public endpoints
  - Enhanced `createHeroSlide` storage function to include all submitted fields (subtitle, secondary buttons, order)
  - Removed excessive debug logging from frequently called storage functions for better performance
  - Verified database connectivity and confirmed new slides are properly stored
- **Technical Details**:
  - Updated `/api/hero-slides/active` endpoint to fetch real database data instead of hardcoded responses
  - Fixed `createHeroSlide` SQL INSERT to include: subtitle, secondary_button_text, secondary_button_link, order
  - Removed performance-degrading console.log statements from `getActiveHeroSlides()`
  - Database verification confirmed slides stored correctly with all field data
- **Result**: Homepage now displays actual hero slides from database instead of static content, admin-created slides appear immediately

### Bilingual Hero Slider Support Implementation (Aug 4, 2025)
- **Feature**: Complete Arabic/English bilingual support for hero slider creation and management
- **Implementation**:
  - **Database Schema**: Added Arabic language columns to hero_slides table (title_ar, subtitle_ar, description_ar, button_text_ar, secondary_button_text_ar)
  - **Frontend Enhancement**: Redesigned SlideCreatePage.tsx with tabbed interface for Arabic and English content management
  - **API Enhancement**: Updated hero-slides API routes to handle bilingual field submission and validation
  - **Storage Layer**: Enhanced createHeroSlide function to process and store Arabic content fields
  - **Type Safety**: Updated Drizzle schema types (InsertHeroSlide, HeroSlide) to include Arabic field support
- **User Experience**:
  - Admin interface now features language tabs for seamless content entry in both languages
  - Form validation requires at least one language title (Arabic or English) for slide creation
  - Direction-aware input fields (RTL for Arabic, LTR for English) with proper language indicators
  - All form labels, placeholders, and feedback messages support internationalization
- **Technical Details**:
  - Database migration executed successfully: `ALTER TABLE hero_slides ADD COLUMN title_ar TEXT` (and related Arabic columns)
  - Schema types regenerated with `drizzle-kit generate` to include 20 hero_slides columns
  - API validation updated to require title in at least one language instead of English-only requirement
  - Form payload processing enhanced to handle both language versions simultaneously
- **Result**: Admin users can now create fully bilingual hero slides with separate Arabic and English content versions, supporting the platform's comprehensive multilingual architecture