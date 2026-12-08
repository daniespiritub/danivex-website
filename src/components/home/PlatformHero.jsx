import { PiArrowUpRightBold, PiSlidersHorizontalBold, PiDownloadSimpleBold, PiCaretDownBold } from 'react-icons/pi'
import { platformCopy, tools } from '../../data/ecosystem.js'
import { toolIcons } from './toolIcons.js'
import HeroCanvas from './HeroCanvas.jsx'
import BrandText from './BrandText.jsx'

const WORD = 'DANIVEX'

export default function PlatformHero({ language }) {
  const text = platformCopy[language]
  return (
    <section id="inicio" className="platform-hero" data-companion-section="inicio">
      <HeroCanvas />
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-inner">
        <div className="hero-title-row">
          <div className="hero-copy" data-companion-obstacle>
            <h1 className="hero-word" aria-label="DaniVex">
              {WORD.split('').map((letter, index) => (
                <span key={index} aria-hidden="true" style={{ '--i': index }}>{letter}</span>
              ))}
              <span className="hero-dot" aria-hidden="true">.</span>
            </h1>
            <p className="hero-line">{text.heroLine}</p>
            <div className="hero-actions">
              <a className="btn primary cut" href="#sensibilidad"><PiSlidersHorizontalBold aria-hidden="true" />{text.ctaSensi}</a>
              <a className="btn ghost cut" href="#descargas"><PiDownloadSimpleBold aria-hidden="true" /><span><BrandText>{text.ctaDaid}</BrandText></span></a>
            </div>
          </div>
          <div data-companion-anchor data-companion-framing="portrait" aria-hidden="true" />
        </div>
        <div className="hero-shortcuts" aria-label={text.tools} data-companion-obstacle>
          {tools.map((tool, index) => {
            const Icon = toolIcons[tool.icon]
            return <a key={tool.id} href={tool.href} className={`hero-shortcut shortcut-${tool.id}`} style={{ '--i': index }}>
              <Icon className="shortcut-icon" aria-hidden="true" />
              <span><strong>{tool.name[language]}</strong><small>{tool.platform}</small></span>
              <PiArrowUpRightBold className="shortcut-arrow" aria-hidden="true" />
            </a>
          })}
        </div>
      </div>
      <a className="hero-scroll" href="#sensibilidad"><span>{text.scroll}</span><PiCaretDownBold aria-hidden="true" /></a>
    </section>
  )
}
