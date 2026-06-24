import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Edit, FolderOpen, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { FlashcardSet, Subcategory, Category } from '../types/flashcard';

export function FlashcardSets() {
  const navigate = useNavigate();
  const { subcategoryId } = useParams<{ subcategoryId: string }>();
  const [sets, setSets] = useState<FlashcardSet[]>([]);
  const [subcategory, setSubcategory] = useState<Subcategory | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [cardCounts, setCardCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSet, setEditingSet] = useState<FlashcardSet | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (subcategoryId) {
      fetchSubcategory();
      fetchSets();
    }
  }, [subcategoryId]);

  const fetchSubcategory = async () => {
    if (!subcategoryId) return;

    const { data, error } = await supabase
      .from('subcategories')
      .select('*, categories(*)')
      .eq('id', subcategoryId)
      .single();

    if (error) {
      console.error('Error fetching subcategory:', error);
    } else {
      setSubcategory(data);
      setCategory(data.categories as Category);
    }
  };

  const fetchSets = async () => {
    if (!subcategoryId) return;

    const { data, error } = await supabase
      .from('flashcard_sets')
      .select('*')
      .eq('subcategory_id', subcategoryId)
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching flashcard sets:', error);
    } else {
      setSets(data || []);
      // Fetch card counts for each set
      data?.forEach(async (set) => {
        const { count } = await supabase
          .from('flashcards')
          .select('*', { count: 'exact', head: true })
          .eq('set_id', set.id);
        setCardCounts(prev => ({ ...prev, [set.id]: count || 0 }));
      });
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingSet) {
      const { error } = await supabase
        .from('flashcard_sets')
        .update({ name, description: description || null })
        .eq('id', editingSet.id);

      if (error) console.error('Error updating flashcard set:', error);
    } else {
      const { error } = await supabase.from('flashcard_sets').insert([
        { subcategory_id: subcategoryId, name, description: description || null }
      ]);

      if (error) console.error('Error creating flashcard set:', error);
    }

    resetForm();
    fetchSets();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This will cascade to all flashcards within this set.`)) return;

    const { error } = await supabase.from('flashcard_sets').delete().eq('id', id);

    if (error) console.error('Error deleting flashcard set:', error);
    fetchSets();
  };

  const handleEdit = (set: FlashcardSet) => {
    setEditingSet(set);
    setName(set.name);
    setDescription(set.description || '');
    setShowForm(true);
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setEditingSet(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-blue-500 hover:text-blue-700"
        >
          <ArrowLeft size={18} />
          Categories
        </button>
        <span className="text-gray-400">/</span>
        <button
          onClick={() => navigate(`/categories/${category?.id}`)}
          className="text-blue-500 hover:text-blue-700"
        >
          {category?.name}
        </button>
        <span className="text-gray-400">/</span>
        <span className="text-gray-600">{subcategory?.name}</span>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Flashcard Sets</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
        >
          <Plus size={18} />
          Add Set
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sets.map((set) => (
          <div
            key={set.id}
            className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate(`/sets/${set.id}`)}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="text-blue-500" size={24} />
                <h3 className="text-xl font-semibold text-gray-800">{set.name}</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEdit(set);
                  }}
                  className="text-blue-500 hover:text-blue-700 transition-colors"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(set.id, set.name);
                  }}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            {set.description && (
              <p className="text-gray-600 text-sm mb-2 line-clamp-2">{set.description}</p>
            )}
            <p className="text-gray-500 text-sm">
              {cardCounts[set.id] || 0} card{(cardCounts[set.id] || 0) !== 1 ? 's' : ''}
            </p>
          </div>
        ))}
      </div>

      {sets.length === 0 && (
        <div className="text-center text-gray-500 py-12">
          No flashcard sets yet. Click "Add Set" to create your first one.
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingSet ? 'Edit Flashcard Set' : 'Add Flashcard Set'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., React Hooks, JavaScript Basics"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Optional description of this set"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                >
                  {editingSet ? 'Update' : 'Create'}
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
    </div>
  );
}
