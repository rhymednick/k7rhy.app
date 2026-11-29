# Candidate 1 focus voices · capacitor model

**Status:** Model only, 2026-11-28. Not built, measured, or decided. The owner chose to make the former Bass Cut end a second focus voice, so each end of the DPDT on-off-on voice switch puts a capacitor from the pickup mix to ground. Only one pole is needed. The capacitor values and the new position's name are open. Part of the [Coupeville voicing experiments record](../README.md).

## Why capacitors

The voice switch's center is the stock Lipstick circuit, so its ends can only add parts, and no position may be significantly quieter than the center (owner, 2026-11-28). The [inductor](bass-cut-model.md) and the [bridge splits](bass-cut-split-model.md) each lost 6 dB or more. A capacitor from the mix to ground keeps the bass level unchanged and moves the pickup's resonant peak down, focusing the mids instead.

## Method

[`focus-model.mjs`](focus-model.mjs) reuses the circuit and stand-in pickups of the [split model](bass-cut-split-model.md#inputs-and-sources): volume and tone at 10, a 470 pF cable, a 1 MΩ amp and 100 pF of pickup capacitance. It models the bridge alone, and the bridge with the chosen lipstick add: in series, with the Rev 1.0 2.2 kΩ split on push-switch pole B. Each result is relative to Full in the same pickup state.

![Focus capacitors: level relative to Full against frequency](focus-model.png)

## Results

**Bridge alone** (Full peak 2.9 kHz)

| Capacitor | 100 Hz | 1 kHz | 3 kHz |    Peak | Peak level vs Full peak | Octaves below Full |
| --------- | -----: | ----: | ----: | ------: | ----------------------: | -----------------: |
| 470 pF    |   +0.0 |  +0.8 |  −4.8 | 2.2 kHz |                    +1.4 |               0.40 |
| 1 nF      |   +0.0 |  +1.7 | −10.2 | 1.8 kHz |                    +2.0 |               0.69 |
| 2.2 nF    |   +0.0 |  +4.0 | −16.8 | 1.4 kHz |                    +2.3 |               1.09 |
| 4.7 nF    |   +0.1 |  +6.7 | −23.3 |  974 Hz |                    +1.9 |               1.56 |

**Lipstick added: series + 2.2 kΩ split** (Full peak 3.2 kHz)

| Capacitor | 100 Hz | 1 kHz | 3 kHz |    Peak | Peak level vs Full peak | Octaves below Full |
| --------- | -----: | ----: | ----: | ------: | ----------------------: | -----------------: |
| 470 pF    |   +0.0 |  +0.6 |  −2.1 | 2.4 kHz |                    +0.8 |               0.42 |
| 1 nF      |   +0.0 |  +1.3 |  −7.4 | 1.9 kHz |                    +1.0 |               0.71 |
| 2.2 nF    |   +0.0 |  +2.8 | −14.2 | 1.4 kHz |                    +0.8 |               1.15 |
| 4.7 nF    |   +0.1 |  +4.2 | −21.0 | 1.0 kHz |                    +0.0 |               1.67 |

## What the model shows

1. **No value drops the level.** The bass is unchanged and each peak sits 0–2.3 dB above Full's. The treble above the new peak falls away, which is the focus effect.
2. **Values set how far the voice moves.** On the bridge alone the peak moves from 2.9 kHz down to 2.2 kHz (470 pF), 1.8 kHz (1 nF), 1.4 kHz (2.2 nF) or about 1.0 kHz (4.7 nF).
3. **Pair spacing.** The record's existing values, 1 nF and 2.2 nF (also the pair in the dual-load pot video), put the two ends only 0.4 octave apart. 1 nF and 4.7 nF sit 0.9 octave apart and step down roughly evenly from Full. 470 pF and 2.2 nF sit 0.7 octave apart, with 470 pF the subtlest voice.
4. **The lipstick add shifts little.** With the lipstick added, the peaks land within about 0.2 kHz of the bridge-alone values.

## Compared with the master tone

The owner asked on 2026-11-28 whether the focus voices differ enough to matter. One test is whether the master tone already reaches them. In the model, it does not. Turning the tone down puts less track resistance between the wiper and the 22 nF capacitor. That damps the resonant peak and lowers the mids, and the peak only returns, near 440 Hz, at tone 0. The focus voices instead raise 1 kHz and keep a sharp peak between 1 and 1.8 kHz.

| Setting (bridge alone)      | 100 Hz | 1 kHz | 3 kHz |    Peak | Peak level vs Full peak |
| --------------------------- | -----: | ----: | ----: | ------: | ----------------------: |
| Upper Focus, 1 nF           |   +0.0 |  +1.7 | −10.2 | 1.8 kHz |                    +2.0 |
| Mid Focus, 4.7 nF           |   +0.1 |  +6.7 | −23.3 |  974 Hz |                    +1.9 |
| Tone, 150k to the capacitor |   −0.2 |  −0.6 |  −5.0 | 2.3 kHz |                    −4.3 |
| Tone, 50k to the capacitor  |   −0.1 |  −2.3 | −12.0 |    none |                    −6.1 |
| Tone, 15k to the capacitor  |   +0.2 |  −6.7 | −21.2 |    none |                    −5.3 |
| Tone, 0k (tone fully down)  |   +0.4 | −11.3 | −36.7 |  440 Hz |                    −1.0 |

So the voices are physically distinct from anything the tone knob gives. Whether they are musically worth a switch is a listening judgment the model cannot make.

**Audition before building.** With the volume at 10, a capacitor between the output jack's tip and sleeve is electrically the same as the switch position, because the volume input and the jack are then the same point. Clipping a 1 nF and then a 4.7 nF film capacitor across the jack's lugs, or across the tip and sleeve of a cable plug, lets the owner hear both voices on the existing Lipstick in a few minutes. For scale, 1 nF is very roughly the capacitance of 10 m of extra guitar cable, and 4.7 nF of 47 m.

## Limits

The same stand-ins and limits as the [split model](bass-cut-split-model.md#limits): no measured inductances, no string-position effects, volume and tone at 10 only, and no audio.

## Reproducing

From the repository root:

```sh
node docs/engineering/coupeville-voicing-experiments/candidate-1-focus-switch/focus-model.mjs
```
