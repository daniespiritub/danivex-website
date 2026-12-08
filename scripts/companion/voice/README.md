# Companion voice

The fixed lines (section summaries and reactions in `src/companion/guide.js`) are
pre-generated MP3s in `public/companion/voice/<lang>/<id>.mp3`. Free, local, no account:

- TTS: Kokoro-82M (Apache-2.0), voices `ef_dora` (es), `pf_dora` (pt), `af_heart` (en).
- Post-process (ffmpeg): rubberband pitch +2 semitones (+1.5 en) with formants preserved,
  light compression, loudness -16 LUFS, mono MP3 56 kbps.
- Spoken text comes from `spokenForm()` in `guide.js`, the same rules the website uses
  for read-aloud, so names like Free Fire or Player Scanner sound the way gamers say them.

Regenerate (Python 3.11 venv with `kokoro soundfile misaki[en]`, CPU torch):

    node scripts/companion/voice/export-lines.mjs > lines.json
    python scripts/companion/voice/gen_all.py
    python scripts/companion/voice/check.py es public/companion/voice/es/*.mp3   # faster-whisper check

Paths in the scripts point at the original work folder (`D:/DaniVexChibi/tts`); adjust them if needed.
`tests/companion.test.js` fails if a fixed line has no clip.
