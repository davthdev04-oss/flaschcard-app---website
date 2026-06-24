import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Categories } from './pages/Categories';
import { Subcategories } from './pages/Subcategories';
import { FlashcardSets } from './pages/FlashcardSets';
import { SetDetail } from './pages/SetDetail';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link to="/" className="text-2xl font-bold text-blue-600">
                Flashcard App
              </Link>
            </div>
          </div>
        </nav>
        <Routes>
          <Route path="/" element={<Categories />} />
          <Route path="/categories/:categoryId" element={<Subcategories />} />
          <Route path="/subcategories/:subcategoryId" element={<FlashcardSets />} />
          <Route path="/sets/:setId" element={<SetDetail />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
