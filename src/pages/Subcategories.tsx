import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Edit, Folder, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Subcategory, Category } from '../types/flashcard';

export function Subcategories() {
  const navigate = useNavigate();
  const { categoryId } = useParams<{ categoryId: string }>();
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null);
  const [name, setName] = useState('');
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (categoryId) {
      fetchCategory();
      fetchSubcategories();
    }
  }, [categoryId]);

  const fetchCategory = async () => {
    if (!categoryId) return;

    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('id', categoryId)
      .single();

    if (error) {
      console.error('Error fetching category:', error);
    } else {
      setCategory(data);
    }
  };

  const fetchSubcategories = async () => {
    if (!categoryId) return;

    const { data, error } = await supabase
      .from('subcategories')
      .select('*')
      .eq('category_id', categoryId)
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching subcategories:', error);
    } else {
      setSubcategories(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingSubcategory) {
      const { error } = await supabase
        .from('subcategories')
        .update({ name })
        .eq('id', editingSubcategory.id);

      if (error) console.error('Error updating subcategory:', error);
    } else {
      const { error } = await supabase.from('subcategories').insert([
        { category_id: categoryId, name }
      ]);

      if (error) console.error('Error creating subcategory:', error);
    }

    resetForm();
    fetchSubcategories();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This will cascade to all flashcard sets and flashcards within this subcategory.`)) return;

    const { error } = await supabase.from('subcategories').delete().eq('id', id);

    if (error) console.error('Error deleting subcategory:', error);
    fetchSubcategories();
  };

  const handleEdit = (subcategory: Subcategory) => {
    setEditingSubcategory(subcategory);
    setName(subcategory.name);
    setShowForm(true);
  };

  const resetForm = () => {
    setName('');
    setEditingSubcategory(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  const searchFilter = subcategories.filter((categories)=>{
    let name = categories.name.toLowerCase()

    return name.includes(search.toLowerCase())
  })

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
        <span className="text-gray-600">{category?.name}</span>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Subcategories</h1>
        
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
        >
          <Plus size={18} />
          Add Subcategory
        </button>
      </div>
      <div className='py-2 flex justify-center'>
      <input 
        placeholder="Search"
        value={search}
        onChange={(event) => {setSearch(event.target.value)}} 
        className='px-2 w-2/3 border rounded md'
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {searchFilter.map((subcategory) => (
          <div
            key={subcategory.id}
            className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate(`/subcategories/${subcategory.id}`)}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                <Folder className="text-blue-500" size={24} />
                <h3 className="text-xl font-semibold text-gray-800">{subcategory.name}</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEdit(subcategory);
                  }}
                  className="text-blue-500 hover:text-blue-700 transition-colors"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(subcategory.id, subcategory.name);
                  }}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <p className="text-gray-500 text-sm">Click to view flashcard sets</p>
          </div>
        ))}
      </div>

      {subcategories.length === 0 && (
        <div className="text-center text-gray-500 py-12">
          No subcategories yet. Click "Add Subcategory" to create your first one.
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingSubcategory ? 'Edit Subcategory' : 'Add Subcategory'}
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
                  placeholder="e.g., Frontend, Backend, Database"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                >
                  {editingSubcategory ? 'Update' : 'Create'}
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
