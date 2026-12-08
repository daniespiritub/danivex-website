import { summaries, lines, spokenForm } from 'file:///C:/Users/D/frontend/src/companion/guide.js'
const out = []
for (const lang of ['es', 'pt', 'en']) {
  for (const [key, text] of Object.entries(summaries[lang])) out.push({ lang, id: `summary-${key}`, text, say: spokenForm(text, lang) })
  for (const [action, list] of Object.entries(lines[lang])) list.forEach((text, i) => { if (!/^z+/i.test(text)) out.push({ lang, id: `${action}-${i}`, text, say: spokenForm(text, lang) }) })
}
console.log(JSON.stringify(out))
