import { useState, useEffect } from 'react';
import { Trash2, Edit, Plus, Download } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Flashcard, FlashcardFormData, Difficulty, HintLanguage } from '../types/flashcard';
import Papa from 'papaparse';
import {CsvRow} from '../types/flashcard' 

interface LibraryProps {
  setId?: string;
}

export function Library({ setId }: LibraryProps) {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkImportText, setBulkImportText] = useState('');
  

  const [formData, setFormData] = useState<FlashcardFormData>({
    question: '',
    answer: '',
    tags: '',
    difficulty: '',
    hint_code: '',
    hint_language: 'typescript',
    hint_text: '',
    notes: '',
  });

  useEffect(() => {
    fetchFlashcards();
  }, [setId]);

  const fetchFlashcards = async () => {
    let query = supabase
      .from('flashcards')
      .select('*')
      .order('created_at', { ascending: false });

    if (setId) {
      query = query.eq('set_id', setId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching flashcards:', error);
    } else {
      setFlashcards(data || []);
    }
    setLoading(false);
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const tagsArray = formData.tags
      ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : null;

    const cardData = {
      question: formData.question,
      answer: formData.answer,
      tags: tagsArray,
      difficulty: formData.difficulty || null,
      hint_code: formData.hint_code || null,
      hint_language: formData.hint_code ? formData.hint_language : null,
      hint_text: formData.hint_text || null,
      notes: formData.notes || null,
      set_id: setId || null,
    };

    if (editingCard) {
      const { error } = await supabase
        .from('flashcards')
        .update(cardData)
        .eq('id', editingCard.id);

      if (error) console.error('Error updating flashcard:', error);
    } else {
      const { error } = await supabase.from('flashcards').insert([cardData]);

      if (error) console.error('Error creating flashcard:', error);
    }

    resetForm();
    fetchFlashcards();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this flashcard?')) return;

    const { error } = await supabase.from('flashcards').delete().eq('id', id);

    if (error) console.error('Error deleting flashcard:', error);
    fetchFlashcards();
  };

  const handleEdit = (card: Flashcard) => {
    setEditingCard(card);
    setFormData({
      question: card.question,
      answer: card.answer,
      tags: card.tags?.join(', ') || '',
      difficulty: card.difficulty || '',
      hint_code: card.hint_code || '',
      hint_language: card.hint_language || 'typescript',
      hint_text: card.hint_text || '',
      notes: card.notes || '',
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      question: '',
      answer: '',
      tags: '',
      difficulty: '',
      hint_code: '',
      hint_language: 'typescript',
      hint_text: '',
      notes: '',
    });
    setEditingCard(null);
    setShowForm(false);
  };

  const handleTxtFile = async (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const file = e.target.files?.[0];

  if (!file) return;

  const text = await file.text();

  setBulkImportText(text);
};

const handleCsvFile = async (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const file = e.target.files?.[0];

  if (!file) return;

 Papa.parse<CsvRow>(file, {
  header: true,
  complete: async (results) => {
    const cardsToInsert = results.data.map((row) => ({
      question: row.question?.trim(),
      answer: row.answer?.trim(),
      difficulty: row.difficulty?.trim() || null,
      tags: row.tags
        ? row.tags.split(',').map((t) => t.trim())
        : null,
      notes: null,
      hint_code: null,
      hint_language: null,
      hint_text: null,
      set_id: setId || null,
    }));

    console.log(cardsToInsert);

    const { error } = await supabase
      .from('flashcards')
      .insert(cardsToInsert);

    if (error) {
      console.error('CSV import error:', error);
      alert('CSV import failed');
    } else {
      alert(`Imported ${cardsToInsert.length} cards`);
      fetchFlashcards();
    }
  },
});
};

  const handleBulkImport = async () => {
    const lines = bulkImportText.trim().split(/\r?\n/);
    const cardsToInsert = lines
      .map((line) => {
        const parts = line.split(':::');
        if (parts.length < 2) return null;
        console.log('LINE:', line);
console.log('PARTS:', line.split(':::'));

        const [front, back, difficulty, tags, notes, hintCode] = parts;

        return {
          question: front.trim(),
          answer: back.trim(),
          difficulty: difficulty?.trim() || null,
          tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : null,
          notes: notes?.trim() || null,
          hint_code: hintCode?.trim() || null,
          hint_language: hintCode?.trim() ? 'typescript' : null,
          hint_text: null,
          set_id: setId || null,
        };
      })
      .filter((card): card is NonNullable<typeof card> => card !== null);

    if (cardsToInsert.length === 0) {
      alert('No valid cards found in import');
      return;
    }

    const { error } = await supabase.from('flashcards').insert(cardsToInsert);

    if (error) {
      console.error('Error importing flashcards:', error);
      alert('Error importing flashcards');
    } else {
      alert(`Successfully imported ${cardsToInsert.length} cards`);
      setBulkImportText('');
      setShowBulkImport(false);
      fetchFlashcards();
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Manage Cards</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setShowBulkImport(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
          >
            <Download size={18} />
            Bulk Import
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
          >
            <Plus size={18} />
            Add Card
          </button>
          
        </div>
      </div>

      {/* Flashcards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {flashcards.map((card) => (
          <div
            key={card.id}
            className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              {card.difficulty && (
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    card.difficulty === 'easy'
                      ? 'bg-green-100 text-green-800'
                      : card.difficulty === 'medium'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {card.difficulty}
                </span>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(card)}
                  className="text-blue-500 hover:text-blue-700 transition-colors"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDelete(card.id)}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">{card.question}</h3>
            <p className="text-gray-600 text-sm line-clamp-3">{card.answer}</p>
            {card.tags && card.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-3">
                {card.tags.map((tag) => (
                  <span key={tag} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {flashcards.length === 0 && (
        <div className="text-center text-gray-500 py-12">
          No flashcards yet in this set. Click "Add Card" to create your first one.
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingCard ? 'Edit Flashcard' : 'Add Flashcard'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Question *</label>
                <textarea
                  required
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Answer *</label>
                <textarea
                  required
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="react, hooks, state"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as Difficulty | '' })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select difficulty</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hint Code</label>
                <textarea
                  value={formData.hint_code}
                  onChange={(e) => setFormData({ ...formData, hint_code: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={4}
                  placeholder="Optional code snippet"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hint Language</label>
                <select
                  value={formData.hint_language}
                  onChange={(e) => setFormData({ ...formData, hint_language: e.target.value as HintLanguage })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="typescript">TypeScript</option>
                  <option value="javascript">JavaScript</option>
                  <option value="jsx">JSX</option>
                  <option value="tsx">TSX</option>
                  <option value="sql">SQL</option>
                  <option value="css">CSS</option>
                  <option value="html">HTML</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hint Text</label>
                <textarea
                  value={formData.hint_text}
                  onChange={(e) => setFormData({ ...formData, hint_text: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                  placeholder="Optional plain-text note"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                  placeholder="Additional notes"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                >
                  {editingCard ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showBulkImport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto p-6">
            <h2 className="text-2xl font-bold mb-4">Bulk Import</h2>
            <p className="text-sm text-gray-600 mb-4">
              Format: Front|Back|Difficulty|Tags|Notes|HintCode (one per line, HintCode optional)
            </p>
            <textarea
              value={bulkImportText}
              onChange={(e) => setBulkImportText(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={12}
              placeholder="What is React?:::A JavaScript library for building UIs:::easy:::react,frontend:::Core library:::const App = () => <div>Hello</div>"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleBulkImport}
                className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
              >
                Import
              </button>
              <button
                onClick={() => {
                  setShowBulkImport(false);
                  setBulkImportText('');
                }}
                className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
              >
                Cancel
                
              </button>
              <input
                  type="file"
                  accept=".txt"
                  onChange={handleTxtFile}
               />

                <input
                  type="file"
                  accept=".csv"
                  onChange={handleCsvFile}
                />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
