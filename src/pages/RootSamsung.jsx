import { useState } from 'react'
import SiteNav from '../components/SiteNav.jsx'
import '../styles/redmagic-root.css'
import { socialLinks } from '../data/ecosystem.js'
import { samsungRootFaq } from '../data/samsung-root-faq.js'
import oemUnlocked from '../assets/samsung-guide/s21-oem-unlocked.webp'
import softwareInfo from '../assets/samsung-guide/s21-software-info.webp'

// Captura real del telefono (no mockups), angosta porque es una pantalla vertical.
function Shot({ src, alt, caption }) {
  return (
    <figure className="rm-shot phone">
      <a href={src} target="_blank" rel="noopener" title="Ver en tamaño completo"><img src={src} alt={alt} width="720" loading="lazy" decoding="async" /></a>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

// Bloque de comandos con boton de copiar (mismo patron que las guias RedMagic).
function Term({ label, children, copy }) {
  const [copied, setCopied] = useState(false)
  async function onCopy() {
    try {
      await navigator.clipboard.writeText(copy)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch { /* clipboard no disponible, no pasa nada */ }
  }
  return (
    <div className="rm-term">
      <div className="rm-term-bar">
        <span>{label}</span>
        {copy && <button type="button" className="rm-term-copy" onClick={onCopy}>{copied ? 'copiado' : 'copiar'}</button>}
      </div>
      <pre>{children}</pre>
    </div>
  )
}

// Comprobador rapido: el modelo y la version de One UI deciden si el bootloader
// se puede desbloquear. Reglas publicas y conservadoras; el veredicto final
// siempre es ver "Desbloqueo OEM" en Opciones de desarrollador.
const ONE_UI = [
  { id: 'old', label: 'One UI 6 o anterior' },
  { id: '7', label: 'One UI 7' },
  { id: '8', label: 'One UI 8 o más nuevo' },
]

function verdict(model, ui) {
  const code = model.trim().toUpperCase().replace(/\s+/g, '').replace(/\/.*$/, '')
  if (!code) return null
  if (ui === '8') return { tone: 'no', title: 'No se puede', text: 'One UI 8 eliminó el desbloqueo del bootloader en todas las regiones, y Samsung no deja volver a una versión anterior del bootloader.' }
  if (/^(SC-|SCG|SCV)/.test(code)) return { tone: 'no', title: 'No se puede', text: 'Es un modelo de operadora japonesa: viene sin la opción de Desbloqueo OEM.' }
  if (!/^SM-[A-Z]\d{3,4}/.test(code)) return { tone: 'maybe', title: 'Revisa el modelo', text: 'Escríbelo como aparece en Ajustes → Acerca del teléfono, por ejemplo SM-G991B o SM-A546E.' }
  if (/(U1?|W)$/.test(code.replace(/^SM-[A-Z]\d{3,4}/, ''))) return { tone: 'no', title: 'No se puede', text: 'Los modelos de Estados Unidos y Canadá (terminados en U, U1 o W) tienen el bootloader bloqueado de fábrica.' }
  return { tone: 'yes', title: 'Probablemente sí', text: 'Tu modelo y tu versión permiten desbloquear. Confírmalo en el paso 03: si ves "Desbloqueo OEM" en Opciones de desarrollador, adelante. Y no actualices a One UI 8 antes de terminar.' }
}

function UnlockCheck() {
  const [model, setModel] = useState('')
  const [ui, setUi] = useState('old')
  const result = verdict(model, ui)
  return (
    <div className="rm-check">
      <div className="rm-check-fields">
        <label>
          <span>Modelo</span>
          <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="SM-G991B" autoComplete="off" spellCheck="false" />
        </label>
        <label>
          <span>Versión de One UI</span>
          <select value={ui} onChange={(e) => setUi(e.target.value)}>
            {ONE_UI.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </label>
      </div>
      <div className={`rm-check-result ${result ? result.tone : 'idle'}`} aria-live="polite">
        {result
          ? <><b>{result.title}</b><p>{result.text}</p></>
          : <p>Escribe tu modelo (Ajustes → Acerca del teléfono → Nombre del modelo / Número de modelo).</p>}
      </div>
    </div>
  )
}

const ODIN_SLOTS = [
  { slot: 'BL', file: 'BL_….tar.md5', note: 'Del firmware original' },
  { slot: 'AP', file: 'magisk_patched-….tar', note: 'El que parcheaste con Magisk, NO el AP original' },
  { slot: 'CP', file: 'CP_….tar.md5', note: 'Del firmware original (las tablets solo Wi-Fi no tienen CP)' },
  { slot: 'CSC', file: 'CSC_….tar.md5', note: 'El CSC normal, NO el HOME_CSC: la primera vez hay que borrar datos' },
]

const RECURSOS = [
  { tool: 'Samsung USB Driver', use: 'Que Windows reconozca el teléfono', href: 'https://developer.samsung.com/android-usb-driver', label: 'developer.samsung.com (oficial Samsung)' },
  { tool: 'Platform-Tools', use: 'adb para pasar archivos sin corromperlos', href: 'https://developer.android.com/tools/releases/platform-tools', label: 'developer.android.com (oficial Google)' },
  { tool: 'Magisk', use: 'Parchear el AP y dar root', href: 'https://github.com/topjohnwu/Magisk/releases', label: 'github.com/topjohnwu (oficial)' },
  { tool: 'Bifrost', use: 'Bajar tu firmware directo de los servidores de Samsung', href: 'https://github.com/zacharee/SamloaderKotlin/releases', label: 'github.com/zacharee (código abierto)' },
  { tool: 'Odin3 v3.14.4', use: 'Flashear el firmware en modo Download', href: null, label: 'Samsung no lo publica: bájalo de una fuente conocida (SamMobile, XDA) y pásalo por VirusTotal' },
  { tool: 'Guía oficial de Magisk', use: 'La referencia de todo este método', href: 'https://topjohnwu.github.io/Magisk/install.html', label: 'topjohnwu.github.io/Magisk (sección Samsung)' },
]

const TROUBLESHOOTING = [
  { p: 'No aparece "Desbloqueo OEM" en Opciones de desarrollador', why: 'Estado KG/RMM "Prenormal" (los primeros 7 días tras configurar), modelo de EE. UU./Canadá, o One UI 8', s: 'Deja el teléfono encendido 7 días con internet y sin reiniciar; si es EE. UU. o One UI 8, no hay forma' },
  { p: 'En modo Download no sale la opción de desbloqueo', why: 'No activaste Desbloqueo OEM antes de apagar', s: 'Arranca normal, actívalo en Opciones de desarrollador y vuelve a entrar' },
  { p: 'Odin no detecta el teléfono (no sale COM)', why: 'Falta el driver de Samsung, cable solo de carga, o Smart Switch acaparando el puerto', s: 'Instala el Samsung USB Driver, cambia a un cable de datos y cierra Smart Switch' },
  { p: '"Only official released binaries are allowed to be flashed"', why: 'El bootloader todavía no aceptó imágenes no oficiales (no se conectó a internet tras desbloquear)', s: 'Configura el teléfono con internet y confirma que Desbloqueo OEM aparece activado y en gris' },
  { p: 'Odin falla con "SW REV CHECK FAIL"', why: 'El firmware que bajaste tiene un bootloader (binario) más viejo que el del teléfono', s: 'Usa tu misma versión o una más nueva, nunca una más vieja (y nunca One UI 8)' },
  { p: 'El archivo parcheado da error en Odin', why: 'Se corrompió al copiarlo por cable con el explorador (MTP)', s: 'Pásalo con adb pull, como en el paso 06' },
  { p: 'Se queda en el logo de Samsung después de flashear', why: 'Quedaron datos viejos y hace falta un borrado', s: 'Entra a Recovery (Vol+ y Power con el cable a la PC) y haz Wipe data/factory reset' },
  { p: 'adb shell su -c id devuelve Permission denied', why: 'Magisk aún no le dio permiso a la Shell', s: 'Magisk → Superusuario → activa [SharedUID] Shell, o acepta el aviso en pantalla' },
]

export default function RootSamsung() {
  return (
    <>
      <SiteNav scanner activeSection="samsung-root" skipTarget="main-content" />
      <main id="main-content" className="rm-main" data-companion-obstacle>

        <section className="rm-hero">
          <div className="rm-eyebrow-row">
            <span className="rm-eyebrow">Guía DaniVex · gratis</span>
            <span className="rm-eyebrow rm-eyebrow-alt">Galaxy S, A, M, Z y Tab</span>
          </div>
          <h1>Root a tu Samsung Galaxy<br /><em>sin pagar un centavo.</em></h1>
          <p className="lead">Desbloquear el bootloader y rootear un Galaxy con Magisk y Odin, con el método oficial de Magisk explicado paso a paso en español. Antes de nada, revisa si tu modelo se puede: Samsung cerró la puerta en One UI 8 y en los modelos de Estados Unidos.</p>
          <div className="rm-stats">
            <div className="rm-stat"><b>$0</b><span>costo real</span></div>
            <div className="rm-stat"><b>1-2h</b><span>tiempo estimado</span></div>
            <div className="rm-stat"><b>0x1</b><span>Knox, para siempre</span></div>
          </div>

          <figure className="rm-hero-shot">
            <a href={oemUnlocked} target="_blank" rel="noopener" title="Ver en tamaño completo"><img src={oemUnlocked} alt="Opciones de desarrollador de un Galaxy S21 mostrando Desbloqueo para OEM: El cargador de arranque ya está desbloqueado" width="720" /></a>
            <figcaption>Captura real de un Galaxy S21 con el bootloader desbloqueado — no es una recreación.</figcaption>
          </figure>
        </section>

        <div className="rm-toc">
          <p>En esta guía</p>
          <ol>
            <li><a href="#requisitos">00 · Antes de empezar</a></li>
            <li><a href="#compatible">01 · ¿Tu Samsung se puede?</a></li>
            <li><a href="#fase-pc">02 · Preparar la PC</a></li>
            <li><a href="#fase-oem">03 · Activar Desbloqueo OEM</a></li>
            <li><a href="#fase-unlock">04 · Desbloquear el bootloader</a></li>
            <li><a href="#fase-firmware">05 · Bajar tu firmware</a></li>
            <li><a href="#fase-magisk">06 · Parchear con Magisk</a></li>
            <li><a href="#fase-odin">07 · Flashear con Odin</a></li>
            <li><a href="#fase-verificar">08 · Verificar el root</a></li>
            <li><a href="#actualizar">09 · Actualizar sin perder root</a></li>
            <li><a href="#resumen">10 · Trabas y soluciones</a></li>
            <li><a href="#faq">11 · Preguntas frecuentes</a></li>
            <li><a href="#recursos">12 · Recursos</a></li>
            <li><a href="#ayuda">13 · ¿Te trabaste?</a></li>
          </ol>
        </div>

        <section className="rm-phase" id="requisitos">
          <div className="rm-phase-head"><span className="rm-phase-num">00</span><div><h2>Antes de empezar</h2><p className="sub">Lo que necesitas, y lo que tienes que aceptar</p></div></div>
          <ul>
            <li>PC con <strong>Windows 10/11</strong>.</li>
            <li>Cable USB <strong>de datos</strong> en buen estado (de preferencia el original).</li>
            <li>El teléfono con batería arriba del 60%.</li>
            <li>Unos 15 GB libres en la PC para el firmware.</li>
            <li>Un respaldo completo de fotos, chats y archivos.</li>
          </ul>
          <div className="rm-callout">
            <span className="tag">Leer esto primero</span>
            <p>Desbloquear el bootloader <strong>borra todo el teléfono</strong>, y la primera instalación de Magisk lo vuelve a borrar. Además, Samsung marca el contador <strong>Knox en 0x1 de forma permanente</strong>: dejan de funcionar Samsung Wallet/Pay, Carpeta Segura y Samsung Pass, aunque después quites el root, y puedes perder la garantía. Nadie te puede garantizar cero riesgo; nosotros tampoco. Si sigues los pasos con calma, el riesgo es bajo.</p>
          </div>
        </section>

        <section className="rm-phase" id="compatible">
          <div className="rm-phase-head"><span className="rm-phase-num">01</span><div><h2>¿Tu Samsung se puede rootear?</h2><p className="sub">Compruébalo antes de borrar nada</p></div></div>
          <p>Mira tu modelo en <strong>Ajustes → Acerca del teléfono</strong> y tu versión en <strong>Acerca del teléfono → Información de software → Versión de One UI</strong>.</p>
          <Shot src={softwareInfo} alt="Información de software de un Galaxy S21: Versión de One UI 7.0, Android 15 y número de compilación AP3A.240905.015.A2.G991BXXSGHYH1" caption="Información de software de un S21 real: One UI 7.0, así que todavía se puede." />
          <UnlockCheck />
          <div className="rm-snagfix">
            <div className="line" />
            <div className="boxes">
              <div className="rm-box snag"><span className="tag">One UI 8 cierra la puerta</span><p>Desde <strong>One UI 8</strong>, Samsung eliminó la opción de Desbloqueo OEM en todas las regiones. Y como el bootloader de Samsung no permite volver a una versión anterior, un Galaxy que ya se actualizó a One UI 8 no se puede desbloquear.</p></div>
              <div className="rm-box fix"><span className="tag">Si todavía no actualizaste</span><p>Si tu Galaxy sigue en One UI 7 o anterior, <strong>no lo actualices</strong> hasta terminar esta guía. Desactiva las actualizaciones automáticas en Ajustes → Actualización de software.</p></div>
            </div>
          </div>
        </section>

        <section className="rm-phase" id="fase-pc">
          <div className="rm-phase-head"><span className="rm-phase-num">02</span><div><h2>Preparar la PC</h2><p className="sub">Cuatro herramientas, todas gratis</p></div></div>
          <p>Descarga e instala lo siguiente (enlaces en <a href="#recursos">Recursos</a>):</p>
          <ul>
            <li><strong>Samsung USB Driver</strong>: para que Windows y Odin reconozcan el teléfono.</li>
            <li><strong>Platform-Tools</strong> de Google: trae <code className="mono">adb</code>. Descomprímelo en <code className="mono">C:\platform-tools</code> y abre PowerShell en esa carpeta.</li>
            <li><strong>Odin3 v3.14.4</strong>: el programa con el que se flashea un Samsung. Descomprímelo y ejecútalo como administrador.</li>
            <li><strong>Bifrost</strong>: baja el firmware original directo de los servidores de Samsung.</li>
          </ul>
          <p>Cierra <strong>Samsung Smart Switch</strong> si lo tienes instalado: toma el puerto USB y Odin no detecta el teléfono.</p>
        </section>

        <section className="rm-phase" id="fase-oem">
          <div className="rm-phase-head"><span className="rm-phase-num">03</span><div><h2>Activar Desbloqueo OEM</h2><p className="sub">El interruptor que decide todo</p></div></div>
          <p>Ve a <strong>Ajustes → Acerca del teléfono → Información de software</strong> y toca 7 veces <strong>Número de compilación</strong> hasta que diga que el modo desarrollador está activado. Luego entra a <strong>Ajustes → Opciones de desarrollador</strong> y activa:</p>
          <ul>
            <li><strong>Desbloqueo para OEM</strong> (OEM unlocking).</li>
            <li><strong>Depuración por USB</strong>: al conectar el cable, acepta el aviso en el teléfono y marca &quot;Permitir siempre desde esta computadora&quot;.</li>
          </ul>
          <div className="rm-callout">
            <span className="tag">Si no aparece Desbloqueo OEM</span>
            <p>Si tu modelo es compatible pero la opción no está, casi siempre es el estado <strong>KG/RMM &quot;Prenormal&quot;</strong>: Samsung la esconde los primeros 7 días después de configurar el teléfono. Déjalo encendido con internet y sin reiniciar hasta completar <strong>168 horas</strong> de tiempo activo (Ajustes → Acerca del teléfono → Estado). No uses herramientas que prometan saltarse esto.</p>
          </div>
        </section>

        <section className="rm-phase" id="fase-unlock">
          <div className="rm-phase-head"><span className="rm-phase-num">04</span><div><h2>Desbloquear el bootloader</h2><p className="sub">Aquí se borra el teléfono</p></div></div>
          <div className="rm-substeps">
            <div className="rm-substep">
              <div className="rm-substep-head"><span className="rm-substep-num">4.1</span><span className="rm-substep-title">Entrar a modo Download</span></div>
              <p>Apaga el teléfono por completo. Mantén apretados <strong>Volumen arriba + Volumen abajo</strong> y, sin soltarlos, conecta el cable USB a la PC. Suelta cuando aparezca la pantalla azul de advertencia.</p>
              <div className="rm-expect"><b>Lo esperado</b><span>Una pantalla azul con tres opciones: continuar, cancelar y desbloquear el dispositivo.</span></div>
            </div>
            <div className="rm-substep">
              <div className="rm-substep-head"><span className="rm-substep-num">4.2</span><span className="rm-substep-title">Elegir el desbloqueo</span></div>
              <p><strong>Mantén apretado Volumen arriba</strong> (pulsación larga) para entrar al modo de desbloqueo del dispositivo. Confirma con <strong>Volumen arriba</strong>. Si solo lo tocas una vez, entra al modo Download normal: en ese caso reinicia y repite.</p>
              <div className="rm-expect"><b>Lo esperado</b><span>El teléfono se borra y se reinicia solo. El primer arranque tarda más de lo normal.</span></div>
            </div>
            <div className="rm-substep">
              <div className="rm-substep-head"><span className="rm-substep-num">4.3</span><span className="rm-substep-title">Configurar con internet y comprobar</span></div>
              <p>Pasa la configuración inicial rápido, pero <strong>conéctate a Wi-Fi</strong> durante la configuración: es lo que libera el bootloader para aceptar archivos no oficiales. Después vuelve a activar las Opciones de desarrollador.</p>
              <div className="rm-expect"><b>Lo esperado</b><span>Desbloqueo para OEM aparece activado y en gris, con el texto &quot;El cargador de arranque ya está desbloqueado&quot;, como en la captura del inicio de esta guía.</span></div>
            </div>
          </div>
        </section>

        <section className="rm-phase" id="fase-firmware">
          <div className="rm-phase-head"><span className="rm-phase-num">05</span><div><h2>Bajar tu firmware exacto</h2><p className="sub">El mismo que ya tiene tu teléfono</p></div></div>
          <p>Mira tu <strong>Número de compilación</strong> en Ajustes → Acerca del teléfono → Información de software. Por ejemplo, en <code className="mono">G991BXXSGHYH1</code> el modelo es SM-G991B y la versión es la que tienes instalada.</p>
          <p>Abre <strong>Bifrost</strong>, escribe tu <strong>modelo</strong> (SM-G991B), tu <strong>región/CSC</strong> (las tres letras de &quot;Versión de software del proveedor de servicio&quot;, en la misma pantalla de Información de software; en el S21 de la captura es <code className="mono">PEO</code>) y tu <strong>número de serie o IMEI</strong> si lo pide. Bifrost baja la última versión disponible para tu región, como un .zip con cinco archivos: <code className="mono">AP</code>, <code className="mono">BL</code>, <code className="mono">CP</code>, <code className="mono">CSC</code> y <code className="mono">HOME_CSC</code>.</p>
          <div className="rm-snagfix">
            <div className="line" />
            <div className="boxes">
              <div className="rm-box snag"><span className="tag">Dos reglas que no se rompen</span><p>Nunca flashees un firmware con un bootloader más viejo que el tuyo: Odin lo rechaza (es el 5.º carácter contando desde el final del número de compilación, la <code className="mono">G</code> en G991BXXS<strong>G</strong>HYH1, donde A = 10, B = 11… y G = 16). Y si la versión que te baja Bifrost ya es <strong>One UI 8</strong>, detente: flashearla te deja sin posibilidad de desbloquear.</p></div>
              <div className="rm-box fix"><span className="tag">Lo más seguro</span><p>Usa la misma versión que ya tienes instalada, o una más nueva que siga siendo One UI 7 o anterior.</p></div>
            </div>
          </div>
          <p>Descomprime el .zip en una carpeta corta, por ejemplo <code className="mono">C:\firmware</code>.</p>
        </section>

        <section className="rm-phase" id="fase-magisk">
          <div className="rm-phase-head"><span className="rm-phase-num">06</span><div><h2>Parchear el AP con Magisk</h2><p className="sub">Magisk modifica el firmware oficial dentro del teléfono</p></div></div>
          <p>Instala el APK de Magisk en el teléfono (desde su GitHub oficial). Con la depuración USB activa, pasa el archivo <code className="mono">AP</code> al teléfono por adb. No lo copies con el explorador de Windows: los archivos grandes se corrompen por MTP.</p>
          <Term label="PowerShell — PC, dentro de C:\platform-tools" copy={'.\\adb push C:\\firmware\\AP_*.tar.md5 /sdcard/Download/'}>
            <span className="prompt-char">PS&gt;</span> <span className="cmd">.\adb push C:\firmware\AP_G991BXXSGHYH1_….tar.md5 /sdcard/Download/</span>
          </Term>
          <p>Abre Magisk. Mira la tarjeta de arriba: si dice <strong>Ramdisk: Sí</strong>, sigue normal. Si dice <strong>Ramdisk: No</strong> (algunos modelos viejos), marca la opción <strong>Modo Recovery</strong> en el siguiente paso.</p>
          <p>Toca <strong>Instalar</strong> → <strong>Seleccionar y parchear un archivo</strong> → elige el <code className="mono">AP_….tar.md5</code> de Descargas → <strong>Vamos</strong>. Magisk parchea el boot (o el <code className="mono">init_boot</code>, en los Galaxy que salieron con Android 13 o más nuevo) y guarda un <code className="mono">magisk_patched-….tar</code> en Descargas.</p>
          <Term label="PowerShell — PC" copy=".\adb shell ls /sdcard/Download/magisk_patched*">
            <span className="prompt-char">PS&gt;</span> <span className="cmd">.\adb shell ls /sdcard/Download/magisk_patched*</span>{'\n'}/sdcard/Download/magisk_patched-30000_AbCdE.tar{'\n\n'}<span className="prompt-char">PS&gt;</span> <span className="cmd">.\adb pull /sdcard/Download/magisk_patched-30000_AbCdE.tar C:\firmware\</span>
          </Term>
          <p>Usa el nombre exacto que te muestre el primer comando; el número y las letras cambian en cada parcheo.</p>
        </section>

        <section className="rm-phase" id="fase-odin">
          <div className="rm-phase-head"><span className="rm-phase-num">07</span><div><h2>Flashear con Odin</h2><p className="sub">Los cuatro archivos juntos, nunca el AP solo</p></div></div>
          <p>Entra a modo Download como en el paso 4.1, pero esta vez toca <strong>Volumen arriba una sola vez</strong> para continuar. Abre Odin como administrador: debe aparecer un cuadro con <strong>COM</strong> en la parte superior izquierda.</p>
          <div className="rm-table-wrap">
            <table className="rm-table">
              <thead><tr><th>Casilla en Odin</th><th>Archivo</th><th>Ojo</th></tr></thead>
              <tbody>
                {ODIN_SLOTS.map((row) => (
                  <tr key={row.slot}><td className="strong">{row.slot}</td><td><code className="mono">{row.file}</code></td><td>{row.note}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>En la pestaña <strong>Options</strong> deja <strong>Auto Reboot</strong> y <strong>F. Reset Time</strong> marcados y <strong>Re-Partition sin marcar</strong>. Si tu teléfono dio <strong>Ramdisk: No</strong> en el paso anterior, desmarca Auto Reboot. Presiona <strong>Start</strong> y no toques el cable hasta que termine.</p>
          <Term label="Odin — al terminar">
            <span className="ok">PASS!</span>{'\n'}All threads completed. (succeed 1 / failed 0)
          </Term>
          <div className="rm-callout">
            <span className="tag">Nunca flashees solo el AP</span>
            <p>Si pones únicamente el AP parcheado, Odin puede achicar la partición de datos. Van siempre los cuatro: BL, AP parcheado, CP y CSC. Y la primera vez, el <strong>CSC</strong>, no el HOME_CSC.</p>
          </div>
          <p>El teléfono se reinicia solo. Si pide restablecer datos de fábrica, acepta. Si se queda en el logo, entra a Recovery (<strong>Volumen arriba + Power</strong> con el cable conectado a la PC) y elige <strong>Wipe data/factory reset</strong>. En los modelos con <strong>Ramdisk: No</strong>, desde ahora siempre tienes que arrancar por Recovery para tener root.</p>
        </section>

        <section className="rm-phase" id="fase-verificar">
          <div className="rm-phase-head"><span className="rm-phase-num">08</span><div><h2>Primer arranque y verificar el root</h2><p className="sub">Último reinicio y listo</p></div></div>
          <p>Configura el teléfono, vuelve a instalar el APK de Magisk y ábrelo. Te va a pedir una <strong>configuración adicional</strong>: acéptala y deja que reinicie solo. Al volver, la tarjeta de Magisk muestra la versión instalada.</p>
          <p>Activa otra vez la depuración USB y comprueba desde la PC:</p>
          <Term label="PowerShell — PC" copy=".\adb shell su -c id">
            <span className="prompt-char">PS&gt;</span> <span className="cmd">.\adb shell su -c id</span>{'\n'}<span className="ok">uid=0(root) gid=0(root) groups=0(root) context=u:r:magisk:s0</span>
          </Term>
          <p>La primera vez, Magisk muestra un aviso en el teléfono pidiendo permiso para la Shell: tócalo para conceder. Si ves <code className="mono">uid=0(root)</code>, terminaste.</p>
        </section>

        <section className="rm-phase" id="actualizar">
          <div className="rm-phase-head"><span className="rm-phase-num">09</span><div><h2>Actualizar sin perder el root</h2><p className="sub">Las actualizaciones por OTA dejan de funcionar</p></div></div>
          <p>Con root, las actualizaciones normales fallan. Para actualizar: baja el firmware nuevo, parchea su AP con Magisk (paso 06) y flashea con Odin usando <strong>HOME_CSC</strong> en vez de CSC. Así conservas tus datos.</p>
          <div className="rm-callout">
            <span className="tag">Dos errores que dejan el teléfono sin arrancar</span>
            <p>Nunca flashees el AP original sin parchear encima de un teléfono rooteado, y nunca restaures por separado las particiones <code className="mono">boot</code>, <code className="mono">init_boot</code>, <code className="mono">recovery</code> o <code className="mono">vbmeta</code> originales. Y recuerda: <strong>no actualices a One UI 8</strong>.</p>
          </div>
        </section>

        <section className="rm-phase" id="resumen">
          <div className="rm-phase-head"><span className="rm-phase-num">10</span><div><h2>Trabas y soluciones</h2><p className="sub">Para cuando te topes con alguna a mitad de camino</p></div></div>
          <div className="rm-table-wrap">
            <table className="rm-table">
              <thead><tr><th>Lo que ves</th><th>Por qué pasa</th><th>Qué hacer</th></tr></thead>
              <tbody>
                {TROUBLESHOOTING.map((row) => (
                  <tr key={row.p}><td className="p">{row.p}</td><td>{row.why}</td><td className="s">{row.s}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rm-phase" id="faq">
          <div className="rm-phase-head"><span className="rm-phase-num">11</span><div><h2>Preguntas frecuentes</h2><p className="sub">Lo que más nos preguntan sobre root en Samsung</p></div></div>
          <div className="rm-faq">
            {samsungRootFaq.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rm-phase" id="recursos" style={{ marginBottom: 20 }}>
          <div className="rm-phase-head"><span className="rm-phase-num">12</span><div><h2>Recursos</h2><p className="sub">Herramientas oficiales primero, comunitarias después</p></div></div>
          <div className="rm-table-wrap">
            <table className="rm-table">
              <thead><tr><th>Herramienta</th><th>Para qué</th><th>Fuente</th></tr></thead>
              <tbody>
                {RECURSOS.map((r) => (
                  <tr key={r.tool}>
                    <td className="strong">{r.tool}</td>
                    <td>{r.use}</td>
                    <td>{r.href ? <a href={r.href} target="_blank" rel="noopener noreferrer">{r.label}</a> : r.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rm-phase" id="ayuda" style={{ marginBottom: 20 }}>
          <div className="rm-phase-head"><span className="rm-phase-num">13</span><div><h2>¿Te trabaste?</h2><p className="sub">Antes de escribirme, ten esto a mano</p></div></div>
          <p>Si te confundes en algún paso, con gusto te ayudo. Antes de escribirme, ten a mano tu <strong>modelo</strong>, tu <strong>número de compilación</strong> y una captura de lo que ves (la pantalla del teléfono o el registro de Odin).</p>
          <div className="rm-help-row">
            <a className="rm-help-btn tiktok" href={socialLinks.tiktokMain} target="_blank" rel="noopener noreferrer">TikTok — @.mashesp</a>
            <a className="rm-help-btn discord" href={socialLinks.discord} target="_blank" rel="noopener noreferrer">Discord</a>
          </div>
          <p className="rm-help-note">¿Tienes un RedMagic? Mira la <a href="/root-redmagic">guía de root para RedMagic</a>.</p>
        </section>

        <div className="rm-footer-note">
          <span>Basada en el método oficial de Magisk para Samsung, con capturas reales de un Galaxy S21 rooteado por DaniVex. Compártela si le ahorra dinero a alguien.</span>
          <code className="mono">SM-G991B · One UI 7 · Android 15</code>
        </div>

      </main>
    </>
  )
}
