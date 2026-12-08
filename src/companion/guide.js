// What the Companion says: section summaries, short reactions and the voice helper.

export const summaries = {
  es: {
    inicio: '¡Bienvenido a DaniVex! Aquí tienes todo para Free Fire: sensibilidad, Player Scanner, DAiD y guías de root. Toca cualquier texto y te lo leo.',
    sensibilidad: 'Aquí armas tu sensibilidad: elige tu celular, cómo juegas y tu DPI, y te doy los valores listos para copiar.',
    herramientas: 'Estas son las herramientas de DaniVex. Elige la que necesites y te llevo directo.',
    mobilador: 'Este es DAiD: juegas tu Android en la PC con teclado y mouse, hasta 120 fps.',
    descargas: 'Aquí descargas DAiD gratis para Windows.',
    comunidad: 'Únete a la comunidad DaniVex en Discord, TikTok, YouTube e Instagram.',
    contacto: '¿Dudas o ideas? Escríbenos por aquí.',
    footer: '¡Gracias por visitar DaniVex! Vuelve cuando quieras.',
    scanner: 'Pon el UID de un jugador y te muestro su perfil público: nivel, rango y más.',
  },
  pt: {
    inicio: 'Bem-vindo ao DaniVex! Aqui tem tudo para Free Fire: sensibilidade, Player Scanner, DAiD e guias de root. Toque em qualquer texto e eu leio para você.',
    sensibilidad: 'Aqui você monta sua sensibilidade: escolha seu celular, seu estilo e seu DPI, e eu te dou os valores prontos para copiar.',
    herramientas: 'Estas são as ferramentas do DaniVex. Escolha a que precisar e eu te levo direto.',
    mobilador: 'Este é o DAiD: jogue seu Android no PC com teclado e mouse, até 120 fps.',
    descargas: 'Aqui você baixa o DAiD grátis para Windows.',
    comunidad: 'Entre na comunidade DaniVex no Discord, TikTok, YouTube e Instagram.',
    contacto: 'Dúvidas ou ideias? Fale com a gente por aqui.',
    footer: 'Obrigado por visitar o DaniVex! Volte quando quiser.',
    scanner: 'Coloque o UID de um jogador e eu mostro o perfil público: nível, ranque e mais.',
  },
  en: {
    inicio: 'Welcome to DaniVex! Everything for Free Fire is here: sensitivity, Player Scanner, DAiD and root guides. Tap any text and I will read it to you.',
    sensibilidad: 'Build your sensitivity here: pick your phone, how you play and your DPI, and I will give you values ready to copy.',
    herramientas: 'These are the DaniVex tools. Pick the one you need and I will take you there.',
    mobilador: 'This is DAiD: play your Android on PC with keyboard and mouse, up to 120 fps.',
    descargas: 'Download DAiD for Windows here, free.',
    comunidad: 'Join the DaniVex community on Discord, TikTok, YouTube and Instagram.',
    contacto: 'Questions or ideas? Reach us here.',
    footer: 'Thanks for visiting DaniVex! Come back anytime.',
    scanner: 'Enter a player UID and I will show their public profile: level, rank and more.',
  },
}

// Short lines for reactions (the mouth moves while the bubble is up).
export const lines = {
  es: { WAVE: ['¡Hola! Soy DaniVex', '¡Hey! ¿Qué tal?', '¡Hola, crack!'], RETURN: ['¡Volví!', '¡Ya estoy aquí!'],
    HAPPY: ['¡Genial!', '¡Me encanta!'], CELEBRATE: ['¡Listo! ¡Eso es!', '¡Excelente!'], CURIOUS: ['¿Hmm?', '¿Y eso?'],
    SURPRISED: ['¡Wow!', '¡Uy!'], THINKING: ['Déjame pensar…', 'Hmm…'], SLEEPY: ['Zzz…'] },
  pt: { WAVE: ['Oi! Eu sou o DaniVex', 'E aí, tudo bem?'], RETURN: ['Voltei!', 'Tô aqui!'],
    HAPPY: ['Demais!', 'Adorei!'], CELEBRATE: ['Pronto! Isso aí!', 'Excelente!'], CURIOUS: ['Hmm?', 'E isso?'],
    SURPRISED: ['Uau!', 'Opa!'], THINKING: ['Deixa eu pensar…', 'Hmm…'], SLEEPY: ['Zzz…'] },
  en: { WAVE: ["Hi! I'm DaniVex", 'Hey! How’s it going?'], RETURN: ["I'm back!", 'Here I am!'],
    HAPPY: ['Awesome!', 'Love it!'], CELEBRATE: ['Done! Nice!', 'Excellent!'], CURIOUS: ['Hmm?', "What's that?"],
    SURPRISED: ['Wow!', 'Whoa!'], THINKING: ['Let me think…', 'Hmm…'], SLEEPY: ['Zzz…'] },
}

// Text a visitor can click for the Companion to read aloud.
export const READABLE = 'p, h1, h2, h3, h4, li, dt, dd, figcaption, blockquote, td, th, [data-companion-read]'
const SKIP = 'a, button, input, select, textarea, label, summary, nav, [data-companion-root], [contenteditable="true"], [data-companion-noread]'

export function readableTarget(event) {
  if (event.button !== 0 || event.defaultPrevented) return null
  if (String(window.getSelection?.() || '').trim()) return null
  const target = event.target instanceof Element ? event.target : null
  if (!target || target.closest(SKIP)) return null
  const element = target.closest(READABLE)
  if (!element) return null
  const text = (element.getAttribute('aria-label') || element.innerText || '').replace(/\s+/g, ' ').trim()
  return text.length > 1 ? { element, text } : null
}

// Keep the bubble short: cut at a sentence end when possible.
export function shorten(text, max = 220) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
  return (end > max * 0.5 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '')) + '…'
}

const LANG = { es: 'es-ES', pt: 'pt-BR', en: 'en-US' }

// English names said the way a Spanish/Portuguese gamer says them (and a few for English).
const SPOKEN = {
  es: [[/\bFree Fire\b/gi, 'Frí Fáir'], [/\bPlayer Scanner\b/gi, 'Pléier Escáner'], [/\bScanner\b/g, 'Escáner'],
    [/\broot(ear|eo|eado|ea)?\b/gi, 'rut$1'], [/\bDAiD\b/g, 'Dáid'], [/\bYouTube\b/gi, 'Yutúb'], [/\bDiscord\b/gi, 'Díscord'],
    [/\bWindows\b/gi, 'Güíndous'], [/\bTikTok\b/gi, 'Tic Toc'], [/\bInstagram\b/gi, 'Ínstagram'], [/\bRedMagic\b/gi, 'Red Mágic'],
    [/\bMagisk\b/gi, 'Máyisk'], [/\bheadshots?\b/gi, 'jédshot'], [/\bgaming\b/gi, 'guéimin'], [/\bgamers?\b/gi, 'guéimer'],
    [/\bsetup\b/gi, 'sétap'], [/\bUID\b/g, 'u i de'], [/\bDPI\b/g, 'de pe i'], [/(\d+)\s*fps\b/gi, '$1 efe pe ese'], [/\bDaniVex\b/g, 'Dani Vex']],
  pt: [[/\bFree Fire\b/gi, 'Frí Fáier'], [/\bPlayer Scanner\b/gi, 'Plêier Iscâner'], [/\bScanner\b/g, 'Iscâner'],
    [/\broot\b/gi, 'rut'], [/\bDAiD\b/g, 'Dáid'], [/\bYouTube\b/gi, 'Iutúbi'], [/\bDiscord\b/gi, 'Díscord'],
    [/\bWindows\b/gi, 'Uíndous'], [/\bTikTok\b/gi, 'Tic Toc'], [/\bRedMagic\b/gi, 'Red Méjic'], [/\bMagisk\b/gi, 'Méjisk'],
    [/\bheadshots?\b/gi, 'réd-xót'], [/\bUID\b/g, 'u i dê'], [/\bDPI\b/g, 'dê pê i'], [/(\d+)\s*fps\b/gi, '$1 éfe pê ésse'], [/\bDaniVex\b/g, 'Dani Vex']],
  en: [[/\bDAiD\b/g, 'Dah-eed'], [/\bDaniVex\b/g, 'Dani Vex'], [/(\d+)\s*fps\b/gi, '$1 F P S']],
}

export function spokenForm(text, lang) {
  return (SPOKEN[lang] || []).reduce((out, [pattern, value]) => out.replace(pattern, value), text)
}

// Which language is a sentence in? Unique letters and common words decide; ties keep the page language.
const HINTS = {
  es: /[ñ¿¡]|\b(el|los|las|del|que|y|en|una?|para|con|por|tus?|está|aquí|más|cómo|elige|toca|también|muy|pero|desde|sin|donde)\b/gi,
  pt: /[ãõç]|\b(os|as|do|da|dos|das|e|em|uma?|para|com|seus?|sua|você|não|aqui|mais|como|escolha|toque|também|muito|mas|sem|onde)\b/gi,
  en: /\b(the|and|of|to|is|are|your|you|for|with|this|that|it|on|here|more|how|pick|tap|also|very|but|from|without|where|what)\b/gi,
}

export function detectLang(text, fallback = 'es') {
  const score = Object.fromEntries(Object.entries(HINTS).map(([lang, re]) => [lang, (text.match(re) || []).length]))
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0]
  return best[1] > 0 && best[1] > (score[fallback] || 0) ? best[0] : fallback
}

// Split into sentences and group neighbours that share a language.
export function languageChunks(text, pageLang) {
  const sentences = text.split(/(?<=[.!?…:;])\s+|\n+/).map((t) => t.trim()).filter(Boolean)
  const chunks = []
  for (const sentence of sentences) {
    const words = sentence.split(/\s+/).length
    const previous = chunks[chunks.length - 1]?.lang || pageLang
    const lang = words < 3 ? detectLang(sentence, previous) : detectLang(sentence, pageLang)
    if (chunks.length && chunks[chunks.length - 1].lang === lang) chunks[chunks.length - 1].text += ' ' + sentence
    else chunks.push({ lang, text: sentence })
  }
  return chunks
}

export function canSpeak() {
  return typeof window !== 'undefined' && Boolean(window.speechSynthesis) && typeof window.SpeechSynthesisUtterance === 'function'
}

function pickVoice(lang) {
  const code = (LANG[lang] || LANG.en).slice(0, 2)
  const voices = window.speechSynthesis.getVoices().filter((voice) => voice.lang?.toLowerCase().startsWith(code))
  // Neural "Natural"/"Online" voices (Edge) and Google voices sound the most human.
  return voices.find((v) => /natural/i.test(v.name)) || voices.find((v) => /online|google/i.test(v.name)) || voices[0]
}

// Reads text aloud; each sentence is read in its own language, names as a gamer says them.
export function speak(text, lang, { onStart, onEnd } = {}) {
  if (!canSpeak()) return false
  const synth = window.speechSynthesis
  synth.cancel()
  const chunks = languageChunks(text, lang)
  chunks.forEach((chunk, index) => {
    const utterance = new window.SpeechSynthesisUtterance(spokenForm(chunk.text, chunk.lang))
    const voice = pickVoice(chunk.lang)
    if (voice) utterance.voice = voice
    utterance.lang = voice?.lang || LANG[chunk.lang] || LANG.en
    utterance.rate = 1.02
    utterance.pitch = 1.08
    if (index === 0) utterance.onstart = () => onStart?.()
    if (index === chunks.length - 1) utterance.onend = utterance.onerror = () => onEnd?.()
    else utterance.onerror = () => onEnd?.()
    synth.speak(utterance)
  })
  return chunks.length > 0
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel()
  currentClip?.stop()
}

// Pre-generated voice lines (public/companion/voice/<lang>/<id>.mp3).
export function clipUrl(lang, id) {
  return `/companion/voice/${lang}/${id}.mp3`
}

let audioContext = null
let currentClip = null

export function stopClip() {
  currentClip?.stop()
  currentClip = null
}

// Plays a clip and reports its loudness every frame so the mouth follows the voice.
export function playClip(url, { onStart, onEnd, level } = {}) {
  stopClip()
  const audio = new Audio(url)
  let raf = 0
  let analyser = null
  let data = null
  let done = false
  try {
    const Context = window.AudioContext || window.webkitAudioContext
    audioContext = audioContext || new Context()
    const source = audioContext.createMediaElementSource(audio)
    analyser = audioContext.createAnalyser()
    analyser.fftSize = 512
    source.connect(analyser)
    analyser.connect(audioContext.destination)
    data = new Uint8Array(analyser.fftSize)
    if (audioContext.state === 'suspended') audioContext.resume()
  } catch { analyser = null }
  const tick = () => {
    if (done) return
    if (analyser) {
      analyser.getByteTimeDomainData(data)
      let sum = 0
      for (const value of data) { const x = (value - 128) / 128; sum += x * x }
      level?.(Math.min(1, Math.sqrt(sum / data.length) * 4))
    }
    raf = requestAnimationFrame(tick)
  }
  const finish = () => {
    if (done) return
    done = true
    cancelAnimationFrame(raf)
    level?.(null)
    onEnd?.()
  }
  audio.addEventListener('playing', () => { onStart?.(); tick() }, { once: true })
  audio.addEventListener('ended', finish)
  audio.addEventListener('error', finish)
  currentClip = { stop: () => { audio.pause(); finish() } }
  return audio.play().then(() => true, () => { finish(); return false })
}
