import { useEffect, useState } from 'react'
import SiteNav from '../components/SiteNav.jsx'
import LegalFooter from '../legal/LegalFooter.jsx'
import { LEGAL_DOCS, LEGAL_ROUTES } from '../legal/documents.js'
import { docLanguage, fillParts, formatUpdated, visibleItems } from '../legal/render.js'
import { preferredLanguage } from '../legal/language.js'
import '../legal/legal.css'

function Inline({ text, lang }) {
  return fillParts(text, lang).map((part, index) => typeof part === 'string'
    ? part : <span className="legal-missing" key={index}>{part.label}</span>)
}

function Block({ item, lang }) {
  if (typeof item === 'string') return <p><Inline text={item} lang={lang} /></p>
  if (item.list) return <ul>{visibleItems(item.list).map((li) => <li key={li}><Inline text={li} lang={lang} /></li>)}</ul>
  if (item.table) {
    return (
      <div className="legal-table-wrap">
        <table>
          <thead><tr>{item.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{item.table.rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i} data-label={item.table.head[i]}><Inline text={cell} lang={lang} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    )
  }
  return null
}

const TOC = {
  es: { privacy: 'Privacidad', cookies: 'Cookies', terms: 'Términos', legal: 'Aviso legal', updated: 'Última actualización' },
  en: { privacy: 'Privacy', cookies: 'Cookies', terms: 'Terms', legal: 'Legal notice', updated: 'Last updated' },
}

export default function LegalPage({ doc: id }) {
  const [lang, setLang] = useState('es')
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setLang(docLanguage(preferredLanguage())))
    return () => window.cancelAnimationFrame(frame)
  }, [])
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const doc = LEGAL_DOCS[id][lang]
  const words = TOC[lang]

  return (
    <>
      <SiteNav scanner skipTarget="main-content" language={lang === 'en' ? 'en' : 'es'} />
      <main id="main-content" className="legal-main" data-companion-obstacle>
        <div className="legal-langs" role="group" aria-label="Idioma / Language">
          <button type="button" aria-pressed={lang === 'es'} onClick={() => setLang('es')}>Español</button>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
        </div>
        <nav className="legal-toc" aria-label={doc.title}>
          {Object.entries(LEGAL_ROUTES).map(([key, href]) => <a key={key} href={href} aria-current={key === id ? 'page' : undefined}>{words[key]}</a>)}
        </nav>
        <h1>{doc.title}</h1>
        <p className="legal-updated">{words.updated}: {formatUpdated(lang)}</p>
        <p><Inline text={doc.intro} lang={lang} /></p>
        {doc.sections.map((section) => (
          <section key={section.h}>
            <h2>{section.h}</h2>
            {section.body.map((item, index) => <Block key={index} item={item} lang={lang} />)}
          </section>
        ))}
      </main>
      <LegalFooter language={lang} />
    </>
  )
}
