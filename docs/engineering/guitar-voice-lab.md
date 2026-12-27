# Guitar Voice Lab · Milestone A

**Date:** 2026-12-26  
**Status:** Implemented for development and owner preview. Public placement and hosting are proposed. This record supersedes no wiring decisions.

## Reference inventory

- The [Relay Lipstick Rev 1.0 reference](relay-lipstick-reference.md) is the authority for stock wiring: 3-way outer-pickup selector, DPDT middle add and simultaneous bridge partial split, full-series neck, A500k pots, 22 nF tone capacitor, 2.2 kΩ nominal split resistor and 150 kΩ + 1 nF series bleed.
- The [switchable bleed netlist](treble-bleed-switch/netlist.md) and its [terminal model](treble-bleed-switch/netlist.mjs) provide the Enhanced contacts, endpoint merges and host wiring. The reported physical validation is the stock-value Lipstick retrofit. The model retains the host's taper in both schemes, as specified by the written reference. The linear helper in the terminal model expresses a track fraction for that model's checks.
- The [Relay parts catalog](../../content/relay/components/items) supplies the component IDs and variant information. The historical [Coupeville bass-cut study](coupeville-voicing-experiments/candidate-1-focus-switch/bass-cut-model.md) documents illustrative impedance inputs that inform the pickup dataset. Its alternative wiring is outside the reference registry.
- Relay Arc, Torch and Velvet follow their own Rev 1.0 wiring references. Arc implements the selector-dependent partial splits, Liverpool series capacitor and parallel bleed. Torch has the switched Edge Contour and Velvet models the base harness with its reserved switch open.
- Relay Reef and Reef Plus are lab-design comparisons. Both use reverse-independent branch volumes. Reef has no tone control and Reef Plus has a tone before each branch volume. The approved Coupeville Reef prototype has independent branch volumes and a master tone after the branches join. Its exact pickup variants are unknown. The bridge equivalent uses reported DCR and 1 kHz inductance, with estimated capacitance and losses.
- Relay Current and Hammer and the other Coupeville stock configurations remain outside the circuit registry. The available records do not yet establish a publishable, complete electrical reference for those models. Current's identified pickup models are available as illustrative substitutions on compatible circuits. Relay Current still needs the Snap/Bite connection map. Coupeville Current lists the six rotary values, but the capacitor connections in the two RC positions are not specified unambiguously.

The lab uses **Stock** for the original Relay Lipstick configuration, per owner feedback. The label applies to the chart, restore action, change summary and CSV columns.

## Simulation and assumptions

The [versioned request and pickup dataset](../../lib/voice-lab/model.ts) use SI units and a bounded set of component choices. The [compiler](../../lib/voice-lab/compiler.ts) emits a single AC comparison deck with separate stock and modified networks. Both use the same selector, knob settings, push-push state, excitation and load. The stock side always uses Standard wiring. Open branches retain the published switching behavior, including the bridge split when the middle slot is empty. The compiler merges zero-resistance pot contacts at endpoints. Grounded outputs have zero magnitude, with undefined phase and dB.

Each excited pickup contributes a nominal 1 V in-phase AC source summed across its coils. Single-slot excitation disables the other sources while preserving their loading. Dual coils are approximated as equal, uncoupled series halves. Terminal capacitance, unmeasured DCR and inductance are illustrative. The audio-taper curve has 10% CCW-to-wiper resistance at knob 5, with linear interpolation on each side. The test environment defaults to a 470 pF cable and 1 MΩ amplifier input. Responses are absolute dB relative to 1 V over 20 Hz–20 kHz. A frequency is reported as a peak only when the sampled sweep contains one interior local maximum. The CSV includes magnitude and phase, leaving undefined readings blank.

Source topology, ngspice verification and pickup calibration have separate confidence levels. Pending measurements include isolated coil DCR, frequency-dependent impedance and losses, winding asymmetry and coupling, actual pot curves, and loaded response at the jack. The resulting curves describe electrical loading under the declared excitation. The JSON setup export embeds schema, circuit and pickup dataset revisions and reproduces both traces from the registry.

## Development and review

Use the repository's Node 20 runtime and install the locked dependencies with `npm ci`. The tested solver is **ngspice 44.2** (Debian 13 package `44.2+ds-1`). Install that package through the system package manager or point to an unpacked executable. An absolute executable path can be supplied as `VOICE_LAB_NGSPICE`. With no override, the adapter resolves `ngspice` on the host's PATH.

```sh
ngspice --version
npm run dev
# Open /guitars/tools/voice-lab on the local dev server.
VOICE_LAB_INTEGRATION=1 npx vitest run lib/voice-lab/voice-lab.test.ts
node docs/engineering/treble-bleed-switch/check-netlist.mjs
npm run build
```

The layout puts the A/B chart and player controls together, with hardware settings alongside on desktop and below on phones. The platform-neutral route `/guitars/tools/voice-lab` is listed under Tools & Test Equipment on the Guitars landing page, on the Guitar Tools index, and on supported model pages when the preview is enabled. The model links open their corresponding reference in the lab. Above the chart, the lab links to the specific stock wiring and Reactive treble bleed Rev 1.0 circuit references and the Lipstick parts list. Enhanced build settings also link to the retrofit guide, and the bleed switch links to the Direct, Off, and Reactive explainer. Documentation opens in a separate tab so visitors can return to the current comparison. The existing Tools catalog remains the source of commerce cards. The preview is marked noindex and excluded from the sitemap.

Verification under Node 20 with the real-solver tests enabled passed all 557 tests and the production build. The original Enhanced contact checker passed 96 checks. Chromium checks covered the development and production-mode previews, desktop and mobile dark mode, keyboard controls, omissions, substitutions, setup round-trip and stale responses. With the flag disabled, the production-mode page and API both returned HTTP 404.

## Hosting feasibility

Local Next.js and native ngspice form the verified path. The [Node adapter](../../lib/voice-lab/ngspice.ts) uses fixed batch arguments, an isolated working directory, a 2.5-second process timeout and bounded output. The API limits JSON to 4 KiB, accepts one fixed 181-point comparison and runs at most two solver jobs per process. Development enables the feature automatically. To review a production-mode instance privately, set `VOICE_LAB_PREVIEW=1` at build time and runtime. Since the WebAssembly solver change below, the host no longer needs an ngspice executable. The flag enables access for visitors who can reach the host. Use an access-controlled preview host for owner review.

### Comparison cache

The [simulation cache](../../lib/voice-lab/cache.ts) stores successful responses keyed by the complete validated configuration, ngspice version and cache revision. The key includes the circuit and pickup dataset revisions, exact knob and component values, load, and excitation. Advance the cache revision when a compiler or response calculation changes under the same model revisions. A process probes the installed solver version on first use.

Identical requests share a single in-flight solve within each Node process. Memory holds 64 recently used results. The disk cache holds up to 1,024 response slots of at most 64 KiB each, with atomic writes and full key verification on reads. A rerun after a process restart can reuse the disk data if the directory persists. The default is `.next/cache/voice-lab`. Set `VOICE_LAB_CACHE_DIR` to a service-owned writable volume for persistence across deployments. Read-only or unavailable disk storage leaves memory caching available. Independent workers have separate memory and in-flight limits, and reuse disk entries only if their cache directory is shared.

HTTP responses carry `Cache-Control: no-store`. Reuse happens in the application cache. The `X-Voice-Lab-Cache` header reports `hit`, `miss`, or `shared` for verification. Results populate on demand, including the default stock comparison. Audio processing is reserved for a future release.

The cache build passed all 562 tests with native ngspice enabled. In the local production-mode API, six simultaneous identical cold requests produced one miss and five shared responses. A changed knob position produced a new result, and restarting the server with the same disk directory returned the original payload as a cache hit.

### Runtime measurement and open decisions

In the Cloud development instance, 19 warm sequential HTTP comparisons had a median latency of 35.4 ms and a maximum of 98.2 ms. This measurement includes the local HTTP loop and excludes chart rendering, the UI debounce and network transit.

This preview requires no new paid hosting. Netlify remains the existing site host. Native executable packaging on Netlify and browser/WASM ngspice remain unverified. Test WASM parity, redistribution terms, download size, and Safari/iPad behavior before choosing it for launch. A small bounded native worker behind a same-origin route is the fallback if browser deployment proves unsuitable. Production cost remains open until there is a tested runtime, traffic assumption and rate-limit design. Owner review covers route placement and layout, public launch, calibrated pickup values and any new infrastructure.

## Release investigation (2026-12-26)

The existing Netlify configuration installs no ngspice executable. The locally tested Debian ngspice 44.2 binary requires glibc 2.38 and desktop libraries. In the Node 20 AWS Lambda base image with glibc 2.34 it failed to start because `libXaw.so.7` was unavailable. That binary cannot be used as the current deploy artifact.

A local ngspice 46 WebAssembly probe matched the native ngspice 44.2 complex outputs exactly in six Lipstick setups across all 181 points per trace. Cases covered stock, zero volume, a silent unpopulated selection, and the three Enhanced modes. This exercised a candidate package in Node with an Emscripten virtual filesystem. Browser worker integration, dependency and redistribution review, and device testing are outstanding. The app now uses a WebAssembly solver by default. See the next section.

Before enabling the public route, exercise a deployed solver on the real Netlify preview, confirm cache and solve limits on the selected runtime, and run a public smoke test after the owner merges. See the [pickup measurement worksheet](guitar-voice-lab-measurements.md) for bench data and the order of submodel coverage.

## Submodel configuration expansion (2026-12-26)

Added six documented comparisons with model-specific selectors, switches, pickup compatibility, and master or branch controls. Existing Relay Lipstick setup files remain valid. The announced minimum frequencies of the available NanoVNA-H (10 kHz) and TinySA Ultra (100 kHz) do not cover most of the pickup band. Use the LC102E for spot inductance readings and the multimeter for isolated DC resistance. No new bench measurements were required to add the documented wiring.

The Netlify solver remains a release gate. An isolated Chromium worker ran the WebAssembly RC fixture twice with identical results, and the earlier Node probe matched the native Lipstick fixture sweeps. A browser release still needs a reproducible ngspice build with suitable notices and source availability, integration with the circuit compiler and result cache, and parity and browser testing for the expanded registry. A native Netlify Function instead needs a headless executable built for the site's runtime, bundled and exercised in a deploy preview, with usage limits and shared cache behavior verified.

## Server-side WebAssembly solver (2026-12-26)

**Status:** Implemented on the preview branch at the owner's request. Verified locally. Not yet exercised on a Netlify deploy with the flag on.

The API now solves with ngspice compiled to WebAssembly by default, through the MIT-licensed [`eecircuit-engine`](https://github.com/eelab-dev/EEcircuit-engine) package (1.9.0, pinned). It reports `ngspice-45.2-wasm`. The engine runs on the server only, so visitors download nothing extra. This keeps the existing API, request limits and cache. Set `VOICE_LAB_SOLVER=native` to use an ngspice executable instead, as before.

- **Worker thread.** The [adapter](../../lib/voice-lab/wasm.ts) runs the engine in [its own thread](../../lib/voice-lab/wasm-worker.mjs). The engine defines a global `window` for its input hook. In the server's own thread, that global broke Next.js rendering after the first solve. The thread also lets the 2.5-second limit stop a run. A stopped or failed worker is replaced on the next request. One worker solves one deck at a time.
- **Deck.** The [compiler](../../lib/voice-lab/compiler.ts) emits the same circuit with a `.ac` card in place of the native control block. The engine returns the binary vectors, so no text table is parsed. The native netlist is unchanged.
- **Packaging.** The worker is started by path from the app's root directory, which the existing MDX loaders already rely on. `next.config.mjs` keeps the package out of the server bundle and adds the worker and engine files to the API route's file trace. `VOICE_LAB_WASM_WORKER` overrides the worker path.

**Verification.** With the real-solver tests enabled, all 585 tests passed, including a new check that compares WebAssembly and native ngspice 42 for every selector and mode of all seven circuits. The worst relative difference was 5×10⁻¹⁶, which is rounding. A standalone production build, the output mode the Netlify plugin uses, ran under Node 20 with no ngspice executable installed. The first comparison took about 0.57 s, including engine start. Later comparisons took about 20 ms, and the cache reported hit, miss and shared correctly. Site pages kept rendering after solves.

**Netlify.** On 2026-12-27 the owner turned on `VOICE_LAB_PREVIEW=1` for deploy previews, and the rebuilt PR 171 preview drew the comparison chart. Cold-start time and memory in the function have not been measured. The engine package adds about 20 MB to the API function.

## Rate limit (2026-12-27)

**Status:** Implemented at the owner's request before the public engineering preview.

The API applies a per-visitor [token bucket](../../lib/voice-lab/rate-limit.ts) before it reads the request body. A visitor can make a burst of 30 requests, which then refill at 2 per second. A refused request gets HTTP 429 with `Retry-After`. Visitors are identified by Netlify's `x-nf-client-connection-ip` header, then the first `X-Forwarded-For` address. Requests with neither share one bucket. Each server instance keeps its own buckets for up to 10,000 visitors, so the limit is per instance and resets when an instance restarts. It bounds a single visitor's load. It is not a global cap on traffic or cost.

Pickup values remain illustrative.
