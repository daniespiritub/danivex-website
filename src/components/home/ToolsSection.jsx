import { PiArrowUpRightBold } from 'react-icons/pi'
import { tools, platformCopy } from '../../data/ecosystem.js'
import { toolIcons } from './toolIcons.js'
import daidShot from '../../assets/daid-screens/inicio.webp'
import fastbootShot from '../../assets/redmagic-guide/fastboot-unlocked.webp'
import galaxyShot from '../../assets/samsung-guide/s21-oem-unlocked.webp'
import sensiReadout from '../../assets/sensi-readout.webp'
import { useTilt } from '../../hooks/useTilt.js'

// Arte real de cada herramienta: captura de DAiD, capturas de las guias de root,
// emblemas de rango que usa el Player Scanner y los valores de sensibilidad.
function ToolArt({ id }) {
  if (id === 'mobilador') return <img className="tool-art-shot" src={daidShot} alt="" loading="lazy" decoding="async" />
  if (id === 'redmagic') return <img className="tool-art-shot tool-art-phone" src={fastbootShot} alt="" loading="lazy" decoding="async" />
  if (id === 'samsung') return <img className="tool-art-shot tool-art-phone tool-art-galaxy" src={galaxyShot} alt="" loading="lazy" decoding="async" />
  if (id === 'scanner') {
    return (
      <div className="tool-art-emblems" aria-hidden="true">
        {['heroic', 'grandmaster', 'diamond'].map((rank) => <img key={rank} src={`/ff-emblems/rank-br-${rank}.png`} alt="" loading="lazy" decoding="async" />)}
      </div>
    )
  }
  return <img className="tool-art-shot tool-art-readout" src={sensiReadout} alt="" loading="lazy" decoding="async" />
}

function ToolTile({ tool, language, open, index }) {
  const Icon = toolIcons[tool.icon]
  const tilt = useTilt()
  return (
    <a className={`tool-tile tool-${tool.id}`} href={tool.href} data-reveal style={{ '--i': index }} {...tilt}>
      <div className="tool-art"><ToolArt id={tool.id} /></div>
      <div className="tool-tile-body">
        <h3>{tool.name[language]}</h3>
        <p>{tool.description[language]}</p>
        <div className="tool-tile-foot">
          <span className="tool-tile-platform"><Icon aria-hidden="true" />{tool.platform}</span>
          <span className="tool-tile-cta">{open}<PiArrowUpRightBold aria-hidden="true" /></span>
        </div>
      </div>
    </a>
  )
}

export default function ToolsSection({ language }) {
  const text = platformCopy[language]
  return (
    <section id="herramientas" className="platform-section tools-section" data-companion-section="herramientas" data-companion-side="left">
      <div className="section-heading" data-reveal><h2>{text.toolsHeading}</h2><p>{text.toolsText}</p></div>
      <div className="tool-bento" data-companion-obstacle>
        {tools.map((tool, index) => <ToolTile key={tool.id} tool={tool} language={language} open={text.toolOpen} index={index} />)}
      </div>
    </section>
  )
}
