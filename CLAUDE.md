# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NewsNexus08API is a TypeScript Express.js API server that connects the News Nexus v08 application suite to the NewsNexus08Db database. This is version 08 of the News Nexus system, with the main task being to build out API routes and modules using the `docs/version07referenceCode` as a reference.

## Development Commands

- `npm run dev` - Start development server with hot reload (uses nodemon + ts-node)
- `npm run build` - Compile TypeScript to JavaScript in `dist/` directory
- `npm start` - Run production server from compiled JavaScript in `dist/`

## Architecture

### Project Structure

```
src/
├── app.ts           # Main application entry point with Express setup
├── server.ts        # Production server with enhanced error handling and logging
└── routes/          # API route modules
    ├── index.ts     # Root route handler
    └── users.ts     # User-related endpoints
```

### Key Files

- **src/app.ts**: Main Express application configuration with middleware setup and route registration. Exports the app for use by server.ts.
- **src/server.ts**: Production wrapper with enhanced error handling, process exception catching, and environment-specific logging with APP_NAME prefix.
- **Routes**: Each route file exports an Express router. Current structure follows pattern: `router.get("/", handler)` with TypeScript typing.

### Environment Configuration

- Uses `dotenv` for environment variables loaded in app.ts
- Database configuration inherited from consuming application (PATH_DATABASE, NAME_DB)
- PORT defaults to 3000 if not specified
- APP_NAME environment variable used for logging prefix

### Database Integration

The API connects to NewsNexus08Db, a separate TypeScript database package with:
- SQLite database via Sequelize ORM
- 25+ models including Articles, Users, States, Keywords, etc.
- Complex many-to-many relationships via junction tables
- AI integration tracking for categorization
- Dual entity tracking (Human vs AI)

Expected import pattern:
```typescript
import { Article, User, sequelize } from 'NewsNexus08Db';
// or
import db from 'NewsNexus08Db';
const { Article, User, sequelize } = db;
```

### Reference Implementation

The `docs/version07referenceCode/` directory contains the Node.js version 07 reference code with:
- Complete route structure (adminDb, analysis, articles, artificialIntelligence, etc.)
- Module patterns for database queries, AI integration, and report generation
- Authentication and user management patterns

Use this reference to understand the expected API structure and functionality when building new TypeScript routes.

### TypeScript Configuration

- CommonJS modules with Node.js resolution
- Source files in `src/`, compiled output in `dist/`
- Full ES module interop enabled
- Type definitions included for Express and Node.js

## Development Notes

- All routes use Express Router with TypeScript Request/Response typing
- Error handling implemented at server level with stack trace logging
- Development server auto-restarts on src/ changes
- Production build required before deployment