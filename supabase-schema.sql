-- Create flashcards table
CREATE TABLE IF NOT EXISTS flashcards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  hint_code TEXT,
  hint_language TEXT DEFAULT 'typescript',
  hint_text TEXT,
  tags TEXT[],
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;

-- Create permissive RLS policies (single-user personal app, no auth needed)
CREATE POLICY "Allow all operations on flashcards"
  ON flashcards
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create index on tags for faster filtering
CREATE INDEX IF NOT EXISTS idx_flashcards_tags ON flashcards USING GIN (tags);

-- Create index on difficulty for faster filtering
CREATE INDEX IF NOT EXISTS idx_flashcards_difficulty ON flashcards (difficulty);
