# Flashcard Study App

A personal flashcard study app built with React, TypeScript, Vite, TailwindCSS, and Supabase.

## Features

- **Library Page**: Create, edit, delete, and bulk import flashcards
- **Study Mode**: Flip cards with smooth animations, navigate through cards
- **Code Hints**: Syntax-highlighted code snippets with optional text hints
- **Filtering**: Filter flashcards by tag and/or difficulty
- **Shuffle Mode**: Randomize card order during study sessions
- **Bulk Import**: Import multiple cards at once using pipe-delimited format
- **Responsive Design**: Mobile-friendly interface

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: TailwindCSS
- **Database**: Supabase (PostgreSQL)
- **Routing**: React Router
- **Icons**: Lucide React
- **Syntax Highlighting**: React Syntax Highlighter

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase project (free tier works)

### Installation

1. Install dependencies
```bash
npm install
```

2. Set up Supabase

   - Go to [Supabase](https://supabase.com) and create a new project
   - Run the SQL schema from `supabase-schema.sql` in the Supabase SQL Editor
   - Copy your project URL and anon key from Supabase Settings → API

3. Configure environment variables

   Update the `.env` file in the root directory with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Start the development server
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
src/
├── components/
│   └── Flashcard.tsx    # Flip card component with hint popover
├── pages/
│   ├── Library.tsx      # CRUD operations and bulk import
│   └── Study.tsx        # Study mode with filters and navigation
├── lib/
│   └── supabase.ts      # Supabase client configuration
├── types/
│   └── flashcard.ts     # TypeScript type definitions
├── App.tsx              # Main app with routing
├── main.tsx             # Entry point
└── index.css            # Global styles and Tailwind
```

## Database Schema

The app uses a single `flashcards` table with:
- `id` (UUID, primary key)
- `question` (text, required)
- `answer` (text, required)
- `hint_code` (text, optional) - Code snippet for hints
- `hint_language` (text, optional) - Language for syntax highlighting
- `hint_text` (text, optional) - Plain text hint
- `tags` (text[], optional) - Array of tags
- `difficulty` (text, optional) - 'easy' | 'medium' | 'hard'
- `notes` (text, optional) - Additional notes
- `created_at` (timestamptz)

RLS is enabled with a permissive policy for single-user personal use.

## Study Mode Features

- **Flip Cards**: Smooth 3D flip animation (0.4s transition)
- **Code Hints**: Click the lightbulb icon to view syntax-highlighted code hints
- **Navigation**: Previous/Next buttons with progress indicator
- **Filters**: Filter by tag and/or difficulty
- **Shuffle Mode**: Toggle to randomize card order

## Bulk Import Format

Import multiple cards using pipe-delimited format:
```
Front|Back|Difficulty|Tags|Notes|HintCode
```

Example:
```
What is React?|A JavaScript library for building UIs|easy|react,frontend|Core library|const App = () => <div>Hello</div>;
What is a hook?|Functions that let you use state and lifecycle features|medium|react,hooks|useState, useEffect|
```

HintCode is optional and can be empty.

## License

MIT License - feel free to use for personal projects!
