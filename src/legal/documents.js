/*
  Legal documents of danivex.com (Spanish = main site language, English = international).
  Pure data: rendered by src/pages/LegalPage.jsx and prerendered by vite.config.js.

  Blocks: a string is a paragraph; { list: [...] }; { table: { head: [...], rows: [[...]] } }.
  {{field}} is replaced with LEGAL_IDENTITY[field]; empty fields show a visible
  "pending" marker so nothing is ever invented.

  Describes ONLY what the code does today (December 2026). Activating accounts,
  the assistant, analytics or advertising requires updating these texts first.
*/

export const PLACEHOLDER_LABELS = {
  controllerName: { es: 'nombre y apellidos del titular', en: "owner's full name" },
  city: { es: 'ciudad de residencia', en: 'city of residence' },
  country: { es: 'país', en: 'country' },
  email: { es: 'correo electrónico de contacto', en: 'contact email' },
  vatNumber: { es: 'partita IVA, solo si existe', en: 'VAT number, only if one exists' },
}

// Fields that are shown only when they exist (never as a pending marker).
export const OPTIONAL_FIELDS = ['vatNumber']

export const LEGAL_ROUTES = {
  privacy: '/privacy',
  cookies: '/cookies',
  terms: '/terms',
  legal: '/legal',
}

const es = {}
const en = {}

/* ------------------------------------------------------------------ PRIVACY */
es.privacy = {
  title: 'Política de privacidad',
  intro: 'Cómo trata DaniVex.com los datos personales, explicado de forma clara. Se aplica al sitio web danivex.com. El programa DaiD tiene su propia información en su repositorio de GitHub.',
  sections: [
    { h: '1. Responsable del tratamiento', body: [
      'Responsable: {{controllerName}}, persona física residente en {{city}} ({{country}}), titular del proyecto DaniVex.',
      'Contacto para privacidad: {{email}}. Respondemos en un plazo máximo de un mes (art. 12 RGPD).',
      'DaniVex no ha designado un delegado de protección de datos porque no está obligado a ello (art. 37 RGPD).',
    ] },
    { h: '2. Qué datos tratamos y por qué', body: [
      { table: { head: ['Actividad', 'Datos', 'Finalidad', 'Base jurídica', 'Conservación'], rows: [
        ['Servir y proteger la web', 'Dirección IP, navegador, página solicitada, fecha y hora', 'Mostrar la web, seguridad, prevención de abusos', 'Interés legítimo (art. 6.1.f RGPD)', 'Registros técnicos del proveedor de alojamiento durante sus plazos limitados'],
        ['Límite de consultas (anti-abuso)', 'Dirección IP asociada a un contador', 'Evitar el uso abusivo de las API', 'Interés legítimo (art. 6.1.f)', '60 segundos'],
        ['Contador de visitas', 'Ningún dato personal: un número total y una marca de sesión en tu navegador', 'Mostrar el número de visitas', 'No es un dato personal', 'La marca se borra al cerrar la pestaña'],
        ['Preferencias', 'Idioma, ajustes del avatar, tu elección de cookies (en tu navegador)', 'Recordar tus preferencias', 'Almacenamiento técnico (art. 122 Código de privacidad italiano)', 'Hasta que las borres; la elección de cookies, 6 meses'],
        ['Player Scanner (quien busca)', 'UID y región introducidos', 'Buscar el perfil público solicitado', 'Interés legítimo (art. 6.1.f) y tu solicitud', 'No se asocian a ti: no guardamos quién busca'],
        ['Player Scanner (jugador buscado)', 'Datos públicos del perfil de Free Fire: UID, apodo, región, nivel, rangos, clan, objetos visibles y fecha de creación. No guardamos ni mostramos la firma ni la última conexión', 'Mostrar el perfil y su historial de cambios', 'Interés legítimo (art. 6.1.f) en ofrecer una herramienta de consulta de información ya pública', 'Instantánea: 30 días desde la última actualización. Historial de cambios: 12 meses desde el último cambio'],
      ] } },
      'No pedimos ni guardamos contraseñas de Free Fire, ni datos de pago, ni datos sensibles. No hay registro de usuarios activo.',
      'No estás obligado a darnos datos. Sin los datos técnicos de conexión la web no puede mostrarse; sin un UID el Player Scanner no puede buscar. El interés legítimo que perseguimos es ofrecer una web segura y útil y evitar abusos.',
    ] },
    { h: '3. Jugadores que aparecen en el Player Scanner', body: [
      'Si eres el titular de una cuenta de Free Fire, sus datos públicos pueden mostrarse cuando alguien busca su UID. Los obtenemos de servicios de terceros que publican esa información (ver punto 5), no del juego directamente. Puedes oponerte (art. 21 RGPD) o pedir su supresión (art. 17 RGPD) escribiendo a {{email}} e indicando el UID: lo añadiremos a una lista de exclusión, borraremos los datos guardados y el perfil dejará de mostrarse y de consultarse.',
    ] },
    { h: '4. Menores de edad', body: [
      'La web no requiere registro y no crea perfiles de los visitantes. No usamos publicidad personalizada ni elaboración de perfiles con fines comerciales. En Italia la edad mínima para consentir por sí mismo servicios de la sociedad de la información es 14 años (art. 2-quinquies Código de privacidad); si eres menor, pide ayuda a tus padres o tutores antes de enviarnos datos. Si crees que hemos recibido datos de un menor sin la debida autorización, escríbenos y los borraremos.',
    ] },
    { h: '5. Destinatarios y proveedores', body: [
      { list: [
        'Vercel Inc. (Estados Unidos): alojamiento de la web y de las funciones del servidor. Actúa como encargado del tratamiento.',
        'Upstash Inc.: base de datos Redis que guarda la caché del Player Scanner y los contadores anti-abuso. Actúa como encargado del tratamiento.',
        'Proveedores de datos del Player Scanner (SiamBhau, FreeFireMania, FreeFireJornal): reciben desde nuestro servidor el UID y, si la indicas, la región. Nunca reciben tu dirección IP. Son terceros independientes con sus propias políticas.',
        'Imágenes del Player Scanner (catálogo de iconos en jsDelivr y FreeFireMania): las descarga nuestro servidor; tu navegador no se conecta a esos servicios.',
        'GitHub (Microsoft): aloja las descargas de DaiD. Al pulsar un enlace de descarga sales de DaniVex y se aplica la política de GitHub.',
        'Discord, WhatsApp, Instagram, TikTok, YouTube y Ko-fi: solo enlaces. No cargamos sus scripts ni sus botones; al abrirlos se aplican sus políticas.',
      ] },
      'No vendemos datos personales ni los cedemos con fines publicitarios.',
    ] },
    { h: '6. Transferencias fuera del Espacio Económico Europeo', body: [
      'Vercel y Upstash son empresas estadounidenses, por lo que algunos datos técnicos pueden tratarse en los Estados Unidos. Estas transferencias se basan en la decisión de adecuación UE-EE. UU. (Data Privacy Framework) para las empresas certificadas o, en su defecto, en las cláusulas contractuales tipo de la Comisión Europea incluidas en sus acuerdos de tratamiento de datos (arts. 45 y 46 RGPD).',
    ] },
    { h: '7. Tus derechos', body: [
      'Puedes pedir acceso, rectificación, supresión, limitación, portabilidad y oponerte al tratamiento (arts. 15-22 RGPD), así como retirar en cualquier momento el consentimiento que hayas dado, sin que ello afecte a lo realizado antes. Escribe a {{email}}.',
      'También puedes presentar una reclamación ante el Garante per la protezione dei dati personali (www.garanteprivacy.it) o ante la autoridad de control de tu país de residencia.',
      'No tomamos decisiones automatizadas con efectos jurídicos sobre ti (art. 22 RGPD).',
    ] },
    { h: '8. Seguridad', body: [
      'La web funciona solo con HTTPS y usa cabeceras de seguridad (política de seguridad de contenidos, protección contra marcos externos y HSTS). Las claves de los proveedores se guardan solo en el servidor y nunca llegan al navegador.',
    ] },
    { h: '9. Cambios', body: [
      'Si cambiamos el tratamiento (por ejemplo, si activamos publicidad o cuentas de usuario) actualizaremos esta página antes y, cuando la ley lo exija, pediremos tu consentimiento.',
    ] },
  ],
}

en.privacy = {
  title: 'Privacy policy',
  intro: 'How DaniVex.com handles personal data, in plain words. It applies to the danivex.com website. The DaiD program has its own information in its GitHub repository.',
  sections: [
    { h: '1. Data controller', body: [
      'Controller: {{controllerName}}, a private individual living in {{city}} ({{country}}), owner of the DaniVex project.',
      'Privacy contact: {{email}}. We reply within one month at the latest (GDPR art. 12).',
      'DaniVex has not appointed a data protection officer because it is not required to (GDPR art. 37).',
    ] },
    { h: '2. What data we process and why', body: [
      { table: { head: ['Activity', 'Data', 'Purpose', 'Legal basis', 'Retention'], rows: [
        ['Serving and protecting the site', 'IP address, browser, requested page, date and time', 'Delivering the site, security, abuse prevention', 'Legitimate interest (GDPR art. 6(1)(f))', "Hosting provider's technical logs, for their limited periods"],
        ['Request limit (anti-abuse)', 'IP address linked to a counter', 'Preventing abuse of the APIs', 'Legitimate interest (art. 6(1)(f))', '60 seconds'],
        ['Visit counter', 'No personal data: a total number and a session flag in your browser', 'Showing the number of visits', 'Not personal data', 'The flag is deleted when you close the tab'],
        ['Preferences', 'Language, avatar settings, your cookie choice (in your browser)', 'Remembering your preferences', 'Technical storage (art. 122 Italian Privacy Code)', 'Until you delete them; cookie choice, 6 months'],
        ['Player Scanner (searcher)', 'UID and region you enter', 'Looking up the requested public profile', 'Legitimate interest (art. 6(1)(f)) and your request', 'Not linked to you: we do not store who searches'],
        ['Player Scanner (player searched)', 'Public Free Fire profile data: UID, nickname, region, level, ranks, clan, visible items and creation date. We neither store nor show the signature or last login', 'Showing the profile and its change history', 'Legitimate interest (art. 6(1)(f)) in offering a lookup tool for already public information', 'Snapshot: 30 days from the last update. Change history: 12 months from the last change'],
      ] } },
      'We never ask for or store Free Fire passwords, payment data or sensitive data. There is no active user registration.',
      'You are not required to give us any data. Without technical connection data the site cannot be shown; without a UID the Player Scanner cannot search. Our legitimate interest is offering a safe, useful site and preventing abuse.',
    ] },
    { h: '3. Players shown in the Player Scanner', body: [
      "If you own a Free Fire account, its public data may be shown when someone searches its UID. We get it from third-party services that publish that information (see section 5), not from the game itself. You can object (GDPR art. 21) or ask for erasure (art. 17) by writing to {{email}} with the UID: we will add it to an exclusion list, delete the stored data, and the profile will no longer be shown or looked up.",
    ] },
    { h: '4. Minors', body: [
      'The site needs no registration and builds no visitor profiles. We use no personalised advertising and no commercial profiling. In Italy the minimum age to consent on your own to information society services is 14 (art. 2-quinquies Italian Privacy Code); if you are younger, ask a parent or guardian before sending us any data. If you think we received data from a minor without proper authorisation, write to us and we will delete it.',
    ] },
    { h: '5. Recipients and providers', body: [
      { list: [
        'Vercel Inc. (United States): hosting of the website and server functions. Acts as data processor.',
        'Upstash Inc.: Redis database holding the Player Scanner cache and anti-abuse counters. Acts as data processor.',
        'Player Scanner data providers (SiamBhau, FreeFireMania, FreeFireJornal): receive the UID and, if you give it, the region from our server. They never receive your IP address. They are independent third parties with their own policies.',
        'Player Scanner images (icon catalogue on jsDelivr and FreeFireMania): downloaded by our server; your browser does not connect to those services.',
        'GitHub (Microsoft): hosts the DaiD downloads. When you click a download link you leave DaniVex and GitHub\'s policy applies.',
        'Discord, WhatsApp, Instagram, TikTok, YouTube and Ko-fi: links only. We load none of their scripts or buttons; their policies apply once you open them.',
      ] },
      'We do not sell personal data or share it for advertising.',
    ] },
    { h: '6. Transfers outside the European Economic Area', body: [
      'Vercel and Upstash are US companies, so some technical data may be processed in the United States. These transfers rely on the EU-US adequacy decision (Data Privacy Framework) for certified companies or, otherwise, on the European Commission standard contractual clauses in their data processing agreements (GDPR arts. 45 and 46).',
    ] },
    { h: '7. Your rights', body: [
      'You can ask for access, rectification, erasure, restriction, portability, and object to processing (GDPR arts. 15-22), and withdraw any consent at any time without affecting what happened before. Write to {{email}}.',
      'You can also lodge a complaint with the Italian Garante per la protezione dei dati personali (www.garanteprivacy.it) or with the supervisory authority of your country of residence.',
      'We make no automated decisions with legal effects on you (GDPR art. 22).',
    ] },
    { h: '8. Security', body: [
      'The site runs on HTTPS only and uses security headers (content security policy, framing protection and HSTS). Provider keys live only on the server and never reach the browser.',
    ] },
    { h: '9. Changes', body: [
      'If processing changes (for example, if we turn on advertising or user accounts) we will update this page first and, where the law requires it, ask for your consent.',
    ] },
  ],
}

/* ------------------------------------------------------------------ COOKIES */
const storageRowsEs = [
  ['danivex:language', 'localStorage', 'Técnica', 'Recuerda el idioma elegido', 'Hasta que lo borres'],
  ['danivex:companion', 'localStorage', 'Técnica', 'Recuerda si el avatar está pausado o minimizado', 'Hasta que lo borres'],
  ['danivex:consent', 'localStorage', 'Técnica', 'Guarda tu elección sobre cookies', '6 meses'],
  ['danivex:sw-purge', 'localStorage', 'Técnica', 'Evita repetir la limpieza de una versión antigua de la web', 'Hasta que lo borres'],
  ['danivex-visit-session', 'sessionStorage', 'Técnica', 'Evita contar dos veces la misma visita (no identifica a nadie)', 'Al cerrar la pestaña'],
]
const storageRowsEn = [
  ['danivex:language', 'localStorage', 'Technical', 'Remembers the chosen language', 'Until you delete it'],
  ['danivex:companion', 'localStorage', 'Technical', 'Remembers whether the avatar is paused or minimised', 'Until you delete it'],
  ['danivex:consent', 'localStorage', 'Technical', 'Stores your cookie choice', '6 months'],
  ['danivex:sw-purge', 'localStorage', 'Technical', 'Avoids repeating the clean-up of an old site version', 'Until you delete it'],
  ['danivex-visit-session', 'sessionStorage', 'Technical', 'Avoids counting the same visit twice (identifies nobody)', 'When the tab closes'],
]

es.cookies = {
  title: 'Política de cookies',
  intro: 'Qué guarda DaniVex.com en tu navegador. Hoy solo hay almacenamiento técnico: no hay cookies de análisis, de publicidad ni de terceros.',
  sections: [
    { h: '1. Qué usamos', body: [
      'DaniVex.com no instala cookies HTTP. Usa el almacenamiento local del navegador solo para lo siguiente:',
      { table: { head: ['Nombre', 'Tipo', 'Categoría', 'Para qué sirve', 'Duración'], rows: storageRowsEs } },
      'Estos elementos son técnicos y no requieren consentimiento (art. 122 del Código de privacidad italiano y Directrices del Garante sobre cookies de 10 de junio de 2021).',
    ] },
    { h: '2. Servicios de terceros', body: [
      'No cargamos scripts, fuentes, píxeles ni botones de terceros: las fuentes tipográficas están alojadas en nuestro servidor y las imágenes del Player Scanner se sirven a través de él. Los enlaces a redes sociales, GitHub o Ko-fi solo se abren si los pulsas.',
    ] },
    { h: '3. Tu elección y cómo cambiarla', body: [
      'Si en el futuro activamos estadísticas o publicidad, no se cargarán hasta que des tu permiso. El aviso tendrá las opciones "Aceptar todo", "Rechazar todo" y "Personalizar", con el mismo peso; cerrarlo con la X equivale a rechazar. La publicidad, si existe, será siempre no personalizada.',
      'Puedes revisar o retirar tu elección cuando quieras desde el enlace "Preferencias de cookies" del pie de página. También puedes borrar el almacenamiento desde la configuración de tu navegador.',
    ] },
    { h: '4. Más información', body: ['Consulta la Política de privacidad para conocer el responsable, tus derechos y los proveedores.'] },
  ],
}
en.cookies = {
  title: 'Cookie policy',
  intro: 'What DaniVex.com stores in your browser. Today there is only technical storage: no analytics, advertising or third-party cookies.',
  sections: [
    { h: '1. What we use', body: [
      'DaniVex.com sets no HTTP cookies. It uses the browser\'s local storage only for the following:',
      { table: { head: ['Name', 'Type', 'Category', 'What it does', 'Duration'], rows: storageRowsEn } },
      'These items are technical and need no consent (art. 122 Italian Privacy Code and the Garante cookie guidelines of 10 June 2021).',
    ] },
    { h: '2. Third-party services', body: [
      'We load no third-party scripts, fonts, pixels or buttons: fonts are hosted on our server and Player Scanner images are served through it. Links to social networks, GitHub or Ko-fi only open if you click them.',
    ] },
    { h: '3. Your choice and how to change it', body: [
      'If we ever turn on statistics or advertising, nothing will load until you allow it. The notice will offer "Accept all", "Reject all" and "Customise" with equal weight; closing it with the X means reject. Any advertising will always be non-personalised.',
      'You can review or withdraw your choice at any time from the "Cookie preferences" link in the footer. You can also clear storage in your browser settings.',
    ] },
    { h: '4. More information', body: ['See the Privacy policy for the controller, your rights and our providers.'] },
  ],
}

/* -------------------------------------------------------------------- TERMS */
es.terms = {
  title: 'Términos y condiciones de uso',
  intro: 'Condiciones para usar DaniVex.com y sus herramientas gratuitas. Al usar la web las aceptas; si no estás de acuerdo, no la uses.',
  sections: [
    { h: '1. Quién ofrece el servicio', body: ['DaniVex.com es un proyecto personal gestionado por {{controllerName}} ({{country}}). Contacto: {{email}}.'] },
    { h: '2. Qué ofrece la web', body: [
      'Herramientas gratuitas para jugadores: generador de sensibilidad, Player Scanner (consulta de perfiles públicos de Free Fire), guías de root y la descarga del programa gratuito DaiD. No hay cuentas de usuario ni pagos dentro de la web.',
    ] },
    { h: '3. Sin afiliación', body: [
      'DaniVex no está afiliado, patrocinado ni aprobado por Garena, Free Fire, Google, Samsung, Nubia/RedMagic ni ninguna otra marca citada. Las marcas pertenecen a sus titulares y se mencionan solo para identificar productos compatibles.',
    ] },
    { h: '4. Uso correcto', body: [
      { list: [
        'No uses el Player Scanner para acosar, suplantar o perjudicar a otros jugadores.',
        'No hagas consultas automatizadas masivas ni intentes saltarte los límites de uso, y no ataques ni sobrecargues el servicio.',
        'No uses la web para actividades ilegales ni para infringir las condiciones de servicio de Free Fire.',
      ] },
      'Podemos limitar o bloquear el acceso a quien incumpla estas reglas.',
    ] },
    { h: '5. Guías de root y software', body: [
      'Las guías de root, desbloqueo de bootloader y modificación del sistema son informativas. Estas operaciones pueden borrar datos, anular la garantía, impedir el uso de aplicaciones bancarias o dejar el teléfono inutilizable. Las realizas bajo tu responsabilidad; haz siempre copias de seguridad.',
      'DaiD se distribuye gratis bajo su propia licencia, publicada en su repositorio de GitHub junto con los avisos de componentes de terceros. Comprueba la suma SHA-256 publicada antes de instalarlo.',
    ] },
    { h: '6. Exactitud de la información', body: [
      'Los datos del Player Scanner proceden de fuentes de terceros y pueden estar incompletos o desactualizados. La sensibilidad generada es una recomendación. No garantizamos resultados concretos en el juego.',
    ] },
    { h: '7. Responsabilidad', body: [
      'El servicio se ofrece gratis, "tal cual" y sin garantía de disponibilidad continua. Dentro de lo que permite la ley, DaniVex no responde de daños indirectos derivados del uso de la web o de las guías. Nada de esto limita la responsabilidad por dolo o culpa grave (art. 1229 del Código Civil italiano) ni los derechos que te reconozca como consumidor la ley de tu país.',
    ] },
    { h: '8. Propiedad intelectual', body: [
      'Los textos, el diseño, el logotipo de DaniVex y el avatar son del titular, salvo los componentes de terceros indicados en el Aviso legal, que mantienen sus licencias. Puedes enlazar libremente la web; no copies su contenido sin permiso.',
    ] },
    { h: '9. Menores', body: ['Si tienes menos de 14 años, usa la web con la supervisión de tus padres o tutores. No hagas operaciones de root sin la ayuda de un adulto.'] },
    { h: '10. Cambios y ley aplicable', body: [
      'Podemos actualizar estos términos; la fecha de arriba indica la última versión. Se rigen por la ley italiana, sin perjuicio de las normas imperativas de protección del consumidor de tu país de residencia (art. 6 Reglamento Roma I).',
    ] },
  ],
}
en.terms = {
  title: 'Terms of use',
  intro: 'Conditions for using DaniVex.com and its free tools. By using the site you accept them; if you disagree, do not use it.',
  sections: [
    { h: '1. Who provides the service', body: ['DaniVex.com is a personal project run by {{controllerName}} ({{country}}). Contact: {{email}}.'] },
    { h: '2. What the site offers', body: [
      'Free tools for players: sensitivity generator, Player Scanner (lookup of public Free Fire profiles), root guides and the download of the free DaiD program. There are no user accounts or payments on the site.',
    ] },
    { h: '3. No affiliation', body: [
      'DaniVex is not affiliated with, sponsored or endorsed by Garena, Free Fire, Google, Samsung, Nubia/RedMagic or any other brand mentioned. Trademarks belong to their owners and are mentioned only to identify compatible products.',
    ] },
    { h: '4. Fair use', body: [
      { list: [
        'Do not use the Player Scanner to harass, impersonate or harm other players.',
        'Do not run mass automated queries, try to bypass usage limits, or attack or overload the service.',
        'Do not use the site for illegal activities or to breach the Free Fire terms of service.',
      ] },
      'We may limit or block access for anyone who breaks these rules.',
    ] },
    { h: '5. Root guides and software', body: [
      'Guides on rooting, bootloader unlocking and system modification are for information. These operations can wipe data, void the warranty, break banking apps or brick the phone. You do them at your own risk; always back up first.',
      'DaiD is distributed free of charge under its own licence, published in its GitHub repository together with the third-party notices. Check the published SHA-256 checksum before installing it.',
    ] },
    { h: '6. Accuracy', body: [
      'Player Scanner data comes from third-party sources and may be incomplete or out of date. Generated sensitivity is a recommendation. We guarantee no specific in-game results.',
    ] },
    { h: '7. Liability', body: [
      'The service is free, provided "as is", with no guarantee of continuous availability. To the extent the law allows, DaniVex is not liable for indirect damage from using the site or the guides. Nothing here limits liability for wilful misconduct or gross negligence (art. 1229 Italian Civil Code) or the consumer rights granted by the law of your country.',
    ] },
    { h: '8. Intellectual property', body: [
      'Texts, design, the DaniVex logo and the avatar belong to the owner, except third-party components listed in the Legal notice, which keep their licences. You may link to the site freely; do not copy its content without permission.',
    ] },
    { h: '9. Minors', body: ['If you are under 14, use the site with a parent or guardian. Do not root a phone without an adult\'s help.'] },
    { h: '10. Changes and governing law', body: [
      'We may update these terms; the date above shows the latest version. They are governed by Italian law, without prejudice to the mandatory consumer protection rules of your country of residence (art. 6 Rome I Regulation).',
    ] },
  ],
}

/* -------------------------------------------------------------------- LEGAL */
const thirdPartyRows = [
  ['React, React DOM', 'MIT', 'Meta Platforms, Inc. y colaboradores / and contributors'],
  ['three.js', 'MIT', 'three.js authors'],
  ['Draco 3D decoder', 'Apache-2.0', 'Google LLC'],
  ['react-icons', 'MIT', 'react-icons contributors'],
  ['Phosphor Icons (vía react-icons)', 'MIT', 'Phosphor Icons'],
  ['Font Awesome Free brand icons (vía react-icons)', 'CC BY 4.0', 'Fonticons, Inc. — fontawesome.com'],
  ['Big Shoulders Display', 'SIL OFL 1.1', 'The Big Shoulders Project Authors'],
  ['Space Grotesk', 'SIL OFL 1.1', 'The Space Grotesk Project Authors'],
  ['Manrope', 'SIL OFL 1.1', 'The Manrope Project Authors'],
]

es.legal = {
  title: 'Aviso legal',
  intro: 'Información sobre el titular del sitio, exigida por la normativa sobre servicios de la sociedad de la información.',
  sections: [
    { h: '1. Titular', body: [
      { list: [
        'Titular: {{controllerName}}',
        'Residencia: {{city}} ({{country}})',
        'Correo electrónico: {{email}}',
        'Partita IVA: {{vatNumber}}',
      ] },
      'Sitio web: danivex.com. Software distribuido: DaiD (archivo DaiD.exe), gratuito.',
    ] },
    { h: '2. Alojamiento', body: ['La web está alojada por Vercel Inc. (Estados Unidos). Las descargas de DaiD se alojan en GitHub.'] },
    { h: '3. Marcas', body: [
      'Free Fire y Garena son marcas de Garena International / Sea Ltd. Android y Google Play son marcas de Google LLC. Samsung, RedMagic/Nubia y el resto de marcas citadas pertenecen a sus titulares. DaniVex no está afiliado a ninguno de ellos.',
    ] },
    { h: '4. Componentes de terceros de la web', body: [
      { table: { head: ['Componente', 'Licencia', 'Titular'], rows: thirdPartyRows } },
      'Los textos de las licencias de las fuentes están en /fonts/. Los créditos del avatar 3D están en /companion/CREDITS.txt. Los componentes de DaiD (scrcpy, ADB, FFmpeg, SDL y otros) se detallan en el archivo THIRD-PARTY-NOTICES de su repositorio.',
    ] },
    { h: '5. Documentos', body: ['Política de privacidad (/privacy), Política de cookies (/cookies) y Términos de uso (/terms).'] },
  ],
}
en.legal = {
  title: 'Legal notice',
  intro: 'Information about the site owner required by the rules on information society services.',
  sections: [
    { h: '1. Owner', body: [
      { list: [
        'Owner: {{controllerName}}',
        'Residence: {{city}} ({{country}})',
        'Email: {{email}}',
        'VAT number (partita IVA): {{vatNumber}}',
      ] },
      'Website: danivex.com. Distributed software: DaiD (file DaiD.exe), free of charge.',
    ] },
    { h: '2. Hosting', body: ['The site is hosted by Vercel Inc. (United States). DaiD downloads are hosted on GitHub.'] },
    { h: '3. Trademarks', body: [
      'Free Fire and Garena are trademarks of Garena International / Sea Ltd. Android and Google Play are trademarks of Google LLC. Samsung, RedMagic/Nubia and every other brand mentioned belong to their owners. DaniVex is not affiliated with any of them.',
    ] },
    { h: '4. Third-party components of the website', body: [
      { table: { head: ['Component', 'Licence', 'Owner'], rows: thirdPartyRows } },
      'Font licence texts are in /fonts/. 3D avatar credits are in /companion/CREDITS.txt. DaiD components (scrcpy, ADB, FFmpeg, SDL and others) are listed in the THIRD-PARTY-NOTICES file of its repository.',
    ] },
    { h: '5. Documents', body: ['Privacy policy (/privacy), Cookie policy (/cookies) and Terms of use (/terms).'] },
  ],
}

export const LEGAL_DOCS = Object.fromEntries(Object.keys(LEGAL_ROUTES).map((id) => [id, { es: es[id], en: en[id] }]))
