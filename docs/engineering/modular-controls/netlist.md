# Rev 09 modular control connection reference

Status: intended passive circuit; production boards not yet physically validated. Scope: K7RHY retrofit boards; generic unpowered guitar master-volume and master-tone examples, independent of guitar platform and other modules.

## Interface

Volume six-terminal row, component side with screw-terminal row uppermost: CW, CW, W, CCW, TB, SH. CW entries electrically common. W is connected through adjustable series R and C to TB. Tone: CW, W, W, CCW, CAP, SH. W entries electrically common. CCW connects through the permanent and switched capacitor network to CAP. Each shell SH is isolated from the track nodes on the board and connected externally to the pot casing and ground. Pot attachment pads on each board, component side with terminal row at top, read SH, CW, W, CCW. CW is the track end reached by W at fully clockwise; CCW is the end reached at fully counterclockwise. Confirm by meter. Nominal board 20 × 33 mm, 1 mm thick; pot attachment holes at 5 mm centers, 1.3 mm drill; shell 1.1 mm. Separate case insulation, bond and support; no forced lugs or air-gap solder bridges. One 18–26 AWG compatible conductor per screw clamp, external insulated splices as necessary, no tinned stranded wire.

## Reference circuit

| Net | Connected points in conventional master-volume/master-tone circuit |
| --- | --- |
| BUS | Selected pickup hot / selector common; volume CW; tone W |
| OUT | Volume W; jack tip |
| GND | Pickup returns, jack sleeve, volume CCW, volume SH, tone CAP, tone SH, bridge/string ground |
| TB | Free end of W-to-TB series R+C branch on volume |
| REACT | Tone CW, unused in conventional tone wiring; separate reactive feed |
| Tone CCW | Internally connected to capacitor bank, no external wire in example |

Volume Direct: first CW to BUS; second CW to TB through jumper. No switch or other module required. Volume Off: omit jumper and leave TB open. Do not add an additional old parallel bleed network. Tone alone: W first to BUS; W second unused; CW open; CCW only internal capacitor connection; CAP and SH to GND. A direct ground on CCW bypasses capacitor bank. Remove redundant original tone capacitor.

### Two-board photo examples

Both photos route selector common to tone W1 and use the internally common tone W2 to feed volume CW1. This is the same BUS as the standalone examples. Volume W runs to jack tip. Both SH terminals, tone CAP and volume CCW go to common ground. Bond both cases to their lower SH pads. Leave tone CCW without an external wire. The yellow wire runs from TB to volume CW2 for Direct or tone CW for Reactive. Remove either fixed wire before wiring TB to the optional switch.

## Reactive example

| Mode | Connection |
| --- | --- |
| Direct | TB to BUS |
| Off | TB to open (no wire on that throw) |
| Reactive | TB to REACT (tone CW) |

External optional DP3T switch common (one pole) to TB. Throws: BUS, open, REACT. All of second pole unused. No fixed Direct jumper when switch installed. Identify contacts by isolated continuity in each of three positions, no simultaneous links or short between Direct and Reactive. Solid drawing line shows Direct; dashed alternatives are selectable. Without switch, wire only fixed chosen destination. Tone W remains on BUS, CCW connects to CAP bank then GND. A third-party tone pot can substitute by wiring W to BUS, CCW through its capacitor to GND, CW to REACT, shell to GND; stock W-cap/CCW-feed wiring requires reconfiguration. A third-party volume can use a separate series RC between its wiper and free TB end. At tone 10, W reaches CW and Reactive approximates Direct. At tone 0 it sees the full tone track. At volume 10, W reaches volume CW and the three modes are nominally equivalent.

## Nominal component values

V1–V2 resistance (kΩ): 00 = 330 kΩ; 01 = 150 kΩ; 10 = 248 kΩ; 11 = 68 kΩ.
V3–V4 capacitance: 00 = 680 pF; 01 = 1680 pF; 10 = 1000 pF (1 nF); 11 = 2000 pF. Starting points: 250 kΩ 1110, 500 kΩ 0110, 1 MΩ 0010. The DIP sets network values only, not pot resistance or topology.
Tone: permanent 10 nF, added 2 nF, 3 nF, 12 nF, 20 nF for T1, T2, T3, T4. Conventional 0000=10 nF, 1100=15 nF, 0010=22 nF, 0101=33 nF, 1111=47 nF. All-off still has 10 nF. Code order is positions 1–4, 1=ON. 16 nominal combinations, not a guarantee of distinct sounds. Position 1 nearest terminal row. Both networks nonpolarized. Check actual pot action, continuity of same-node duplicates and ground, check tone CCW–CAP with LCR meter, not DC continuity across series W–TB capacitance. Verify pickup, controls, switch modes and unintended shorts before release.

The diagrams under `public/modular-controls/` are connector net-label maps (not physical DP3T pinouts). Reference: [existing public treble-bleed netlist](../treble-bleed-switch/netlist.md); Rev 09 uses the same functional external endpoints with selectable module networks.
