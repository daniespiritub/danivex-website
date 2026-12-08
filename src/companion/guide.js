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

export function canSpeak() {
  return typeof window !== 'undefined' && Boolean(window.speechSynthesis) && typeof window.SpeechSynthesisUtterance === 'function'
}

export function speak(text, lang, { onStart, onEnd } = {}) {
  if (!canSpeak()) return false
  const synth = window.speechSynthesis
  synth.cancel()
  const utterance = new window.SpeechSynthesisUtterance(text)
  const code = (LANG[lang] || LANG.en).slice(0, 2)
  const voices = synth.getVoices().filter((voice) => voice.lang?.toLowerCase().startsWith(code))
  const voice = voices.find((v) => /google|natural|online/i.test(v.name)) || voices[0]
  if (voice) utterance.voice = voice
  utterance.lang = voice?.lang || LANG[lang] || LANG.en
  utterance.rate = 1.05
  utterance.pitch = 1.25
  utterance.onstart = () => onStart?.()
  utterance.onend = utterance.onerror = () => onEnd?.()
  synth.speak(utterance)
  return true
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel()
}
