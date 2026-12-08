"""Generate a line with Kokoro, then make it brighter/bouncier (pitch up, a touch faster)."""
import os, sys, json, subprocess
os.environ.setdefault('HF_HOME', r'D:\DaniVexChibi\tts\hf')
os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS_WARNING', '1')
import numpy as np, soundfile as sf
from kokoro import KPipeline

SR = 24000
_pipes = {}


def pipe(lang):
    if lang not in _pipes:
        _pipes[lang] = KPipeline(lang_code=lang, repo_id='hexgrad/Kokoro-82M')
    return _pipes[lang]


def synth(text, lang, voice, speed=1.0):
    chunks = [a for _, _, a in pipe(lang)(text, voice=voice, speed=speed)]
    return np.concatenate([c.numpy() if hasattr(c, 'numpy') else c for c in chunks])


def brighten(wav_in, out, semitones=3.0, tempo=1.0, bitrate='56k'):
    """Natural pitch lift (formants preserved, no chipmunk effect), gentle polish, mp3 mono."""
    r = 2 ** (semitones / 12)
    af = (f'rubberband=pitch={r:.5f}:tempo={tempo:.4f}:formant=preserved:pitchq=quality,'
          'highpass=f=80,acompressor=threshold=-20dB:ratio=2:attack=10:release=120,'
          'loudnorm=I=-16:TP=-1.5:LRA=11,silenceremove=start_periods=1:start_threshold=-45dB')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav_in, '-af', af, '-ac', '1', '-ar', '24000',
                    '-c:a', 'libmp3lame', '-b:a', bitrate, out], check=True)


def make(text, lang, voice, out, speed=1.0, semitones=3.0, tempo=1.0):
    wav = synth(text, lang, voice, speed)
    tmp = out + '.wav'
    sf.write(tmp, wav, SR)
    brighten(tmp, out, semitones, tempo)
    os.remove(tmp)


if __name__ == '__main__':
    jobs = json.loads(sys.argv[1])
    for j in jobs:
        make(**j)
        print('ok', j['out'], flush=True)
