import { useState } from 'react'
import { PiArrowUpRightBold, PiDownloadSimpleBold, PiCoffeeBold, PiWindowsLogoBold, PiCheckBold, PiCopyBold } from 'react-icons/pi'
import screenInicio from '../../assets/daid-screens/inicio.webp'
import screenMapeador from '../../assets/daid-screens/mapeador.webp'
import screenAcerca from '../../assets/daid-screens/acerca-de.webp'
import daidLogo from '../../assets/daid-logo.webp'
import { mobilador, platformCopy } from '../../data/ecosystem.js'
import { copy } from '../../data/copy.js'
import { reactCompanion } from '../../companion/config.js'
import { useTilt } from '../../hooks/useTilt.js'
import BrandText from './BrandText.jsx'

const screens = [screenInicio, screenMapeador, screenAcerca]

function Wordmark() {
  return <>DA<span className="daid-wordmark-ai">i</span>D</>
}

// Published hash of the installer, so anyone can check their download is the original.
function InstallerHash({ daid }) {
  const [copied, setCopied] = useState(false)
  const copyHash = async (event) => {
    // Read the element before awaiting: React clears currentTarget afterwards.
    const code = event.currentTarget.parentElement.querySelector('code')
    const done = () => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
    try {
      await navigator.clipboard.writeText(mobilador.sha256)
      done()
    } catch {
      // Clipboard API blocked: select the code and try the legacy copy command.
      const range = document.createRange()
      range.selectNodeContents(code)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
      try { if (document.execCommand('copy')) done() } catch { /* The code stays selected for a manual copy. */ }
    }
  }
  return (
    <div className="daid-hash">
      <p className="daid-hash-label">{daid.shaLabel}</p>
      <div className="daid-hash-row">
        <code translate="no">{mobilador.sha256}</code>
        <button type="button" className="daid-hash-copy" onClick={copyHash} aria-live="polite">
          {copied ? <PiCheckBold aria-hidden="true" /> : <PiCopyBold aria-hidden="true" />}
          <span>{copied ? daid.shaCopied : daid.shaCopy}</span>
        </button>
      </div>
      <p className="daid-hash-hint">{daid.shaHint}</p>
    </div>
  )
}

export default function MobiladorSection({ language, pageLink = true }) {
  const [screen, setScreen] = useState(0)
  const tilt = useTilt(6)
  const text = copy[language]
  const words = platformCopy[language]
  const daid = words.daid
  const alt = [text.mobiladorShotHome, text.mobiladorShotProfiles, text.mobiladorShotAbout]
  return (
    <>
      <section id="mobilador" className="mobilador-section daid-section" data-companion-section="mobilador" data-companion-side="right">
        <p className="daid-watermark" aria-hidden="true">DAiD</p>
        <div className="platform-section">
          <div className="product-heading" data-companion-obstacle data-reveal>
            <img src={daidLogo} alt="" width="52" height="52" loading="lazy" />
            <div className="daid-title">
              <span className="daid-tagline">{mobilador.tagline}</span>
              <h2 className="daid-wordmark" aria-label={mobilador.name}><Wordmark /></h2>
            </div>
            <span><PiWindowsLogoBold aria-hidden="true" /> {mobilador.platform} · v{mobilador.version}</span>
          </div>
          <div className="mobilador-showcase">
            <div className="mobilador-copy" data-companion-obstacle data-reveal>
              <p className="daid-fullname">{mobilador.fullName}</p>
              <h3>{words.mobileToPc}</h3>
              <p>{words.mobiladorText}</p>
              <ul className="daid-specs" aria-label={mobilador.name}>
                {daid.specs.map((spec) => <li key={spec}>{spec}</li>)}
              </ul>
              <ul className="mobilador-profiles">{text.mobiladorProfiles.map((feature) => <li key={feature}><PiCheckBold aria-hidden="true" />{feature}</li>)}</ul>
              <div className="daid-actions">
                <a className="btn primary cut" href={mobilador.downloadUrl} download><PiDownloadSimpleBold aria-hidden="true" /><span><BrandText>{text.mobiladorShowcaseCta}</BrandText></span></a>
                <a className="btn ghost cut" href="#descargas">{daid.howTo}</a>
              </div>
            </div>
            <div className="product-preview" data-companion-obstacle data-reveal>
              <div className="preview-tabs" role="tablist" aria-label={mobilador.name}>
                {words.screenTabs.map((label, index) => <button type="button" role="tab" key={index} id={`screen-tab-${index}`}
                  aria-controls="mobilador-screen" aria-selected={screen === index} tabIndex={screen === index ? 0 : -1}
                  onKeyDown={(e) => {
                    const next = e.key === 'ArrowRight' ? (screen + 1) % 3 : e.key === 'ArrowLeft' ? (screen + 2) % 3 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : null
                    if (next !== null) { e.preventDefault(); setScreen(next); document.getElementById(`screen-tab-${next}`)?.focus() }
                  }} onClick={() => { setScreen(index); reactCompanion('CHANGE') }}>{label}</button>)}
              </div>
              <div className="product-screen daid-screen" role="tabpanel" id="mobilador-screen" aria-labelledby={`screen-tab-${screen}`} {...tilt}>
                <a href={screens[screen]} target="_blank" rel="noreferrer">
                  <img src={screens[screen]} alt={alt[screen]} width="1600" height="1122" loading="lazy" decoding="async" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="descargas" className="platform-section downloads-section" data-companion-section="descargas" data-companion-side="left">
        <div className="section-heading" data-reveal><h2>{words.downloadTitle}</h2><p>{text.downloadsText}</p></div>
        <article className="release-row" data-companion-obstacle data-reveal>
          <img src={daidLogo} alt="" width="64" height="64" loading="lazy" />
          <div className="release-identity"><h3 className="daid-wordmark" aria-label={mobilador.name}><Wordmark /></h3><p>{text.mobiladorNote}</p>
            <div className="release-links">
              <a href={mobilador.releaseUrl} target="_blank" rel="noreferrer">{words.release} <PiArrowUpRightBold aria-hidden="true" /></a>
              <a href={mobilador.kofiUrl} target="_blank" rel="noreferrer"><PiCoffeeBold aria-hidden="true" /> {daid.kofi}</a>
              {pageLink && <a href="/daid">{daid.faqLink} <PiArrowUpRightBold aria-hidden="true" /></a>}
            </div>
          </div>
          <div className="release-version"><span>{words.version}</span><strong>{mobilador.version}</strong></div>
          <a className="btn primary cut" href={mobilador.downloadUrl} download><PiDownloadSimpleBold aria-hidden="true" />{text.navDownloadCta}</a>
        </article>
        <div className="daid-install" data-reveal>
          <h3>{daid.install}</h3>
          <ol>{daid.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          {mobilador.sha256 && <InstallerHash daid={daid} />}
          <p className="daid-credits">{daid.credits}</p>
        </div>
      </section>
    </>
  )
}
