import { platformCopy } from '../../data/ecosystem.js'

// Cinta de transicion entre el hero y las herramientas: texto gigante en
// movimiento continuo. Decorativa (la informacion ya esta en el menu y el hero).
export default function Marquee({ language }) {
  const items = platformCopy[language].marquee
  const run = (key) => (
    <div className="marquee-run" key={key} aria-hidden="true">
      {items.map((item) => <span key={item}>{item.split('DAiD').flatMap((part, i) => i ? [<b key={i}>DAiD</b>, part] : [part])}<i /></span>)}
    </div>
  )
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">{run('a')}{run('b')}</div>
    </div>
  )
}
