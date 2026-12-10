// Shared helpers for legal documents (pure, used by React and by the build prerender).
import { LEGAL_IDENTITY, LEGAL_UPDATED } from './identity.js'
import { LEGAL_DOCS, OPTIONAL_FIELDS, PLACEHOLDER_LABELS } from './documents.js'

export function docLanguage(language) {
  return language === 'en' ? 'en' : 'es'
}

// Splits "text {{field}} text" into parts: strings and { missing, label } / filled values.
export function fillParts(text, lang, identity = LEGAL_IDENTITY) {
  return String(text).split(/(\{\{\w+\}\})/).filter(Boolean).map((part) => {
    const match = part.match(/^\{\{(\w+)\}\}$/)
    if (!match) return part
    const value = String(identity[match[1]] || '').trim()
    if (value) return value
    const label = PLACEHOLDER_LABELS[match[1]]?.[lang] || match[1]
    return { missing: true, label: lang === 'en' ? `[pending: ${label}]` : `[pendiente: ${label}]` }
  })
}

// Drops list lines that only make sense when an optional field (e.g. VAT number) exists.
export function visibleItems(list, identity = LEGAL_IDENTITY) {
  return list.filter((item) => !OPTIONAL_FIELDS.some((key) => item.includes(`{{${key}}}`) && !String(identity[key] || '').trim()))
}

export function formatUpdated(lang) {
  const date = new Date(`${LEGAL_UPDATED}T12:00:00Z`)
  return date.toLocaleDateString(lang === 'en' ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const inline = (text, lang) => fillParts(text, lang).map((part) => typeof part === 'string'
  ? esc(part) : `<span class="legal-missing">${esc(part.label)}</span>`).join('')

// Static HTML for the prerendered page (readable without JavaScript and by crawlers).
export function legalDocHtml(id, language = 'es') {
  const lang = docLanguage(language)
  const doc = LEGAL_DOCS[id][lang]
  const block = (item) => {
    if (typeof item === 'string') return `<p>${inline(item, lang)}</p>`
    if (item.list) return `<ul>${visibleItems(item.list).map((li) => `<li>${inline(li, lang)}</li>`).join('')}</ul>`
    if (item.table) return `<div class="legal-table-wrap"><table><thead><tr>${item.table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${
      item.table.rows.map((row) => `<tr>${row.map((cell, i) => `<td data-label="${esc(item.table.head[i])}">${inline(cell, lang)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
    return ''
  }
  return `<main class="legal-main"><h1>${esc(doc.title)}</h1><p class="legal-updated">${lang === 'en' ? 'Last updated' : 'Última actualización'}: ${esc(formatUpdated(lang))}</p><p>${inline(doc.intro, lang)}</p>${
    doc.sections.map((section) => `<section><h2>${esc(section.h)}</h2>${section.body.map(block).join('')}</section>`).join('')}<p><a href="/">DaniVex</a></p></main>`
}
