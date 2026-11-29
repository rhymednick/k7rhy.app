# Candidate 1 netlist · Upper Focus / Full / Mid Focus

**Revision:** 0.2, 2026-11-28.

**Status:** Approved by the owner, 2026-11-28 (design review of this file and its schematic). Not built or measured. It implements the owner decisions of 2026-11-28 recorded in the [engineering record](../README.md). This file is the single source for `netlist.mjs` and `check-netlist.mjs` in this folder; the checker's expected values are typed from this file, not computed from the model. The [schematic](schematic.png) is generated from the model and verified against it.

## Scope

A Coupeville body with the [Lipstick Rev 1.0](../../relay-lipstick-reference.md) pickups and master controls, changed in three ways:

1. **Series lipstick add.** Pushing the volume puts the lipstick in series between the selector and the controls, instead of in parallel. The Rev 1.0 bridge partial split stays on the push switch's second pole, as on Rev 1.0.
2. **Voice switch.** A DPDT on-off-on with one pole used. Its center adds nothing, so the circuit there is the stock one. Its ends put 1 nF (Upper Focus) or 4.7 nF (Mid Focus) from `BUS` to ground.
3. **Treble bleed.** The [Direct / Off / Reactive treble bleed](../../treble-bleed-switch/netlist.md) replaces the fixed bleed.

## Parts

- **Neck:** GFS Professional Alnico II humbucker in full series. Insulate its split lead (the series junction). On a four-conductor version, join the two series ends and insulate the joint.
- **Bridge:** GFS Vintage ’59 humbucker in full series, with hot, return, shield and an accessible series junction, as on Rev 1.0.
- **Middle:** GFS Pro-Tube lipstick with three wires: **red** hot, **white** return and **black** case (owner-confirmed, 2026-11-28). The series add needs the return separate from the case, and only the case lead goes to ground.
- **SEL:** three-way pickup selector. Some three-way toggles have two common lugs; join them as `SEL.C`.
- **VOL:** A500k audio volume with a DPDT push switch `PP` (push-push as on Rev 1.0, or push-pull; the owner considers the type functionally irrelevant).
- **RS:** bridge partial-split resistor, one quarter of the measured isolated full bridge resistance, ¼ W. About 2.2 kΩ is the nominal starting value for an 8.5–8.8 kΩ bridge (Rev 1.0).
- **VS:** voice switch, DPDT on-off-on. One pole is used; leave the other pole's lugs empty.
- **CU:** 1 nF film capacitor (Upper Focus). **CM:** 4.7 nF film capacitor (Mid Focus). Owner-chosen from the [focus model](focus-model.md); untested by ear.
- **TONE:** A500k audio tone, with `C22` 22 nF on the `CCW` end, as the treble-bleed circuit requires.
- **TB:** SPDT on-off-on treble-bleed switch with `RB` 150 kΩ and `CB` 1 nF, per the treble-bleed netlist.
- **JACK:** mono output jack.

## Netlist

| Net        | Connected terminals                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------- |
| `N`        | `NK.HOT`, `SEL.N`                                                                                       |
| `B`        | `BR.HOT`, `SEL.B`                                                                                       |
| `SEL`      | `SEL.C`, `PP.A2`                                                                                        |
| `L-RET`    | `LS.RET`, `PP.A3`                                                                                       |
| `BUS`      | `PP.A1`, `LS.HOT`, `VS.C`, `VOL.IN`, `TONE.W`, `TB.DIRECT`                                              |
| `B-LINK`   | `BR.J`, `PP.B2`                                                                                         |
| `R-SPLIT`  | `PP.B3`, `RS.1`                                                                                         |
| `UF-CAP`   | `VS.UF`, `CU.1`                                                                                         |
| `MF-CAP`   | `VS.MF`, `CM.1`                                                                                         |
| `OUT`      | `VOL.W`, `JACK.TIP`, `RB.1`                                                                             |
| `TB-MID`   | `RB.2`, `CB.1`                                                                                          |
| `TB-SW`    | `CB.2`, `TB.C`                                                                                          |
| `REACT`    | `TONE.CW`, `TB.REACTIVE`                                                                                |
| `TONE-CAP` | `TONE.CCW`, `C22.1`                                                                                     |
| `GND`      | `NK.RET`, `NK.SH`, `BR.RET`, `BR.SH`, `LS.CASE`, `RS.2`, `CU.2`, `CM.2`, `VOL.GND`, `C22.2`, `JACK.SLV` |

`GND` also takes both pot cases, the selector chassis, the bridge and string ground, and the cavity shielding. They are not modeled as terminals. The lipstick's **return is not grounded**: it sits on `L-RET`, and only its case lead goes to `GND`.

**Unconnected:** `NK.J` (neck series junction, insulated); `PP.B1` (push switch pole B off throw); `VS.OFF` and `TB.OFF` (the voice and bleed switches' center rest positions, which have no lug on a real on-off-on switch). The voice switch's unused pole is not modeled.

Pot ends are named by behavior, as in the treble-bleed netlist: `VOL.IN` and `TONE.CW` are the ends the wiper reaches at 10; `VOL.GND` and `TONE.CCW` are the ends it reaches at 0.

## Switch contacts

All contact names are functional, not lug numbers. Identify each switch's common and throws by continuity in every position before wiring.

| Switch | Position      | Closed contacts                  |
| ------ | ------------- | -------------------------------- |
| `SEL`  | Bridge        | `SEL.C`–`SEL.B`                  |
| `SEL`  | Both          | `SEL.C`–`SEL.B`, `SEL.C`–`SEL.N` |
| `SEL`  | Neck          | `SEL.C`–`SEL.N`                  |
| `PP`   | Off           | `PP.A2`–`PP.A1`, `PP.B2`–`PP.B1` |
| `PP`   | On (pushed)   | `PP.A2`–`PP.A3`, `PP.B2`–`PP.B3` |
| `VS`   | Upper Focus   | `VS.C`–`VS.UF`                   |
| `VS`   | Full (center) | `VS.C`–`VS.OFF` (open)           |
| `VS`   | Mid Focus     | `VS.C`–`VS.MF`                   |
| `TB`   | Direct        | `TB.C`–`TB.DIRECT`               |
| `TB`   | Off           | `TB.C`–`TB.OFF` (open)           |
| `TB`   | Reactive      | `TB.C`–`TB.REACTIVE`             |

The two `PP` poles never connect to each other.

## Operating states

**Pickups.** Selected humbuckers combine in parallel on `SEL`, and both stay in full series.

| Selector | Lipstick off  | Lipstick on (volume pushed)                              |
| -------- | ------------- | -------------------------------------------------------- |
| Bridge   | Bridge        | Partially split bridge, then lipstick in series          |
| Both     | Bridge + neck | (Partially split bridge + neck), then lipstick in series |
| Neck     | Neck          | Neck, then lipstick in series (the split has no effect)  |

With the lipstick off, pole A joins `SEL` straight to `BUS`. The lipstick keeps only its hot lead on `BUS`; its return is left open, so it carries no signal. With the lipstick on, pole A routes `SEL` through the lipstick's return, coil and hot to `BUS`, and pole B connects the bridge junction to ground through `RS`.

**Voice.** The voice switch acts on `BUS`, so it applies to every pickup state.

| Voice         | Added from `BUS` to `GND`  |
| ------------- | -------------------------- |
| Upper Focus   | `CU` 1 nF                  |
| Full (center) | Nothing: the stock circuit |
| Mid Focus     | `CM` 4.7 nF                |

The treble bleed works from `BUS` to `OUT` exactly as in its own netlist. In all, 3 selector × 2 lipstick × 3 voice × 3 bleed = 54 switch states.

## Equivalences

- Volume 10: `VOL.W` reaches `VOL.IN`, so `OUT` is `BUS` in every state.
- Volume 0: `OUT` is `GND` in every state.
- Lipstick off and voice Full: the circuit is Lipstick Rev 1.0 with the lipstick out, plus the treble-bleed switch.

## Bench checks

1. **Lipstick phase.** With the lipstick in series, the level should rise; if it falls, swap the red (hot) and white (return) leads. The black case lead stays on ground.
2. **Which bridge coil is split.** `RS` shunts the coil between the bridge junction and its return lead, as on Rev 1.0.
3. **Voice switch.** Identify the used pole's common and both throws by continuity in all three positions. The center connects nothing.

## Revisions

| Revision | Date       | Change                                                                                                                                                                                                                                                                                                                                                                                  |
| -------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.1      | 2026-11-28 | Withdrawn. Used a split-center DPDT on-on-on voice switch, which Claude chose without asking; the owner does not have one and rejected it. It also had a series 2.2 nF Bass Cut and a parallel lipstick add with no split.                                                                                                                                                              |
| 0.2      | 2026-11-28 | Implements the owner's decisions: DPDT on-off-on voice switch with the stock circuit in the center and 1 nF / 4.7 nF focus capacitors at its ends (Upper Focus / Full / Mid Focus); series lipstick add on push-switch pole A; the Rev 1.0 2.2 kΩ bridge split on pole B; Direct / Off / Reactive treble bleed. Approved by the owner the same day, including the lipstick lead colors. |
