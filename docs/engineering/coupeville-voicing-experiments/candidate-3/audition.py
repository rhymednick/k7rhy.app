"""Generate the 48 kHz mono WAV comparison with Python and NumPy."""
import wave
from pathlib import Path
import numpy as np
from model import MODES, transfer

rate = 48000
dry = np.zeros(6 * rate)
rng = np.random.default_rng(1234)


def pluck(start, midi, duration, strength=1, mute=False):
    f = 440 * 2 ** ((midi - 69) / 12)
    t = np.arange(int(duration * rate)) / rate
    y = np.zeros_like(t)
    for h in range(1, min(100, int(15000 / f))):
        # Pluck position and a common bridge sensing position for both coils.
        amp = np.sin(np.pi*h*.17) * np.sin(np.pi*h*.09) / h
        life = (.14 if mute else 1.7) / (1 + .055*h**1.35)
        y += amp * np.exp(-t/life) * np.cos(2*np.pi*f*h*(1+.000004*h*h)*t)
    env = np.minimum(1,t/.003)*np.minimum(1,(duration-t)/.032)
    y += .036*rng.normal(size=len(t))*np.exp(-t/.007)
    j = round(start*rate)
    dry[j:j+len(t)] += y*env*strength


for beat, notes, duration, mute in [
    (0,[40],.23,True),(.32,[40],.23,True),(.64,[47,52,55,62],.30,False),
    (1.12,[40],.25,True),(1.44,[47,52,55,62],.68,False),
    (2.24,[43],.38,False),(2.64,[45],.38,False),(3.04,[50,57],.52,False),
    (3.64,[55],.32,False),(3.99,[59],.36,False),(4.40,[62,67],1.32,False)]:
    for i, note in enumerate(notes):
        pluck(beat+i*.012, note, duration, 1/len(notes)**.45, mute)

n = 2**int(np.ceil(np.log2(len(dry)+rate)))
freq = np.fft.rfftfreq(n, 1/rate)
z = np.exp(-2j*np.pi*freq/rate)
# BS.1770 K-weighting biquads for 48 kHz, applied to a zero-padded clip.
def biquad(b,a):
    return (b[0]+b[1]*z+b[2]*z*z)/(1+a[0]*z+a[1]*z*z)
weight = (biquad([1.53512485958697,-2.69169618940638,1.19839281085285],
                  [-1.69065929318241,.73248077421585])
          * biquad([1,-2,1],[-1.99004745483398,.99007225036621]))


def loudness(y):
    weighted = np.fft.irfft(np.fft.rfft(y,n)*weight,n)[:len(y)]
    energy = np.array([np.mean(weighted[i:i+19200]**2)
                       for i in range(0,len(y)-19199,4800)])
    absolute = energy[energy>10**((-70+.691)/10)]
    return -.691+10*np.log10(np.mean(absolute[absolute>np.mean(absolute)*.1]))


def save(name, y):
    pcm = np.rint(y*32767).astype('<i2')
    with wave.open(str(Path(__file__).with_name(name)), 'wb') as w:
        w.setparams((1,2,rate,0,'NONE',''))
        w.writeframes(pcm.tobytes())
    return pcm.astype(float)/32767


spectrum = np.fft.rfft(dry,n)
clips = []
for mode in MODES:
    h = transfer(np.maximum(freq,1e-8), mode)
    y = np.fft.irfft(spectrum*h,n)[:len(dry)]
    target = -22
    for _ in range(2):
        y *= 10**((target-loudness(y))/20)
    clips.append(y)
trim = min(1,.85/max(np.max(abs(y)) for y in clips))
segments = []
for mode,y in zip(MODES,clips):
    clip = save(mode.lower().replace(' ','-')+'.wav',y*trim)
    print(mode, round(loudness(clip),3), 'LUFS', round(np.max(abs(clip)),3),'peak')
    segments.extend((clip,np.zeros(rate)))
save('comparison.wav',np.concatenate(segments[:-1]))
