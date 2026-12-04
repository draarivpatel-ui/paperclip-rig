# Paperclip Rig Devpost Submission

## Elevator pitch

Paperclip Rig is a zero-dependency browser workbench that lets you bend Bezier outlines, paint indexed pixel sprites and pack finished frames into efficient texture atlases. It pairs hands-on editors with a measurable audit lab, so every simplification, palette swap and packing claim is backed by visible numbers.

## Links

- Live Demo URL: https://aariv.xyz/paperclip-rig/
- Repo URL: https://github.com/draarivpatel-ui/paperclip-rig

## 30-second Judge Demo Script

0:00 to 0:06 - Open the live workbench and press **Run 30s Judge Demo** above the fold. Read the problem frame: artists and integrators hurt when simplification, palette and packing tradeoffs stay hidden.

0:06 to 0:18 - Read the live proof card. It computes the real Ginkgo blade simplification and packs every real sprite frame with the shipping MaxRects engine, then reports nodes kept, worst drift, path size change, sheet size, frames packed and overlap validation.

0:18 to 0:26 - Point out that none of the numbers are canned: the vector pass uses the same trace, Ramer-Douglas-Peucker simplification and cubic refit as the editor, while the atlas pass is checked for bounds and overlaps.

0:26 to 0:30 - Drag one node on the plate or press Replay packing below to show that the interactive benches use the same engine. The full minute deep dive remains below.

## 60-second Judge Demo Script

0:00 to 0:10 - Open the live workbench on the Vector bench. Drag an anchor or control handle on the Ginkgo leaf plate; the mirrored plate, curvature comb, trace and measurement ledger update immediately.

0:10 to 0:20 - Move Tolerance and Decimals kept. Point to Points kept, Size change, Worst drift and the simplified path data, then press Copy path or Download SVG.

0:20 to 0:31 - In the Pixel bench, keep Traveler walk cycle selected, switch Palette to Game Boy DMG, and press Play. The four-frame walk preview animates; onion skin, frame strip, Pencil, Line, Fill and Erase are all visible.

0:31 to 0:42 - In Atlas press, keep Pixel samples selected, adjust Padding and Extrude, then press Replay packing. Read Sheet size, Frames packed, Wasted pixels and Overlap check. Switch Descriptor format to Phaser 3 multiatlas or CSS sprite rules and inspect the descriptor.

0:42 to 0:54 - In Audit and benchmark lab, choose a specimen, click a Pareto marker and press Load in Vector Bench. Return to the lab, press Verify digest, then 1-unit tamper demo to show the proof brief catching the change.

0:54 to 1:00 - Press Run the checks for the in-page deterministic battery. Close with the scope note: the sample assets are code-authored fixtures, so this is an open rigging workbench rather than a hand-drawn art entry.

## Inspiration

Small game and art tools often hide the interesting machinery behind export buttons. Paperclip Rig was inspired by a drafting table where the measurements are part of the craft: a creator should be able to edit a contour, watch simplification error, test perceptual palettes and understand exactly how a sprite sheet was packed.

## What it does

The Vector bench edits cubic Bezier layers, simplifies dense traces with Ramer-Douglas-Peucker, refits smooth cubics and reports reduction plus measured drift. The Pixel bench paints multi-frame indexed sprites with Bresenham lines, flood fill, onion skinning, palette remapping and PNG or SVG export. The Atlas press uses MaxRects Best Short Side Fit with padding, extrusion, overlap validation and several descriptor formats. The Audit lab runs tolerance, packing and palette sweeps, then stamps one canonical proof brief with SHA-256.

## How we built it

The runtime is plain static HTML, CSS and JavaScript with no build step and no runtime package dependency. `engine.js` is a deterministic UMD module containing the geometry, packing, raster, color and PNG code. `rig-lab.js` adds canonical JSON, pure-JavaScript SHA-256, benchmark sweeps, exporters, the fail-closed `#prlab=` state codec and self-checks. Browser controllers in `assets/app.js` and `assets/lab-app.js` wire the same engine to accessible controls. Node `node:test` suites cover pure functions and DOM behavior, while `scripts/audit-headless.mjs` drives a real headless browser over the Chrome DevTools Protocol.

## Challenges we ran into

The project had to keep exact numeric behavior while staying pleasant to use. Closed contours cannot collapse to useless two-point shapes, hostile slider or path input cannot hang simplification or fill operations, palette ordering has to remain perceptually meaningful, and atlas output must be both visually correct and schema-aware. The headless audit also needed real input events without adding a test dependency.

## Accomplishments that we're proud of

- Eighteen code-authored sample assets ship as inspectable SVG and PNG fixtures.
- The repository documentation records 547 passing tests after the last verified run.
- The proof exporters share one cached SHA-256 digest across JSON, formula-safe CSV and Markdown.
- The headless browser audit documented zero console errors, zero page exceptions, zero external requests and zero horizontal overflow at desktop and mobile widths.
- The scope is explicit: the fixtures are deterministic starting points, not hand-drawn contest art.

## What we learned

A creative tool becomes more trustworthy when measurement is not separated from making. Showing drift beside simplification and waste beside packing changes how a user evaluates tradeoffs. A small deterministic engine can support both interactive editing and rigorous regression tests when rendering stays a thin layer over pure functions.

## What's next

Add import for user SVG paths and PNG sprites, expandable palette constraint reports, binary compressed PNG output, and project files that bundle vectors, frames, atlases and audit proofs together. A longer-term goal is validation inside real game-engine sample projects for each descriptor format.

## Assistance disclosure

Machine intelligence coding assistance helped draft repetitive implementation and documentation text during preparation. Aariv Patel directed the scope, reviewed and edited the output, and verified the final behavior and claims against the repository.

## Local verification

Exact test command:

```bash
npm test
```

Optional asset regeneration and local serving commands:

```bash
npm run assets
npm run serve
```

Then open `http://localhost:8765`.
