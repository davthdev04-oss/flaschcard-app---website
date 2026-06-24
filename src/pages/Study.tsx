import { useState, useEffect } from 'react';
import { Shuffle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Flashcard as FlashcardType, Difficulty } from '../types/flashcard';
import { Flashcard } from '../components/Flashcard';

interface StudyProps {
  setId: string;
}

export function Study({ setId }: StudyProps) {
  const [flashcards, setFlashcards] = useState<FlashcardType[]>([]);
  const [filteredCards, setFilteredCards] = useState<FlashcardType[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isShuffled, setIsShuffled] = useState(false);
  const [loading, setLoading] = useState(true);

  const [selectedTag, setSelectedTag] = useState<string>('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | ''>('');
  const [allTags, setAllTags] = useState<string[]>([]);

  useEffect(() => {
    fetchFlashcards();
  }, [setId]);

  useEffect(() => {
    applyFilters();
  }, [flashcards, selectedTag, selectedDifficulty, isShuffled]);

  const fetchFlashcards = async () => {
    const { data, error } = await supabase
      .from('flashcards')
      .select('*')
      .eq('set_id', setId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching flashcards:', error);
    } else {
      setFlashcards(data || []);
      // Extract all unique tags
      const tags = new Set<string>();
      data?.forEach((card: FlashcardType) => {
        card.tags?.forEach((tag: string) => tags.add(tag));
      });
      setAllTags(Array.from(tags).sort());
    }
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...flashcards];

    if (selectedTag) {
      filtered = filtered.filter((card) => card.tags?.includes(selectedTag));
    }

    if (selectedDifficulty) {
      filtered = filtered.filter((card) => card.difficulty === selectedDifficulty);
    }

    if (isShuffled) {
      filtered = shuffleArray(filtered);
    }

    setFilteredCards(filtered);
    setCurrentIndex(0);
  };

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const handleNext = () => {
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const toggleShuffle = () => {
    setIsShuffled(!isShuffled);
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  if (flashcards.length === 0) {
    return (
      <div className="text-center text-gray-500 py-12">
        No flashcards available in this set. Go to the "Manage Cards" tab to add some cards first.
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Tag</label>
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Tags</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Difficulty</label>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value as Difficulty | '')}
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={toggleShuffle}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                isShuffled
                  ? 'bg-purple-500 hover:bg-purple-600 text-white'
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              <Shuffle size={18} />
              {isShuffled ? 'Shuffled' : 'Shuffle'}
            </button>
          </div>
          <div className="ml-auto text-sm text-gray-600">
            {filteredCards.length} card{filteredCards.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Flashcard */}
      {filteredCards.length > 0 ? (
        <Flashcard
          card={filteredCards[currentIndex]}
          onNext={handleNext}
          onPrevious={handlePrevious}
          currentIndex={currentIndex}
          total={filteredCards.length}
        />
      ) : (
        <div className="text-center text-gray-500 py-12">
          No cards match the selected filters.
        </div>
      )}
    </div>
  );
}
