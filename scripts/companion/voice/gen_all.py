import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from speak import make
OUT = r'C:\Users\D\frontend\public\companion\voice'
VOICE = {'es': ('e', 'ef_dora'), 'pt': ('p', 'pf_dora'), 'en': ('a', 'af_heart')}
SAY = {  # spoken form only (the bubble keeps the written text)
    'es': [(r'DAiD', 'Dáid'), (r'root', 'rut'), (r'120 fps', 'ciento veinte efe pe ese'), (r'UID', 'u i de'), (r'DPI', 'de pe i')],
    'pt': [(r'DAiD', 'Dáid'), (r'Free Fire', 'Frí Fáier'), (r'root', 'rut'), (r'120 fps', 'cento e vinte éfe pê ésse'), (r'UID', 'u i dê'), (r'DPI', 'dê pê i')],
    'en': [(r'DAiD', 'Dah-eed'), (r'DaniVex', 'Dani Vex'), (r'120 fps', 'a hundred twenty F P S'), (r'UID', 'U I D')],
}
items = json.load(open(os.path.join(os.path.dirname(__file__), 'lines.json'), encoding='utf-8'))
only = set(sys.argv[1:])
for it in items:
    key = f"{it['lang']}/{it['id']}"
    if only and key not in only:
        continue
    text = it['say']   # spoken form comes from guide.js (same rules as the website)
    lang, voice = VOICE[it['lang']]
    os.makedirs(os.path.join(OUT, it['lang']), exist_ok=True)
    make(text, lang, voice, os.path.join(OUT, it['lang'], it['id'] + '.mp3'), speed=1.06, semitones=2.0 if it['lang'] != 'en' else 1.5)
    print('ok', key, flush=True)
