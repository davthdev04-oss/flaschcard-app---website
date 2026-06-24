import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; 
import { Plus, Trash2, Edit, Folder } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Category } from '../types/flashcard';

export function Categories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [subCatCounts, setSubCatCounts] = useState<Record<string,number>>({})
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetchCategories();
    fetchCatCount();
  }, []);

  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching categories:', error);
    } else {
      setCategories(data || []);
    }
    setLoading(false);
  };

  const fetchCatCount = async () => {
  const { data, error } = await supabase
    .from('subcategories')
    .select('category_id');

    if (error) {
    console.error(error);
    return;
  }
  
  const counts: Record<string, number> = {};

  data?.forEach((subcat)=>{
    counts[subcat.category_id] = 
    (counts[subcat.category_id] || 0 ) + 1;
  })

  setSubCatCounts(counts)
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingCategory) {
      const { error } = await supabase
        .from('categories')
        .update({ name })
        .eq('id', editingCategory.id);

      if (error) console.error('Error updating category:', error);
    } else {
      const { error } = await supabase.from('categories').insert([{ name }]);

      if (error) console.error('Error creating category:', error);
    }

    resetForm();
    fetchCategories();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This will cascade to all subcategories, flashcard sets, and flashcards within this category.`)) return;

    const { error } = await supabase.from('categories').delete().eq('id', id);

    if (error) console.error('Error deleting category:', error);
    fetchCategories();
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setName(category.name);
    setShowForm(true);
  };

  const resetForm = () => {
    setName('');
    setEditingCategory(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  const filteredCategories = categories.filter((category)=>{
   let name = category.name.toLowerCase()
   
   
   return name.includes(search.toLowerCase())
  })

  return (
    <div className="p-8 max-w-6xl mx-auto ">
      <input
       value={search}
       onChange={(event) => {
       setSearch(event.target.value);}}
       className="w-2/3 border rounded-md px-2 border-blue-300 py-1 flex"
       placeholder="Search"
    />
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Categories</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCategories.map((category) => (
          <div
            key={category.id}
            className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate(`/categories/${category.id}`)}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                <Folder className="text-blue-500" size={24} />
                <h3 className="text-xl font-semibold text-gray-800">{category.name}</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEdit(category);
                  }}
                  className="text-blue-500 hover:text-blue-700 transition-colors"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(category.id, category.name);
                  }}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <p>{subCatCounts[category.id] || 0 } subcategories</p>
            <p className="text-gray-500 text-sm">Click to view subcategories</p>

          </div>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="text-center text-gray-500 py-12">
          No categories yet. Click "Add Category" to create your first one.
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingCategory ? 'Edit Category' : 'Add Category'}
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
                  placeholder="e.g., Programming, Languages, Science"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                >
                  {editingCategory ? 'Update' : 'Create'}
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
