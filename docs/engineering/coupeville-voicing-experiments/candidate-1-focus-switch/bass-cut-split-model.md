# Candidate 1 Bass Cut · bridge split model

**Status:** Model only, 2026-11-28. Not built or measured. **Bass Cut as a split was rejected by the owner the same day under the no-level-drop rule; the series lipstick add with the 2.2 kΩ split was adopted.** The [focus model](focus-model.md) follows it. After the [shunt inductor](bass-cut-model.md) was rejected as too quiet, the owner asked for a bridge partial split and a full split to be modeled as the Bass Cut end of the on-off-on voice switch. The owner will decide the center split afterward, and whether a choice fits the existing controls is part of that decision. Part of the [Coupeville voicing experiments record](../README.md).

## What was modeled

- **Bass Cut as a bridge split.** One voice-switch pole connects the bridge humbucker's series junction to ground at the Bass Cut end. A partial split goes through 2.2 kΩ, the Rev 1.0 starting value (one quarter of the bridge's resistance). A full split is a direct short. Either way the junction-to-ground coil is shunted.
- **The lipstick add.** The owner's new series add is compared with the Rev 1.0 parallel add, each with and without the Rev 1.0 partial split, to inform the center-split decision.

[`bass-cut-split-model.mjs`](bass-cut-split-model.mjs) uses the same circuit as the [inductor model](bass-cut-model.md): volume and tone at 10, a 470 pF cable, a 1 MΩ amp input and 100 pF of pickup capacitance. The humbucker is two equal coupled windings, as in the [Candidate 3 model](../candidate-3/model.py). Bass Cut results are levels relative to Full for the same pickups; lipstick-add results are relative to the full bridge alone. All are before loudness matching.

![Bass Cut split model: level relative to Full against frequency](bass-cut-split-model.png)

## Inputs and sources

| Input                       | Value                                        | Source                                                                                 |
| --------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------- |
| Bridge DCR                  | 8.6 kΩ, split evenly between coils           | [Lipstick reference](../../relay-lipstick-reference.md): 8.5–8.8 kΩ                    |
| Bridge inductance           | 4.8 H (corners 4.0, 5.5 H)                   | Stand-in, as in the [inductor model](bass-cut-model.md#inputs-and-sources)             |
| Coil coupling               | 0.2 (corners 0.1, 0.35)                      | As in the Candidate 3 model                                                            |
| Coil EMFs                   | Equal and in phase (corners 0.8, 1.2)        | As in the Candidate 3 model                                                            |
| Lipstick DCR and inductance | 6 kΩ; 2.0 H (corners 1.5, 3.0 H)             | DCR from the [Relay Reef reference](../../relay-reef-reference.md); inductance assumed |
| Lipstick EMF                | Half the bridge's (corners 0.35, 0.65 of it) | Assumption: about one bridge coil's worth. No measurement exists.                      |
| Partial-split resistor      | 2.2 kΩ                                       | Lipstick Rev 1.0 starting value                                                        |
| Cable                       | 470 pF (corners 300, 700)                    | As in the Candidate 3 model                                                            |

The corner cases combine every pair of values above: 64 cases.

## Results

**100 Hz minus 1 kHz** is how much further the bass drops than the mids after levels are matched; a negative number is a bass cut. **Peak** is the resonant peak. Full peaks at 2.9 kHz on the bridge alone and 2.3 kHz with the lipstick in series.

**Bass Cut, bridge alone**

| Bass Cut               | 100 Hz | 300 Hz | 1 kHz | 3 kHz | 100 Hz minus 1 kHz |    Peak |
| ---------------------- | -----: | -----: | ----: | ----: | -----------------: | ------: |
| Partial split, 2.2 kΩ  |   −3.5 |   −4.2 |  −6.9 |  −9.8 |               +3.5 | 4.7 kHz |
| Full split             |   −6.0 |   −6.6 |  −8.0 |  −9.7 |               +2.0 | 4.7 kHz |
| Series 2.2 nF (record) |  −11.4 |   −4.4 |  −1.7 |  +0.6 |               −9.6 | 3.1 kHz |

Corner cases at 1 kHz: partial split −9.4 to −5.1 dB, full split −11.5 to −5.8 dB. 100 Hz minus 1 kHz: partial +2.1 to +5.5, full +0.8 to +4.6.

**Bass Cut, bridge + lipstick in series**

| Bass Cut               | 100 Hz | 300 Hz | 1 kHz | 3 kHz | 100 Hz minus 1 kHz |    Peak |
| ---------------------- | -----: | -----: | ----: | ----: | -----------------: | ------: |
| Partial split, 2.2 kΩ  |   −2.1 |   −2.6 |  −4.1 |  −1.0 |               +2.0 | 3.2 kHz |
| Full split             |   −3.4 |   −3.8 |  −4.5 |  −0.5 |               +1.1 | 3.2 kHz |
| Series 2.2 nF (record) |  −11.1 |   −4.2 |  −1.5 |  +1.4 |               −9.6 | 2.6 kHz |

Corner cases at 1 kHz: partial split −6.5 to −2.6 dB, full split −7.4 to −2.8 dB. 100 Hz minus 1 kHz: partial +1.1 to +3.7, full +0.4 to +2.7.

**Lipstick add, relative to the full bridge alone**

| Lipstick add                             | 100 Hz | 1 kHz | 3 kHz |    Peak | 1 kHz over the corner cases |
| ---------------------------------------- | -----: | ----: | ----: | ------: | --------------------------: |
| Parallel add (Rev 1.0 without its split) |   −2.9 |  −4.0 |  −6.5 | 5.5 kHz |                −7.2 to −1.5 |
| Parallel add + 2.2 kΩ split (Rev 1.0)    |   −4.5 |  −6.7 | −10.4 | 6.7 kHz |               −10.4 to −3.9 |
| Series add                               |   +3.3 |  +3.5 |  −0.3 | 2.3 kHz |                +2.2 to +5.0 |
| Series add + 2.2 kΩ split                |   +1.2 |  −0.7 |  −1.4 | 3.2 kHz |                −4.2 to +2.1 |
| Series add + full split                  |   −0.1 |  −1.0 |  −0.9 | 3.2 kHz |                −5.0 to +2.0 |

## What the model shows

1. **Electrically, a bridge split is not a bass cut.** It lowers the mids more than the bass and moves the treble peak up, from 2.9 kHz to 4.7 kHz on the bridge alone. Once levels are matched, 100 Hz ends up 2–3.5 dB _stronger_ relative to 1 kHz, the opposite of the record's series 2.2 nF, which cut 100 Hz by 9.6 dB relative to 1 kHz. The split's voice is a thinner-mid, brighter one. One limit matters here: the model treats both coils as hearing the string identically. A real single coil also sounds thinner because it senses the string at one point, and the model cannot show that.
2. **It costs some level, much less than the inductor.** On the bridge alone, the partial split loses 6.9 dB at 1 kHz and the full split 8.0 dB. With the lipstick in series they lose about 4 dB. The inductor lost 11–38 dB.
3. **Partial and full split differ little electrically.** At 1 kHz they are about 1 dB apart, and their peaks coincide. The partial split keeps 2.5 dB more of the 100 Hz range.
4. **The parallel add reproduces the drop the owner reported.** Adding the lipstick in parallel loses 4.0 dB at 1 kHz (−7.2 to −1.5 dB over the corners), and the Rev 1.0 split makes it 6.7 dB, so the split worsened the drop rather than fixing it.
5. **The series add reverses it.** Adding the lipstick in series gains 3.5 dB (+2.2 to +5.0 dB) and lowers the peak to 2.3 kHz, a darker voice. Adding the 2.2 kΩ split to the series add lands within 1 dB of the bridge alone (−0.7 dB; −4.2 to +2.1 dB over the corners), with its peak at 3.2 kHz, close to the bridge's 2.9 kHz.

## Fit with the existing controls

Every option modeled here fits the switches already in the design, with no new switch:

| Function                                  | Switch and pole                     | Wiring                                                                                                                                                         |
| ----------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Series lipstick add                       | Volume push switch, pole A          | Common on the pickup mix; off throw on the selector common; on throw on the lipstick hot. The lipstick return goes to the selector common, its case to ground. |
| Center split with the lipstick (optional) | Volume push switch, pole B          | As on Rev 1.0: common on the bridge junction; on throw through 2.2 kΩ to ground.                                                                               |
| Bass Cut split                            | Voice switch, pole 1, Bass Cut end  | Common on the bridge junction; Bass Cut throw to ground through 2.2 kΩ (partial) or directly (full).                                                           |
| Mid Focus                                 | Voice switch, pole 2, Mid Focus end | Common on the pickup mix; Mid Focus throw through CM 2.2 nF to ground.                                                                                         |

Consequences to weigh:

- **Bass Cut needs the bridge selected.** In the Neck position, a split of the bridge has no effect, so that end of the voice switch does nothing.
- **The two splits share the bridge junction.** If the lipstick-add split and a partial Bass Cut are both on, the two 2.2 kΩ resistors are in parallel (1.1 kΩ), a deeper split. A full-split Bass Cut overrides the lipstick-add split.
- **The series add needs separate lipstick leads.** The lipstick's return must be separate from its case, because the return now sits on the selector common rather than ground. The model assumes the lipstick adds in phase with the humbuckers; if the level drops instead of rising on the bench, swap the lipstick's hot and return.

## Limits

- The bridge and lipstick inductances and the lipstick's EMF are stand-ins and assumptions. The lipstick-add levels depend most on the lipstick's EMF; measuring the pickups (inductance on an LCR meter, and level on the bench) would firm them up.
- No string-position effects, magnetic losses, hum or amp and speaker. Only volume 10 and tone 10.
- No audio was rendered; NumPy was not installed where this was run.

## Reproducing

From the repository root:

```sh
node docs/engineering/coupeville-voicing-experiments/candidate-1-focus-switch/bass-cut-split-model.mjs
```

It prints the tables above and rewrites `bass-cut-split-model.svg` and `bass-cut-split-model.png`.
