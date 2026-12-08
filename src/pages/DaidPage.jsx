import SiteNav from '../components/SiteNav.jsx'
import MobiladorSection from '../components/home/MobiladorSection.jsx'
import { daidFaq } from '../data/daid-faq.js'
import { socialLinks } from '../data/ecosystem.js'
import '../styles/daid-page.css'

// Pagina propia de DAiD (antes DaniVex Mobilador): misma seccion que la home,
// mas una introduccion y preguntas frecuentes para quien busca el programa.
export default function DaidPage() {
  return (
    <>
      <SiteNav scanner skipTarget="main-content" />
      <main id="main-content" className="daid-page platform-page">
        <header className="platform-section daid-page-hero">
          <p className="daid-page-eyebrow">Programa gratis para Windows · antes DaniVex Mobilador</p>
          <h1>DAiD: juega Free Fire en el PC con tu Android</h1>
          <p>
            DAiD muestra y controla tu teléfono Android desde Windows con muy poca latencia: espejo de pantalla hasta 120 fps,
            mapeo de teclado y mouse listo para Free Fire y herramientas para tu teléfono. Es el sucesor de DaniVex Mobilador
            y es gratis.
          </p>
        </header>
        <MobiladorSection language="es" pageLink={false} />
        <section className="platform-section daid-faq" aria-labelledby="daid-faq-title">
          <div className="section-heading"><h2 id="daid-faq-title">Preguntas frecuentes sobre DAiD</h2></div>
          <div className="daid-faq-list">
            {daidFaq.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <p className="daid-faq-more">
            ¿Otra duda? Pregunta en el <a href={socialLinks.discord} target="_blank" rel="noreferrer">Discord de DaniVex</a> o
            ajusta tu <a href="/#sensibilidad">sensibilidad de Free Fire</a> antes de jugar.
          </p>
        </section>
      </main>
    </>
  )
}
