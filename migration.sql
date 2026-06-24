-- Migration: Add navigational hierarchy (Category > Subcategory > Flashcard Set > Flashcards)

-- Step 1: Add set_id column to flashcards table (nullable initially)
ALTER TABLE flashcards ADD COLUMN IF NOT EXISTS set_id UUID;

-- Step 2: Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 3: Create subcategories table
CREATE TABLE IF NOT EXISTS subcategories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 4: Create flashcard_sets table
CREATE TABLE IF NOT EXISTS flashcard_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subcategory_id UUID NOT NULL REFERENCES subcategories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 5: Enable RLS on new tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_sets ENABLE ROW LEVEL SECURITY;

-- Step 6: Create permissive RLS policies for new tables
CREATE POLICY "Allow all operations on categories"
  ON categories
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on subcategories"
  ON subcategories
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on flashcard_sets"
  ON flashcard_sets
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Step 7: Create default "Uncategorized" hierarchy
-- Insert default category
INSERT INTO categories (name) 
VALUES ('Uncategorized')
ON CONFLICT DO NOTHING;

-- Get the uncategorized category ID
DO $$
DECLARE
  uncategorized_category_id UUID;
  uncategorized_subcategory_id UUID;
  uncategorized_set_id UUID;
BEGIN
  SELECT id INTO uncategorized_category_id FROM categories WHERE name = 'Uncategorized' LIMIT 1;
  
  IF uncategorized_category_id IS NOT NULL THEN
    -- Insert default subcategory
    INSERT INTO subcategories (category_id, name)
    VALUES (uncategorized_category_id, 'Uncategorized')
    ON CONFLICT DO NOTHING;
    
    SELECT id INTO uncategorized_subcategory_id 
    FROM subcategories 
    WHERE category_id = uncategorized_category_id AND name = 'Uncategorized' 
    LIMIT 1;
    
    IF uncategorized_subcategory_id IS NOT NULL THEN
      -- Insert default flashcard set
      INSERT INTO flashcard_sets (subcategory_id, name, description)
      VALUES (uncategorized_subcategory_id, 'Uncategorized', 'Default set for existing flashcards')
      ON CONFLICT DO NOTHING;
      
      SELECT id INTO uncategorized_set_id 
      FROM flashcard_sets 
      WHERE subcategory_id = uncategorized_subcategory_id AND name = 'Uncategorized' 
      LIMIT 1;
      
      IF uncategorized_set_id IS NOT NULL THEN
        -- Update existing flashcards to point to the uncategorized set
        UPDATE flashcards
        SET set_id = uncategorized_set_id
        WHERE set_id IS NULL;
      END IF;
    END IF;
  END IF;
END $$;

-- Step 8: Add foreign key constraint to flashcards.set_id
ALTER TABLE flashcards 
ADD CONSTRAINT fk_flashcards_set_id 
FOREIGN KEY (set_id) REFERENCES flashcard_sets(id) ON DELETE CASCADE;

-- Step 9: Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_flashcards_set_id ON flashcards (set_id);
CREATE INDEX IF NOT EXISTS idx_subcategories_category_id ON subcategories (category_id);
CREATE INDEX IF NOT EXISTS idx_flashcard_sets_subcategory_id ON flashcard_sets (subcategory_id);
