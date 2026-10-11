import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Subject from './pages/Subject'
import Chapter from './pages/Chapter'
import Bookmarks from './pages/Bookmarks'
import NotFound from './pages/NotFound'

// Four Form 5 chapters shipped with KBSM-era placeholder slugs that matched
// nothing in the KSSM textbook. The titles and slugs are now correct, so the
// old URLs (which were live) redirect rather than 404.
const RENAMED = {
  'bab-6-pengukuhan-negara-dan-bangsa-malaysia': 'bab-6-cabaran-selepas-pembentukan-malaysia',
  'bab-7-sistem-pemerintahan-dan-pentadbiran-malaysia': 'bab-7-membina-kesejahteraan-negara',
  'bab-8-pembangunan-dan-perpaduan-untuk-kesejahteraan': 'bab-8-membina-kemakmuran-negara',
  'bab-9-malaysia-dalam-kerjasama-antarabangsa': 'bab-9-dasar-luar-malaysia',
}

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
          {Object.entries(RENAMED).map(([from, to]) => (
            <Route
              key={from}
              // CHANGED: without this, 'bab-1-Kedaulatan-negara' also matches
              // 'bab-1-kedaulatan-negara' and redirects to itself forever.
              caseSensitive
              path={`/subject/sejarah/${from}`}
              element={<Navigate to={`/subject/sejarah/${to}`} replace />}
            />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}