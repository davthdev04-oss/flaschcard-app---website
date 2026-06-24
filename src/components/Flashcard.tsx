import { useState } from 'react';
import { Lightbulb, X } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Flashcard as FlashcardType } from '../types/flashcard';

interface FlashcardProps {
  card: FlashcardType;
  onNext?: () => void;
  onPrevious?: () => void;
  currentIndex?: number;
  total?: number;
}

export function Flashcard({ card, onNext, onPrevious, currentIndex, total }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const hasHint = card.hint_code || card.hint_text;

  const handleCardClick = () => {
    setIsFlipped(!isFlipped);
  };

  const handleHintClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowHint(!showHint);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Progress indicator */}
      {currentIndex !== undefined && total !== undefined && (
        <div className="text-gray-600 text-sm">
          Card {currentIndex + 1} of {total}
        </div>
      )}

      {/* Flashcard */}
      <div
        className={`flip-card w-full max-w-[450px] h-64 cursor-pointer ${isFlipped ? 'flipped' : ''}`}
        onClick={handleCardClick}
      >
        <div className="flip-card-inner">
          {/* Front */}
          <div className="flip-card-front bg-white rounded-xl shadow-lg p-6 flex flex-col">
            {hasHint && (
              <button
                onClick={handleHintClick}
                className="self-end text-yellow-500 hover:text-yellow-600 transition-colors"
                title="Show hint"
              >
                <Lightbulb size={20} />
              </button>
            )}
            <div className="flex-1 flex items-center justify-center">
              <p className="text-lg text-center text-gray-800">{card.question}</p>
            </div>
          </div>

          {/* Back */}
          <div className="flip-card-back bg-white rounded-xl shadow-lg p-6 flex flex-col">
            <div className="flex-1 flex items-center justify-center">
              <p className="text-lg text-center text-gray-800">{card.answer}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Hint Popover */}
      {showHint && hasHint && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-auto p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Hint</h3>
              <button
                onClick={() => setShowHint(false)}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            {card.hint_text && (
              <p className="text-gray-700 mb-4 whitespace-pre-wrap">{card.hint_text}</p>
            )}
            {card.hint_code && (
              <div className="min-w-[350px]">
                <SyntaxHighlighter
                  language={card.hint_language || 'typescript'}
                  style={vscDarkPlus}
                  customStyle={{
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                >
                  {card.hint_code}
                </SyntaxHighlighter>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation buttons */}
      <div className="flex gap-4">
        {onPrevious && (
          <button
            onClick={onPrevious}
            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
          >
            Previous
          </button>
        )}
        {onNext && (
          <button
            onClick={onNext}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}
