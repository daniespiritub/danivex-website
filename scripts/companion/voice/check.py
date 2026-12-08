import os, sys
os.environ.setdefault('HF_HOME', r'D:\DaniVexChibi\tts\hf')
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
for f in sys.argv[2:]:
    segs, _ = m.transcribe(f, language=sys.argv[1], beam_size=3)
    print(os.path.basename(f), '|', ' '.join(s.text.strip() for s in segs), flush=True)
