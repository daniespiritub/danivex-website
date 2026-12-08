import { useEffect, useRef, useState } from 'react'
import { PiListBold, PiXBold, PiArrowDownBold } from 'react-icons/pi'
import logo from '../assets/logo.webp'
import { copy } from '../data/copy.js'
import { platformCopy } from '../data/ecosystem.js'
import AccountLink from '../account/AccountLink.jsx'

export default function SiteNav({ activeSection, language = 'es', onLanguage, scanner = false, skipTarget }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const nav = useRef(null)
  const toggle = useRef(null)
  const text = copy[language]
  const words = platformCopy[language]
  const prefix = scanner ? '/' : ''
  const items = [
    { href: `${prefix}#sensibilidad`, id: 'sensibilidad', label: text.nav[1] },
    { href: '/player-scanner', id: 'scanner', label: text.primeScanner },
    { href: '/root-redmagic', id: 'redmagic-root', label: 'Root RedMagic' },
    { href: '/root-samsung', id: 'samsung-root', label: 'Root Samsung' },
    { href: `${prefix}#herramientas`, id: 'herramientas', label: 'Tools' },
    { href: `${prefix}#mobilador`, id: 'mobilador', label: 'DAiD' },
    { href: `${prefix}#comunidad`, id: 'comunidad', label: text.community },
  ]
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!open) return undefined
    const close = (event) => {
      if (event.type === 'keydown' && event.key === 'Escape') { setOpen(false); toggle.current?.focus() }
      if (event.type === 'pointerdown' && !nav.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', close) }
  }, [open])
  return (
    <nav className={`navbar${scrolled ? ' is-scrolled' : ''}`} ref={nav} aria-label={words.menu}>
      <span className="nav-progress" aria-hidden="true" />
      <a className="skip-link" href={skipTarget ? `#${skipTarget}` : scanner ? '#player-uid-input' : '#sensibilidad'}>{words.skip}</a>
      <div className="nav-inner">
        <a className="brand" href={scanner ? '/' : '#inicio'} aria-label={`DaniVex · ${words.home}`}>
          <img src={logo} alt="" width="36" height="36" /><span>DANIVEX</span>
        </a>
        <div className="menu" id="site-menu" data-open={open}>
          {items.map((item) => <a key={item.id} href={item.href} onClick={() => setOpen(false)}
            className={activeSection === item.id ? 'active' : ''} aria-current={activeSection === item.id ? 'location' : undefined}>{item.label}</a>)}
          <a className="nav-contact" href={`${prefix}#contacto`} onClick={() => setOpen(false)}>{text.nav[5]}</a>
        </div>
        <div className="nav-actions">
          <AccountLink language={language} />
          {onLanguage && <select aria-label={words.language} value={language} className="language-select" onChange={(e) => onLanguage(e.target.value)}>
            <option value="es">ES</option><option value="pt">PT</option><option value="en">EN</option>
          </select>}
          <a className="nav-cta" href={`${prefix}#descargas`}><PiArrowDownBold aria-hidden="true" /><span>{text.navDownloadCta}</span></a>
          <span data-companion-dock aria-hidden="true" />
          <button ref={toggle} className="nav-toggle" type="button" aria-expanded={open} aria-controls="site-menu"
            aria-label={open ? words.closeMenu : words.menu} onClick={() => setOpen((value) => !value)}>
            {open ? <PiXBold aria-hidden="true" /> : <PiListBold aria-hidden="true" />}
          </button>
        </div>
      </div>
    </nav>
  )
}
