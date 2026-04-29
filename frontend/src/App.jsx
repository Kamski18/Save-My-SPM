import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Subject from './pages/Subject'
import Chapter from './pages/Chapter'
import Bookmarks from './pages/Bookmarks'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <div className="min-h-full flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/subject/:subjectSlug" element={<Subject />} />
          <Route path="/subject/:subjectSlug/:chapterSlug" element={<Chapter />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
