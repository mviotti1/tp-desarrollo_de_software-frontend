import { Route, Routes } from 'react-router-dom'
import { HomePage } from '../features/home/pages/HomePage.jsx'
import { SiteLayout } from '../shared/layouts/SiteLayout.jsx'

export function App() {
  return <SiteLayout><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="*" element={<section className="not-found"><h1>Por acá todavía no hay código.</h1><a className="button" href="/">Volver al inicio ↗</a></section>} />
  </Routes></SiteLayout>
}
