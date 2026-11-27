# Sustainable AI: Inside an AI Data Center

An interactive, isometric 3D model of an AI data center that shows where AI's environmental footprint comes from.

Pick a topic (or click any part of the building) and the camera zooms to that part of the facility, highlights it, animates what flows through it, and explains its impact with sourced figures:

| Topic | What's highlighted | What you learn |
| --- | --- | --- |
| **Energy** | GPU racks: training cluster vs. inference cluster | Training vs. inference energy, per-prompt Wh, GPU and rack power, a "tiny × billions" calculator |
| **Water** | Cooling towers, chillers, water storage, chilled-water loop | Litres evaporated, per-prompt water, on-site vs. off-site water |
| **Cooling** | CRAH air handlers, hot-aisle containment | PUE, heat, why AI racks are moving to liquid cooling |
| **Power** | Substation, switchgear, UPS and batteries, busways | Grid-to-GPU losses, global demand, a PUE / facility-size calculator |
| **Carbon** | Grid connection, diesel generators, on-site solar | Grid carbon intensity, location- vs. market-based accounting |
| **E-waste** | Loading dock with retired hardware | Server lifetimes, e-waste volumes, embodied carbon |

Two smaller pages sit alongside it: `/calculator` estimates the energy of a single prompt, and `/quickstart` shows how to run small task-specific models in Google Colab.

## Tech

- Next.js 15 (App Router) + Tailwind CSS 4
- three.js via `@react-three/fiber` and `@react-three/drei` (orthographic camera, `CameraControls`)
- Everything in the scene is built from primitives in code. There are no model files.

Key files:

- `src/components/datacenter/Model.tsx`: the building and every piece of equipment
- `src/components/datacenter/Zone.tsx`: click and hover handling, highlight and dimming, labels
- `src/components/datacenter/store.ts`: topics, camera focus points, zone-to-topic mapping
- `src/components/datacenter/content.ts`: panel text, stats and sources
- `src/components/datacenter/Explorer.tsx` / `Panel.tsx`: the UI around the canvas

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Figures are published estimates (IEA, Patterson et al., Li et al., Google, Meta, LBNL, Uptime Institute, Global E-waste Monitor). They vary by facility, model and year; see the sources listed in each panel.
