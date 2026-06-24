import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { FlashcardSet, Subcategory, Category } from '../types/flashcard';
import { Study } from './Study';
import { Library } from './Library';

export function SetDetail() {
  const navigate = useNavigate();
  const { setId } = useParams<{ setId: string }>();
  const [activeTab, setActiveTab] = useState<'study' | 'manage'>('study');
  const [flashcardSet, setFlashcardSet] = useState<FlashcardSet | null>(null);
  const [subcategory, setSubcategory] = useState<Subcategory | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (setId) {
      fetchSetDetails();
    }
  }, [setId]);

  const fetchSetDetails = async () => {
    if (!setId) return;

    const { data, error } = await supabase
      .from('flashcard_sets')
      .select('*, subcategories(*, categories(*))')
      .eq('id', setId)
      .single();

    if (error) {
      console.error('Error fetching flashcard set:', error);
    } else {
      setFlashcardSet(data);
      setSubcategory(data.subcategories as Subcategory);
      setCategory((data.subcategories as any).categories as Category);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm">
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
            <button
              onClick={() => navigate(`/subcategories/${subcategory?.id}`)}
              className="text-blue-500 hover:text-blue-700"
            >
              {subcategory?.name}
            </button>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600">{flashcardSet?.name}</span>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{flashcardSet?.name}</h1>
        {flashcardSet?.description && (
          <p className="text-gray-600">{flashcardSet.description}</p>
        )}
      </div>

      {/* Tabs */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex gap-4 border-b">
          <button
            onClick={() => setActiveTab('study')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'study'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Study
          </button>
          <button
            onClick={() => setActiveTab('manage')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'manage'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Manage Cards
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === 'study' && setId && (
          <Study setId={setId} />
        )}
        {activeTab === 'manage' && setId && (
          <Library setId={setId} />
        )}
      </div>
    </div>
  );
}
