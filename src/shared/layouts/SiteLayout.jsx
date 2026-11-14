import { Link } from 'react-router-dom'
import { ArrowUpRight, CodeXml } from 'lucide-react'

export function SiteLayout({ children }) {
  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <header className="site-header wrap">
      <Link className="brand" to="/" aria-label="Código a Voluntad, inicio"><span className="brand-symbol"><CodeXml /></span><span>código a<br /><strong>voluntad<span className="brand-dot">.</span></strong></span></Link>
      <nav aria-label="Navegación principal"><a href="/#proyectos">Explorar proyectos <ArrowUpRight size={16} /></a><a href="/#como-funciona">Cómo funciona</a></nav>
      <a className="button button-small" href="/#sumate">Encontrá tu lugar <ArrowUpRight size={17} /></a>
    </header>
    <main id="contenido">{children}</main>
    <footer className="site-footer wrap"><span>código a voluntad<span className="brand-dot"> ✳</span></span><p>Hecho para conectar. Creado para compartir.</p><span>UTN FRBA · Grupo 08 · 2026</span></footer>
  </>
}
