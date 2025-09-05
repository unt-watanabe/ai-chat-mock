# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Development**: `npm run dev` - Start development server on http://localhost:3000
- **Build**: `npm run build` - Create production build
- **Production**: `npm start` - Start production server
- **Linting**: `npm run lint` - Run ESLint for code quality checks

## Architecture

This is a Next.js application using the Pages Router pattern with TypeScript and Tailwind CSS v4.

### Key Components

- **Chat Interface**: `pages/index.tsx` - Main chat page with React state management for messages
- **API Endpoint**: `pages/api/chat.ts` - Handles chat requests to Google Gemini API
- **Styling**: Uses Tailwind CSS v4 with custom CSS variables and dark mode support

### API Integration

The app integrates with Google Gemini API (gemini-1.5-flash-latest model) via `/api/chat` endpoint:
- Requires `GEMINI_API_KEY` environment variable
- Falls back to mock responses when API key is not configured
- Converts message format between frontend and Gemini API requirements
- Includes safety settings and generation config

### Message Flow

1. User sends message via form in `pages/index.tsx`
2. Frontend makes POST request to `/api/chat`
3. API converts message format for Gemini API
4. Response is formatted and returned to frontend
5. Chat history is maintained in React state

### Styling Architecture

- Uses Tailwind CSS v4 with `@import 'tailwindcss'`
- CSS variables for theme colors (`--background`, `--foreground`)
- Dark mode support via `prefers-color-scheme`
- Custom scrollbar styling for chat container
- Responsive design with max-width container