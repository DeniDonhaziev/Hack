import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { HomePage } from './pages/HomePage'
import { AkhmadPage } from './pages/AkhmadPage'
import { CulturePage } from './pages/CulturePage'
import { GuidePage } from './pages/GuidePage'
import './index.css'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/akhmad" element={<AkhmadPage />} />
            <Route path="/culture" element={<CulturePage />} />
            <Route path="/guide" element={<GuidePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="site-footer">
          <p>Музей ЧГУ им. А.А. Кадырова · Горы. Память. Народ.</p>
        </footer>
      </div>
    </BrowserRouter>
  )
}
