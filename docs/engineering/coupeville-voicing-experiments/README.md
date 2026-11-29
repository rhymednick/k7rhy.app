# Coupeville voicing experiments · engineering record

Opened 2026-11-28 · Coupeville-body test platform carrying a variant of the Relay Lipstick electronics.

**Status: Candidate 1 approved to build first; not built.** Candidates 2 and 3 are retained alternatives. The numbering identifies the three proposals in the order discussed. All component choices for the new voices are provisional. Candidate 3 has an electrical simulation and a synthetic audition. No physical measurements or listening verdicts for these three candidates were supplied.

**Source.** The owner's 2026-11-28 design conversation with Codex, handed off as `coupeville-voicing-record.zip` and processed into this record the same day. The handoff did not include the owner's own words, so the decisions below are as Codex reported them. It also carried copies of the [Lipstick reference](../relay-lipstick-reference.md) and the [treble-bleed netlist](../treble-bleed-switch/netlist.md), identical to the files already in this repository. [Verification of the handoff](#verification-of-the-handoff) lists what was checked; [Open questions](#open-questions) lists what was not settled.

## Decisions

| Date       | Decision                                                                                                                                                               | Status       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 2026-11-28 | Build Candidate 1 (Bass Cut / Full / Mid Focus) first. Keep Candidates 2 and 3 as alternatives for comparison.                                                         | Approved     |
| 2026-11-28 | On this platform, lipstick-add does not also engage the bridge resistor split. Pickup selection, lipstick-add and voicing are independent controls.                    | Approved     |
| 2026-11-28 | Candidate 1 is named "Bass Cut / Full / Mid Focus" for future comparison.                                                                                              | Approved     |
| 2026-11-28 | Voice with fixed presets on a three-position switch, as Candidate 1 does, rather than a variable pot. The owner judged each branch probably has one preferred setting. | Approved     |
| 2026-11-28 | All Candidate 1, 2 and 3 component values.                                                                                                                             | Proposed     |
| 2026-11-28 | Custom pickup wind with a built-in coil capacitor; changes to Arc; passive diode clipping as a preset.                                                                 | Not selected |

## Design brief

The owner wanted a voice a player would reach for in a part, with enough contrast to justify the control. The test platform is a Coupeville body carrying a variant of the Relay Lipstick electronics. The [Lipstick Rev 1.0 baseline](../relay-lipstick-reference.md) specifies a GFS Vintage ’59 bridge humbucker, Pro-Tube middle lipstick and Professional Alnico II neck humbucker. The three-way pickup selector chooses bridge, both humbuckers in parallel, or neck. The volume pot's switch adds the middle lipstick in parallel to any selection (the handoff called it a push-pull; Rev 1.0 specifies a DPDT push-push, see [Open questions](#open-questions)). The owner explicitly dropped the simultaneous bridge resistor split that accompanies lipstick-add on the reference harness. Pickup selection, lipstick-add and voicing are independent decisions.

Master volume and master tone are both 500 kΩ audio taper, with a 22 nF tone cap. The separate [Direct / Off / Reactive treble-bleed control](../treble-bleed-switch/netlist.md) uses the established 1 nF and 150 kΩ series network for a 500 kΩ volume. Direct provides the conventional bleed, Off disconnects it and Reactive lets the tone setting govern how much bleed is available as the volume comes down. This matters when comparing presets at reduced volume. These are the full-instrument controls discussed for Candidate 1. The owner allowed a two-humbucker or single-pickup experiment when exploring coil voicing.

## How the three proposals emerged

The [dual-load pot video](https://www.youtube.com/watch?v=y36AVIEVc-4) showed a divided 500 kΩ linear track. Its demonstrated ideas included 47 nF / 10 nF tone colors, tone plus passive clipping, mid cut plus a lighter tone, piezo blend plus tone, and two mid-focus settings. Suggested circuit implementations in the discussion were inferences. Examples included antiparallel low-forward-voltage diodes, a 1 H / 10 nF series resonant shunt, and 1 nF / 2.2 nF focus caps. Piezo response depended on placement. The owner questioned whether these sounds added enough musical value.

Track slope was a specific concern. Each half of a divided linear 500 kΩ track gives approximately 0–250 kΩ over half the rotation. That predictable resistance can still concentrate the audible change near an endpoint. A cut audio taper gives unequal ranges. A reliably open center depends on the wiper clearing both live sections. The owner's alternative put the humbucker series junction on the wiper and a different capacitor from each outer lug to ground. A 100 kΩ linear track and 4.7 nF / 22 nF caps were suggested as an experiment. The owner judged that each branch probably had one preferred setting and favored an on–off–on preset switch. A separate strength pot through the switch, or individual fixed resistors, could capture intermediate settings. The master tone still acts on the whole selected mix.

A related winding idea was to make a capacitor across one coil part of a custom pickup's baseline voice. Arc's existing resistor split was discussed as a comparison. External capacitors and accessible coil ends would allow auditioning the idea before embedding a part. No custom wind or Arc change was selected.

The original two-pole switch idea assigned one isolated pole to each humbucker junction. “Funky/hollow” and “Tele-like” were early targets. The owner later withdrew the first target and clarified the second as bass cut while preserving upper-register clarity. This produced Candidate 1 at the mixed output. The owner retained it and asked for separate proposals exploring coil junctions, then more specifically for a way to revoice one coil. Candidate 2 captures the coil-selection proposal; Candidate 3 captures the resonant-winding proposal. Passive clipping remained a possibility discussed for a low-output platform: it depends on pickup amplitude, may affect mostly hard attacks, and can reduce level. It was never selected as a preset.

## Candidate 1 — Bass Cut / Full / Mid Focus

**Proposed, 2026-11-28.** Owner requested this name for future comparison. The three-position voice switch acts on the combined pickup signal ahead of the master controls, including the lipstick when added. Bass Cut inserts 2.2 nF in series (try 1 nF for stronger cut). Full bypasses the voicing network. Mid Focus places 2.2 nF from the mixed signal to ground (try 1 nF for less loading). All values are untested audition choices. Compare Mid Focus with the ordinary 22 nF master tone and judge whether it adds a useful distinct voice. Passive diode clipping was discussed as an alternative and is outside this candidate.

## Candidate 2 — Inner coils / Full series / Outer-coil emphasis

**Proposed, retained for comparison, 2026-11-28.** Two four-conductor humbuckers, bridge / both / neck selection, one voicing-switch pole per pickup. The first audition omits the lipstick. Inner coils bypasses each outer coil. Full series leaves the coil junctions unloaded. Outer-coil emphasis places a proposed 10 nF across each inner coil. Audition the inner coils together for clean rhythm and the outer emphasis on bridge alone for attack and body. No component values or sounds have been validated.

## Candidate 3 — Resonant loading across one coil

**Proposed and electrically modeled, 2026-11-28.** Across the neck-side coil of one bridge humbucker, switch between parallel LC, open (Full), and series LC. Both branches use 100 mH and 100 nF. The bridge-side coil stays in the series path. No physical audition or winding measurements yet.

The [model](candidate-3/model.py) uses the [Fender ShawBucker 2](https://intl.fender.com/products/shawbucker-2-humbucking-pickup) as a reference for 7.8 kΩ and 4.5 H total. For equal coil EMFs it predicts both LC modes move the loaded treble resonance upward and reduce upper mids relative to Full. The clearest distinction between LC modes is bass retention in series LC. The originally suggested mid-emphasis and mid-hollow labels are listening hypotheses. See the [response comparison](candidate-3/response.png).

The [matched audition](candidate-3/comparison.wav) plays Full at 0:00, parallel LC at 0:07 and series LC at 0:14. Each is the same synthetic phrase at −22 LUFS. The [renderer](candidate-3/audition.py) uses the complex pickup response and applies fixed gain per clip. Level-matched audio supports timbre comparisons. Use the response plot to assess actual switching levels.

### Candidate 3 technical data

The nominal [model](candidate-3/model.py) uses 100 Ω choke DCR, 470 pF cable, 1 MΩ amplifier input and 500 kΩ volume and tone at maximum. At 400 Hz, parallel / series LC are −6.5 / −3.7 dB relative to Full; at 1500 Hz, −5.8 / −8.8 dB; at 2000 Hz, −11.0 / −9.3 dB; at 3000 Hz, −10.7 / −9.7 dB. The 16 corner cases combined coupling 0.10 / 0.35, cable 300 / 700 pF, choke DCR 50 / 300 Ω and coil source ratio 0.8 / 1.2. At 100 Hz the resulting ranges were −6.7 to −4.5 dB for parallel LC and +0.1 to +0.2 dB for series LC. The rendering omits amp and speaker coloration. Individual WAVs: [Full](candidate-3/full.wav), [parallel LC](candidate-3/parallel-lc.wav), [series LC](candidate-3/series-lc.wav).

## Terminal schedule for the bridge-only module

Use a passive, series-connected bridge humbucker with an accessible series junction. Name the bridge-facing winding **B** and neck-facing winding **N** by their installed positions. J is the existing electrical series joint between them. X is the other end of N. Y is the other end of B. X and Y are the pickup output pair. Preserve their original hot and return assignments and the manufacturer's series phase. A separate shield always goes to common ground. Identify and mark J, X and Y before connecting the module. With isolated four-conductor leads, identify each winding pair by resistance and its position by a pole tap into an amp. Use the manufacturer's start/finish or phase test for the series connection. A meter alone cannot establish winding phase. A two-wire pickup with a sealed joint needs a different test pickup or an accessible junction.

| Net | Permanently connected terminals                                                          |
| --- | ---------------------------------------------------------------------------------------- |
| J   | N joint end, B joint end, switch common                                                  |
| P   | Parallel throw, Lp lead 1, Cp lead 1                                                     |
| S   | Series throw, Ls lead 1                                                                  |
| K   | Ls lead 2, Cs lead 1 (insulated private joint)                                           |
| X   | N free end, Lp lead 2, Cp lead 2, Cs lead 2, original pickup hot or return as identified |
| Y   | B free end, original opposite pickup output connection                                   |

Both chokes are 100 mH and both capacitors are 100 nF (0.1 µF), nonpolar. Keep X as a separate labeled wire even if it eventually lands at signal return. Grounding X by habit on a hot-side winding would short the guitar output. Leave all pickup signal and shield connections in place during switching.

| Lever state | Contact closed | Result across N       | Expected module-only J-to-X DC reading |
| ----------- | -------------- | --------------------- | -------------------------------------- |
| Parallel LC | Common–P       | Lp and Cp in parallel | Approximately Lp winding resistance    |
| Full        | Neither throw  | Open                  | Open                                   |
| Series LC   | Common–S       | Ls and Cs in series   | Open after Cs charges                  |

Use a maintained SPDT on–off–on toggle, or one pole of a DPDT on–off–on. Identify common and throws by continuity in all three positions. Lever direction and physical lug order vary. Center Full leaves the permanent series joint intact. Check the series path component by component before soldering since an ohmmeter alone cannot distinguish an intact series LC from a broken lead.

## Bench parts, load and verification

For one pickup, set aside one toggle, two chokes, two film capacitors, hookup wire, insulation and a temporary mounting board or clip harness. The 100 Ω in the model represents each choke's own copper resistance. Measure each choke, record DCR and inductance if available, and avoid adding an extra 100 Ω by default. Keep the chokes clear of the pickup magnet, transformers and each other. Compare noise with strings muted in each mode before choosing cavity locations.

1. Keep J and X disconnected from the module while checking the three switch states in the table. Measure both capacitors and both chokes separately if an LCR meter is available.
2. Connect the module to J and X. With the pickup output isolated from pots and amp, Full and series LC should read approximately the original full pickup DCR. Parallel LC should read B's DCR plus the parallel combination of N's DCR and Lp's DCR. With modeled values that is 3.9 kΩ + (3.9 kΩ ∥ 100 Ω), about 4.0 kΩ versus 7.8 kΩ. Use the actual measured resistances for physical pass/fail.
3. For listening, select bridge only, lipstick off, treble bleed off, master volume and tone at 10. Use a 500 kΩ volume, 500 kΩ tone with 22 nF cap, approximately 470 pF cable and 1 MΩ input, or record the actual load. Keep the same cable, pickup height and amp settings through the comparison.
4. For a repeatable sweep use a fixed small driver coil above the pickup excited with a low-level swept sine. Hold position, drive current versus frequency and recording gain consistent across modes. Divide each output spectrum by Full at the same frequency. Direct electrical injection at the jack tests a different transfer function. Listen separately for hum induced directly into the chokes.
5. With unchanged gain record level shifts, then loudness-match copies of the three takes. Listen for body on low E, chord density, and pick attack. Decide whether each LC voice earns a separate position. Report voltages, DCR and listening impressions separately.

## Reproducing the digital reference

Run these inside the candidate-3 folder. Python 3 alone regenerates the SVG plot and console deltas. The audio renderer also requires NumPy (original render used 2.3.5).

```sh
python3 model.py
python3 audition.py
```

The model splits the published total DCR evenly. At nominal coupling 0.2, each winding has 1.875 H self-inductance and mutual inductance is 0.375 H, giving 4.5 H series-aiding. Both source voltages are equal and in phase. The assumed 100 pF pickup terminal capacitance is additional to cable capacitance. The model omits detailed magnetic losses and string-position-dependent source differences. The 100 mH / 100 nF pair has an isolated ideal resonance near 1.59 kHz. These are nominal simulation fingerprints in dB relative to Full, before loudness matching:

| Frequency | Parallel LC | Series LC |
| --------- | ----------: | --------: |
| 100 Hz    |        −5.8 |      +0.1 |
| 800 Hz    |        −7.0 |      −9.4 |
| 1.59 kHz  |        −5.7 |      −8.8 |
| 5 kHz     |        +5.7 |      +5.7 |

The [matched audition](candidate-3/comparison.wav) plays Full at 0:00, parallel LC at 0:07 and series LC at 0:14. Each six-second phrase is −22 LUFS. These values check reproducibility. Use measured pickup and choke data when interpreting differences on the bench.

## Verification of the handoff

Checked 2026-11-28 while processing the handoff.

- **Model figures.** Re-running `model.py` with Python 3.12 reproduced every dB figure in this record: the 400 Hz to 3 kHz deltas, the fingerprint table and the 100 Hz corner ranges. The regenerated `response.svg` is byte-identical to the one in this folder.
- **Audio.** Not re-rendered, because NumPy was not installed where the handoff was processed. The WAVs are as Codex rendered them.
- **Reference pickup.** Fender's ShawBucker 2 product page lists 7.8 kΩ DC resistance, 4.5 H inductance and Alnico 2 magnets, the values the model uses (read 2026-11-28).
- **Arithmetic.** 1.875 H per winding with 0.375 H mutual at coupling 0.2 gives 4.5 H series-aiding. 100 mH with 100 nF resonates at 1.59 kHz. 3.9 kΩ + (3.9 kΩ ∥ 100 Ω) is about 4.0 kΩ.
- **Baseline.** The pickups, three-way selection, A500k volume and tone, 22 nF tone cap and 1 nF / 150 kΩ series bleed match the [Lipstick reference](../relay-lipstick-reference.md) and the [treble-bleed netlist](../treble-bleed-switch/netlist.md). The volume switch type does not; see question 1.
- **Terminal schedule.** Each lever state's contact and expected DC reading follows from the net table. Parallel LC puts Lp ∥ Cp across N, with a DC path through Lp. Full leaves N unloaded. Series LC puts Ls and Cs in series across N, with no DC path.
- **Not checked.** The dual-load pot video, and the owner's decisions as stated in conversation. The handoff included neither.

## Open questions

1. **Volume switch type.** The handoff calls the lipstick-add switch a push-pull. Lipstick Rev 1.0 specifies a DPDT push-push. Which does the Coupeville test body use? With the bridge split dropped, lipstick-add needs only one pole.
2. **Candidate 1 netlist.** The voice switch sits between the pickup mix and the master controls, so Lipstick's single `BUS` net becomes two: the pickup mix (selector common and the lipstick-add throw) and the control input (volume input, tone and the bleed's Direct throw). No netlist or operating-state table exists yet. Write one before wiring, and follow [the wiring workflow](../wiring-diagrams.md) for any builder-facing diagram.
3. **Candidate 3 pickup.** The model uses the ShawBucker 2's published values as a stand-in. Which bridge humbucker will carry the module? The Lipstick bridge (GFS Vintage ’59) has an accessible series junction, so it can take it, but its per-coil resistance and inductance are not measured. Re-run the model with measured values before reading bench results against it.
4. **Candidate 3 chokes.** No 100 mH choke has been chosen. The model assumes 100 Ω DCR; real DCR and hum pickup depend on the part.
5. **Candidate 2 pickups.** Not chosen. Each humbucker needs its series junction and both coil ends identified, as in the bridge-only terminal schedule, before the inner and outer coils can be switched.
