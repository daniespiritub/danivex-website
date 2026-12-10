import { openConsentPreferences } from './language.js'
import './legal.css'

const WORDS = {
  es: { privacy: 'Privacidad', cookies: 'Cookies', prefs: 'Preferencias de cookies', terms: 'Términos de uso', legal: 'Aviso legal', note: 'DaniVex.com no está afiliado a Garena ni a Free Fire. DaiD es un programa gratuito para Windows.' },
  pt: { privacy: 'Privacidade', cookies: 'Cookies', prefs: 'Preferências de cookies', terms: 'Termos de uso', legal: 'Aviso legal', note: 'DaniVex.com não é afiliado à Garena nem ao Free Fire. DaiD é um programa gratuito para Windows.' },
  en: { privacy: 'Privacy', cookies: 'Cookies', prefs: 'Cookie preferences', terms: 'Terms of use', legal: 'Legal notice', note: 'DaniVex.com is not affiliated with Garena or Free Fire. DaiD is a free program for Windows.' },
}

// Legal links shown at the bottom of every page (privacy, cookies, terms, legal notice, consent).
export default function LegalFooter({ language = 'es', compact = false }) {
  const w = WORDS[language] || WORDS.es
  return (
    <footer className="legal-footer" data-companion-section="footer">
      <nav aria-label={w.legal}>
        <a href="/privacy">{w.privacy}</a>
        <a href="/cookies">{w.cookies}</a>
        <button type="button" onClick={openConsentPreferences}>{w.prefs}</button>
        <a href="/terms">{w.terms}</a>
        <a href="/legal">{w.legal}</a>
      </nav>
      {!compact && <p>{w.note}</p>}
    </footer>
  )
}
