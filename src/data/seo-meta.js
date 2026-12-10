/*
  Fuente unica de verdad de los metadatos SEO por vista. Data pura, sin refs al
  navegador, para que la consuman TANTO el runtime (src/utils/seo.js, que actualiza
  el <head> en cliente) COMO el prerender de build (vite.config.js, que hornea el
  <head> correcto por ruta en HTML estatico para los scrapers sociales sin JS).
*/

import { daidFaq } from './daid-faq.js'
import { samsungRootFaq } from './samsung-root-faq.js'
import { mobilador, socialLinks } from './ecosystem.js'

export const SITE = 'https://danivex.com'
export const OG_IMAGE = `${SITE}/preview.png`


// ---- Datos estructurados (JSON-LD) para Google -------------------------------
const ORG_ID = `${SITE}/#organization`
const ORGANIZATION = {
  '@type': 'Organization', '@id': ORG_ID, name: 'DaniVex', url: `${SITE}/`, logo: `${SITE}/icon-512.png`,
  sameAs: [socialLinks.discord, socialLinks.instagram, socialLinks.tiktokMain, socialLinks.tiktokSecond, 'https://www.youtube.com/@mdanivex', 'https://github.com/daniespiritub'],
}
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'DaniVex', inLanguage: 'es', publisher: { '@id': ORG_ID } }
const FREE = { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
const graph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes })
const breadcrumb = (name, path) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'DaniVex', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name, item: SITE + path },
  ],
})
const guide = (meta, name) => graph(
  { '@type': 'TechArticle', headline: meta.title.replace(/ \| DaniVex$/, ''), description: meta.description, url: SITE + meta.path, inLanguage: 'es', author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID } },
  breadcrumb(name, meta.path), ORGANIZATION,
)

export const SEO = {
  privacy: { title: 'Política de privacidad | DaniVex', description: 'Cómo DaniVex.com trata los datos personales: responsable, finalidades, proveedores, plazos y tus derechos (RGPD).', path: '/privacy' },
  cookies: { title: 'Política de cookies | DaniVex', description: 'Qué guarda DaniVex.com en tu navegador: solo almacenamiento técnico, sin cookies de análisis ni de publicidad.', path: '/cookies' },
  terms: { title: 'Términos de uso | DaniVex', description: 'Condiciones de uso de DaniVex.com, del Player Scanner, de las guías de root y de la descarga de DaiD.', path: '/terms' },
  legal: { title: 'Aviso legal | DaniVex', description: 'Titular de DaniVex.com, alojamiento, marcas y licencias de los componentes de terceros.', path: '/legal' },
  account: { title: 'Tu cuenta | DaniVex', description: 'Gestiona tus favoritos, configuraciones y preferencias de DaniVex.', path: '/account', noindex: true },
  admin: { title: 'Admin | DaniVex', description: 'Panel de administración de la plataforma DaniVex.', path: '/admin', noindex: true },
  home: {
    title: 'Sensibilidad Free Fire, Player Scanner y DAiD | DaniVex',
    description:
      'Genera tu sensibilidad de Free Fire para tu celular, busca jugadores por UID, juega en PC con DAiD (antes Mobilador) y rootea tu RedMagic o Samsung gratis.',
    path: '/',
  },
  playerScanner: {
    title: 'Player Scanner - Busca jugadores de Free Fire por UID | DaniVex',
    description:
      'Busca cualquier jugador de Free Fire por UID y consulta su información pública: nickname, región, nivel, rangos, clan, outfit e historial de cambios. Gratis y sin registro.',
    path: '/player-scanner',
  },
  daid: {
    title: 'DAiD (antes DaniVex Mobilador) - Juega Free Fire en PC | DaniVex',
    description:
      'Descarga gratis DAiD 1.1.1: espejo de tu Android en Windows hasta 120 fps y mapeo de teclado y mouse para Free Fire. El sucesor de DaniVex Mobilador.',
    path: '/daid',
  },
  redmagicRootIndex: {
    title: 'Root RedMagic gratis - 11 Pro y 10S Pro | DaniVex',
    description:
      'Desbloquea el bootloader y rootea tu REDMAGIC sin pagar un centavo. Guias paso a paso, con capturas reales, para el 11 Pro y el 10S Pro.',
    path: '/root-redmagic',
  },
  redmagicRoot: {
    title: 'Root RedMagic 11 Pro gratis (NX809J) - Guia paso a paso | DaniVex',
    description:
      'Guia completa y gratuita para desbloquear el bootloader y rootear un REDMAGIC 11 Pro (NX809J): preparacion, downgrade del abl, Magisk, y los errores reales que aparecen con su solucion.',
    path: '/root-redmagic-11-pro',
  },
  redmagicRoot10sPro: {
    title: 'Root RedMagic 10S Pro gratis (NX789J) - Guia paso a paso | DaniVex',
    description:
      'Guia completa y gratuita para desbloquear el bootloader y rootear un REDMAGIC 10S Pro (NX789J): driver correcto, modo EDL por ADB, desbloqueo y root con Magisk.',
    path: '/root-redmagic-10s-pro',
  },
  samsungRoot: {
    title: 'Root Samsung Galaxy con Magisk y Odin - Guía gratis paso a paso | DaniVex',
    description:
      'Cómo rootear un Samsung Galaxy gratis: comprueba si tu modelo se puede (One UI 8 y modelos de EE. UU. no), desbloquea el bootloader, parchea el firmware con Magisk y flashéalo con Odin.',
    path: '/root-samsung',
  },
  notFound: {
    title: 'Pagina no encontrada | DaniVex',
    description: 'La pagina que buscas no existe en DaniVex.',
    noindex: true,
  },
}

SEO.home.jsonLd = graph(
  ORGANIZATION, WEBSITE,
  { '@type': 'WebApplication', name: 'Sensibilidad Free Fire DaniVex', url: `${SITE}/#sensibilidad`, applicationCategory: 'GameApplication', operatingSystem: 'Android, iOS', inLanguage: 'es', offers: FREE, publisher: { '@id': ORG_ID },
    description: 'Generador de sensibilidad para Free Fire y Free Fire MAX según tu celular, tu perfil de juego y tus FPS.' },
)
SEO.playerScanner.jsonLd = graph(
  { '@type': 'WebApplication', name: 'Player Scanner DaniVex', url: `${SITE}/player-scanner`, applicationCategory: 'GameApplication', operatingSystem: 'Web', inLanguage: 'es', offers: FREE, publisher: { '@id': ORG_ID }, description: SEO.playerScanner.description },
  breadcrumb('Player Scanner', '/player-scanner'), ORGANIZATION,
)
SEO.daid.jsonLd = graph(
  { '@type': 'SoftwareApplication', name: 'DAiD', alternateName: ['DaniVex Mobilador', mobilador.fullName], url: `${SITE}/daid`,
    applicationCategory: 'GameApplication', operatingSystem: 'Windows 7 SP1, Windows 8, Windows 10, Windows 11 (64 bits)',
    softwareVersion: mobilador.version, fileSize: '52MB', downloadUrl: mobilador.downloadUrl, installUrl: mobilador.downloadUrl,
    description: SEO.daid.description, image: `${SITE}/icon-512.png`, offers: FREE, publisher: { '@id': ORG_ID }, author: { '@id': ORG_ID } },
  { '@type': 'FAQPage', mainEntity: daidFaq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  breadcrumb('DAiD', '/daid'), ORGANIZATION,
)
SEO.redmagicRootIndex.jsonLd = guide(SEO.redmagicRootIndex, 'Root RedMagic')
SEO.redmagicRoot.jsonLd = guide(SEO.redmagicRoot, 'Root RedMagic 11 Pro')
SEO.redmagicRoot10sPro.jsonLd = guide(SEO.redmagicRoot10sPro, 'Root RedMagic 10S Pro')
SEO.samsungRoot.jsonLd = guide(SEO.samsungRoot, 'Root Samsung')
SEO.samsungRoot.jsonLd['@graph'].push({ '@type': 'FAQPage', mainEntity: samsungRootFaq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })

// Rutas que se prerenderizan a HTML estatico propio en build (excluye home, que
// ya es el index.html por defecto, y notFound, que no tiene URL fija).
export const PRERENDER_ROUTES = [
  { out: 'player-scanner.html', meta: SEO.playerScanner },
  { out: 'daid.html', meta: SEO.daid },
  { out: 'privacy.html', meta: SEO.privacy, legal: 'privacy' },
  { out: 'cookies.html', meta: SEO.cookies, legal: 'cookies' },
  { out: 'terms.html', meta: SEO.terms, legal: 'terms' },
  { out: 'legal.html', meta: SEO.legal, legal: 'legal' },
  { out: 'account.html', meta: SEO.account },
  { out: 'admin.html', meta: SEO.admin },
  { out: 'root-redmagic.html', meta: SEO.redmagicRootIndex },
  { out: 'root-redmagic-11-pro.html', meta: SEO.redmagicRoot },
  { out: 'root-redmagic-10s-pro.html', meta: SEO.redmagicRoot10sPro },
  { out: 'root-samsung.html', meta: SEO.samsungRoot },
  { out: '404.html', meta: SEO.notFound },
]
