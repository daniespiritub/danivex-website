import { FaDiscord, FaInstagram, FaTiktok, FaWhatsapp } from 'react-icons/fa'
import { PiArrowUpRightBold } from 'react-icons/pi'
import { platformCopy, socialLinks } from '../../data/ecosystem.js'
import { copy } from '../../data/copy.js'
import logo from '../../assets/logo.webp'

export default function CommunitySection({ language }) {
  const text = copy[language]
  const words = platformCopy[language]
  return (
    <>
      <section id="comunidad" className="community-section" data-companion-section="comunidad" data-companion-side="left">
        <div className="community-stripes" aria-hidden="true" />
        <div className="platform-section community-inner">
          <div className="community-copy" data-companion-obstacle data-reveal>
            <h2>{words.joinTitle}</h2>
            <p>{words.communityText}</p>
            <a className="btn light cut community-cta" href={socialLinks.discord} target="_blank" rel="noreferrer"><FaDiscord aria-hidden="true" />{words.joinCta}</a>
          </div>
          <div className="community-channels" data-companion-obstacle data-reveal>
            <a className="community-link discord" href={socialLinks.discord} target="_blank" rel="noreferrer"><FaDiscord aria-hidden="true" /><strong>{text.discordServer}</strong><PiArrowUpRightBold aria-hidden="true" /></a>
            <a className="community-link whatsapp" href={socialLinks.whatsapp} target="_blank" rel="noreferrer"><FaWhatsapp aria-hidden="true" /><strong>{text.whatsapp}</strong><PiArrowUpRightBold aria-hidden="true" /></a>
            <a className="community-link" href={socialLinks.instagram} target="_blank" rel="noreferrer"><FaInstagram aria-hidden="true" /><strong>{text.instagram}</strong><PiArrowUpRightBold aria-hidden="true" /></a>
            <a className="community-link" href={socialLinks.tiktokMain} target="_blank" rel="noreferrer"><FaTiktok aria-hidden="true" /><strong>{text.tiktokMain}</strong><PiArrowUpRightBold aria-hidden="true" /></a>
            <a className="community-link" href={socialLinks.tiktokSecond} target="_blank" rel="noreferrer"><FaTiktok aria-hidden="true" /><strong>{text.tiktokSecond}</strong><PiArrowUpRightBold aria-hidden="true" /></a>
          </div>
        </div>
      </section>
      <section id="contacto" className="contact-section" data-companion-section="contacto" aria-label={words.connect}>
        <p className="footer-wordmark" aria-hidden="true" data-reveal>DANIVEX</p>
      </section>
      <footer className="site-footer" data-companion-section="footer">
        <div className="site-footer-brand"><img src={logo} alt="" width="28" height="28" /><span>{text.footerRights(new Date().getFullYear())}</span></div>
        <nav className="site-footer-links" aria-label={text.nav[0]}>
          <a href="#inicio">{text.nav[0]}</a><a href="#sensibilidad">{text.nav[1]}</a><a href="/player-scanner">{text.primeScanner}</a><a href="/daid">DAiD</a><a href="/root-redmagic">Root RedMagic</a><a href="/root-samsung">Root Samsung</a>
          <a href="/companion/CREDITS.txt" target="_blank" rel="noreferrer">{language === 'en' ? '3D credits' : 'Créditos 3D'}</a>
          <a href="/privacy">{language === 'en' ? 'Privacy' : language === 'pt' ? 'Privacidade' : 'Privacidad'}</a>
        </nav>
      </footer>
    </>
  )
}
