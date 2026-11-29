# Candidate 1 Bass Cut · shunt-inductor model

**Status:** Model only, 2026-11-28. Not built or measured. **Rejected by the owner the same day: too quiet.** The [split model](bass-cut-split-model.md) follows it. The owner asked for this model to help decide whether an inductor from the pickup mix to ground can be the Bass Cut end of the on-off-on voice switch. Part of the [Coupeville voicing experiments record](../README.md).

## Why an inductor

The voice switch is a DPDT on-off-on, and its center is the stock Lipstick circuit (owner, 2026-11-28). The pickup mix is therefore wired straight to the volume input, and each end position can only add a part between existing points. It cannot put a capacitor in series, which is how the record first described Bass Cut. An inductor from the mix to ground is a bass cut that an end position can add: it passes low frequencies to ground and has less effect as frequency rises.

## Method

[`bass-cut-model.mjs`](bass-cut-model.mjs) computes the output at the amp with volume and tone at 10. At tone 10 the tone wiper sits at the `CW` end, so the full 500 kΩ track and the 22 nF capacitor hang across `BUS`; at volume 10 the treble bleed has no effect. The model includes a 470 pF cable, a 1 MΩ amp input and 100 pF of pickup capacitance.

It models two pickup selections: the bridge alone, and the bridge with the lipstick in series (the owner's new lipstick add). Each result is the level relative to Full for the same pickups, before any loudness matching. The record's series 2.2 nF Bass Cut is included as a reference for the voice the record aimed for, although the switch cannot provide it.

![Bass Cut inductor model: level relative to Full against frequency](bass-cut-model.png)

## Inputs and sources

| Input                         | Value                      | Source                                                                                                                                                           |
| ----------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bridge (GFS Vintage ’59) DCR  | 8.6 kΩ                     | [Lipstick reference](../../relay-lipstick-reference.md): 8.5–8.8 kΩ                                                                                              |
| Bridge inductance             | 4.8 H (corners 4.0, 5.5 H) | Stand-in; GFS publishes none. Between the Fender ShawBucker 2 (4.5 H, Fender's product page) and the Seymour Duncan Antiquity bridge (5.12 H, retailer listing). |
| Lipstick (GFS Pro-Tube) DCR   | 6 kΩ                       | [Relay Reef reference](../../relay-reef-reference.md): about 6 kΩ                                                                                                |
| Lipstick inductance           | 2.0 H (corners 1.5, 3.0 H) | Assumption. No published figure was found.                                                                                                                       |
| 100 mH inductor               | 90 Ω DCR                   | Bourns 5900-104-RC, the [Candidate 3 choke](../README.md#choke-selection); distributor-listed 82–90 Ω                                                            |
| 500 mH, 1 H and 2 H inductors | 60, 100 and 200 Ω DCR      | Generic parts; DCR assumed. Corner cases halve and double it.                                                                                                    |
| Cable                         | 470 pF (corners 300, 700)  | As in the Candidate 3 model                                                                                                                                      |

## Results

Level relative to Full in dB. **100 Hz minus 1 kHz** is how much further the bass drops than the mids: the bass cut you would hear after turning the amp up to match levels. **Peak** is the frequency of the resonant peak; Full peaks at 2.9 kHz on the bridge alone and 2.3 kHz with the lipstick in series.

**Bridge alone**

| Bass Cut               | 100 Hz | 300 Hz | 1 kHz | 3 kHz | 100 Hz minus 1 kHz |     Peak |
| ---------------------- | -----: | -----: | ----: | ----: | -----------------: | -------: |
| 100 mH                 |  −38.1 |  −35.4 | −34.5 | −38.9 |               −3.7 | 21.2 kHz |
| 500 mH                 |  −28.9 |  −22.6 | −21.1 | −24.9 |               −7.8 |  9.9 kHz |
| 1 H                    |  −23.1 |  −17.1 | −15.8 | −19.0 |               −7.3 |  7.3 kHz |
| 2 H                    |  −17.4 |  −12.0 | −11.0 | −13.1 |               −6.4 |  5.5 kHz |
| Series 2.2 nF (record) |  −11.4 |   −4.4 |  −1.7 |  +0.6 |               −9.6 |  3.1 kHz |

**Bridge + lipstick in series**

| Bass Cut               | 100 Hz | 300 Hz | 1 kHz | 3 kHz | 100 Hz minus 1 kHz |     Peak |
| ---------------------- | -----: | -----: | ----: | ----: | -----------------: | -------: |
| 100 mH                 |  −42.3 |  −38.9 | −37.5 | −38.0 |               −4.8 | 21.2 kHz |
| 500 mH                 |  −33.0 |  −26.0 | −24.0 | −23.9 |               −9.0 |  9.7 kHz |
| 1 H                    |  −27.1 |  −20.3 | −18.4 | −17.6 |               −8.7 |  7.1 kHz |
| 2 H                    |  −21.3 |  −14.9 | −13.3 | −11.3 |               −8.0 |  5.3 kHz |
| Series 2.2 nF (record) |  −11.1 |   −4.2 |  −1.5 |  +1.4 |               −9.6 |  2.6 kHz |

**Corner cases.** Over the pickup-inductance, inductor-DCR and cable corners above, the 1 kHz level loss ranges are:

| Inductor | Bridge alone   | Bridge + lipstick in series |
| -------- | -------------- | --------------------------- |
| 100 mH   | −36.1 to −32.5 | −40.1 to −35.3              |
| 500 mH   | −22.6 to −19.5 | −26.4 to −22.1              |
| 1 H      | −17.2 to −14.3 | −20.8 to −16.6              |
| 2 H      | −12.2 to −9.7  | −15.4 to −11.7              |

**Larger inductors.** Computed separately for the bridge alone, assuming 100 Ω of DCR per henry: an inductor equal to the bridge's own 4.8 H loses 6.2 dB at 1 kHz and 10.7 dB at 100 Hz. A 10 H inductor loses 3.5 dB at 1 kHz.

## What the model shows

1. **Every practical inductor costs a lot of level.** At 1 kHz, a 2 H inductor loses about 11 dB on the bridge alone and 13 dB with the lipstick in series. 1 H loses 16–18 dB, 500 mH 21–24 dB, and the 100 mH Candidate 3 choke 35–38 dB. The loss is set by the inductor's size relative to the pickups' own inductance, so it is worst on the highest-inductance selection, the series lipstick.
2. **The bass cut itself is close to the record's intent.** Once levels are matched, the 500 mH to 2 H inductors cut 100 Hz by 6–9 dB relative to 1 kHz. The record's series 2.2 nF cut it by 9.6 dB.
3. **They also move the treble a long way.** The inductor in parallel with the pickups lowers the total inductance, so the resonant peak rises from 2.9 kHz (Full, bridge alone) to 5.5 kHz with 2 H, 7.3 kHz with 1 H and 9.9 kHz with 500 mH. With 100 mH it leaves the audio band. Level-matched, that is a much brighter, glassier voice than the series capacitor, which barely moves the peak.
4. **Keeping the loss small needs an inductor several times the pickup's own.** One equal to the bridge (about 5 H) still loses about 6 dB, and 10 H about 3.5 dB. Inductors that large are physically big parts; none was looked up for this model.

## Limits

- The bridge and lipstick inductances are stand-ins and assumptions. Measure both on an LCR meter and re-run before relying on any figure.
- The model has no magnetic losses, no hum, no pickup-to-pickup coupling and no amp or speaker. Only volume 10 and tone 10 are modeled.
- No audio was rendered. The Candidate 3 renderer needs NumPy, which was not installed where this was run.

## Reproducing

From the repository root:

```sh
node docs/engineering/coupeville-voicing-experiments/candidate-1-focus-switch/bass-cut-model.mjs
```

It prints the tables above and rewrites `bass-cut-model.svg` and `bass-cut-model.png`.
