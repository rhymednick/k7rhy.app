# Guitar Voice Lab pickup measurements

**Date:** 2026-12-26  
**Status:** Proposed bench procedure. The model still uses illustrative electrical values. The owner identified an FNIRSI LC102E LCR meter, a NanoVNA-H with a listed 10 kHz lower limit, and a TinySA Ultra with a listed 100 kHz lower limit. Use the LC102E and a multimeter for the first readings. The listed RF instruments miss most of the pickup band.

## Start with three Relay Lipstick pickups

Use the exact [Relay Lipstick Rev 1.0](relay-lipstick-reference.md) pickup variants if available. Record the model or SKU from the pickup, the intended position, and which leads were clipped. One complete set is enough to improve the preview. Use the normal series connection for the full humbucker reading. If the series junction is accessible, also measure hot-to-junction and junction-to-return. Keep the shield separate from coil measurements.

1. **DC resistance.** Use a multimeter in Ω mode on the isolated pickup. Take the reading at the pickup leads with the guitar circuit and cable disconnected. Record the full series resistance and each accessible coil's resistance. On the Vintage ’59 bridge, these readings inform both the coil model and the resistance used for the partial-split reference.
2. **Inductance.** On the LC102E, select series inductance (`Ls`) if available and record the mode shown. Use the manual's open/short compensation procedure with the exact clips and lead lengths used for the pickup. At 100 Hz and 1 kHz if available, record inductance in H, equivalent series resistance (`Rs`) in Ω or quality factor (`Q`), test frequency, and test level if displayed. If the meter offers other frequencies, record the ones used rather than substituting a nominal setting. Repeat for the full pickup and any coils with accessible leads.
3. **Impedance curve, when available.** Record complex terminal impedance versus frequency with a suitable audio-frequency analyzer or measurement fixture. Include frequency in Hz, magnitude in Ω plus phase in degrees or real and imaginary impedance in Ω, stimulus level, calibration, and fixture, cable or load details. Sweep from about 100 Hz to 20 kHz if the fixture supports it. This is useful for fitting inductance, capacitance and losses around resonance. The LCR readings at a few frequencies are useful inputs on their own.

Measure pickups away from strings and loose ferrous objects, or record how they were installed and what was nearby. Keep the lead routing and fixture the same between runs. DC resistance and the LCR meter's `Rs` are different quantities. A capacitance-mode reading across a pickup's live coil is insufficient to identify its terminal capacitance. Fit that term from the impedance curve or a loaded resonance measurement with a known external capacitance.

Use one row per pickup or isolated coil and frequency. A photo of the meter display and wiring is also useful. Keep raw bench notes with the private engineering records. Publish only reviewed model parameters and their provenance.

| Pickup SKU and position | Terminals measured | DC Ω | LCR frequency (Hz) | Mode | L (H) | Rs (Ω) or Q | Test level and fixture notes |
| ----------------------- | ------------------ | ---: | -----------------: | ---- | ----: | ----------- | ---------------------------- |
|                         |                    |      |                    |      |       |             |                              |

## Configuration coverage and follow-up measurements

- [Relay Arc](relay-arc-reference.md) needs the Liverpool, Dream 180 and Vintage ’59 variants. Its switch controls which pickups split and whether the Liverpool has a series capacitor, so the checked contact map and per-coil measurements matter.
- [Relay Torch](relay-torch-reference.md) needs VEH, Mean 90 and Professional Series Alnico II. Model the switchable Edge Contour and confirm the actual lead variants.
- [Relay Velvet](relay-velvet-reference.md) needs Professional Series Alnico II bridge and neck variants plus Retrotron Nashville. Keep the reserved focus contour separate from the base harness.
- [Relay Reef](relay-reef-reference.md) and [Reef Plus](relay-reef-plus-reference.md) can reuse validated Vintage ’59 and Pro-Tube models when the variants match. Their independent branch-volume circuits need their own simulations and checks. Keep their `lab` status visible.
- Coupeville Reef is modeled from the rewired prototype reference, with measured DCR and 1 kHz inductance for its unnamed bridge pickup. The lipstick identities and other equivalent parameters are still estimated.
- Relay Current and Hammer and the remaining Coupeville submodels need an identified wiring revision, actual pickup variants and a confirmed switch-state map before the simulator lists them as stock models. Related Relay and Coupeville names can have different harnesses.

Model records should distinguish nominal values from measurements, identify the exact pickup variant and terminal access, and link the authoritative wiring revision. Validate each selector and switch state against its netlist and compare loaded responses as complete harness measurements become available.
