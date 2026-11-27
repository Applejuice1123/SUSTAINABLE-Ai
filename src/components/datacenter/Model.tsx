"use client";
import { Box, Cyl, Flow, Pipe, Rising, Rotor, Spin, useCanvasTexture } from "./primitives";
import type { V3 } from "./store";
import { Zone } from "./Zone";

/* ------------------------------------------------------------------ */
/* Layout (metres-ish). Building: x -10..3, yard: x 3..10, z -7.5..7.5 */
/* ------------------------------------------------------------------ */
const F = 0.08; // raised-floor height inside the building
const RACK = { w: 0.7, h: 2.1, d: 1.05, step: 0.74 };
const RACK_X = Array.from({ length: 8 }, (_, i) => -8.7 + i * RACK.step);
const TRAIN_ROWS: [number, 1 | -1][] = [
  [-4.75, -1],
  [-2.55, 1],
];
const INFER_ROWS: [number, 1 | -1][] = [
  [0.25, -1],
  [2.45, 1],
];
const NET_Z = 5.25;
const CRAH_X = [-8.4, -6.3, -4.2, -2.1];
const TOWERS: [number, number][] = [
  [5.2, -5.6],
  [8.4, -5.6],
];
const CHILLERS: [number, number][] = [
  [4.9, -2.1],
  [7.3, -2.1],
];
const GENS: [number, number][] = [
  [5.3, 0.75],
  [5.3, 2.75],
];

const COL = {
  wall: "#ecebe7",
  wallTop: "#a39e94",
  rack: "#2a2e35",
  sled: "#3c424c",
  train: "#8b5cf6",
  infer: "#22d3ee",
  net: "#60a5fa",
  steel: "#c9ced4",
  white: "#eef0f2",
};

/* -------------------------------- pipes ------------------------------ */
const SUPPLY: V3[] = [
  [4.6, 1.25, -2.0],
  [4.6, 3.0, -2.0],
  [3.35, 3.0, -2.0],
  [3.35, 3.0, -7.1],
  [-9.3, 3.0, -7.1],
];
const RETURN: V3[] = [
  [5.2, 1.25, -2.35],
  [5.2, 3.3, -2.35],
  [3.7, 3.3, -2.35],
  [3.7, 3.3, -6.75],
  [-9.3, 3.3, -6.75],
];
const CONDENSER: V3[][] = TOWERS.map(([x, z], i) => [
  [x + 0.4, 0.3, z + 1.3],
  [x + 0.4, 0.3, -2.75],
  [CHILLERS[i][0] + 0.4, 0.3, -2.75],
  [CHILLERS[i][0] + 0.4, 0.6, -2.75],
]);
const CRAH_DROPS: { s: V3[]; r: V3[] }[] = CRAH_X.map((x) => ({
  s: [
    [x - 0.3, 3.0, -7.1],
    [x - 0.3, 2.42, -7.1],
  ],
  r: [
    [x + 0.3, 3.3, -6.75],
    [x + 0.3, 2.42, -6.75],
  ],
}));

/* -------------------------------- power ------------------------------ */
const POLE: V3 = [9.85, 0, -0.6];
const GRID_IN: V3[] = [
  [9.85, 4.9, -0.6],
  [9.2, 3.2, 0.6],
  [8.6, 1.75, 1.6],
];
const FEEDER: V3[] = [
  [7.85, 0.2, 1.75],
  [3.6, 0.2, 1.75],
  [3.6, 0.2, 0.75],
  [1.3, 0.2, 0.75],
  [1.3, 0.2, -6.3],
];
const BUS_ROWS = [...TRAIN_ROWS, ...INFER_ROWS].map(([z]) => z).concat([NET_Z]);
const BUS_PATHS: V3[][] = BUS_ROWS.map((z) => [
  [1.15, 2.62, -4.9],
  [-0.95, 2.62, -4.9],
  [-0.95, 2.62, z],
  [-9.1, 2.62, z],
]);

/* ================================================================== */

export function Model() {
  return (
    <group>
      <Shell />
      <ComputeHall />
      <Cooling />
      <PowerRoom />
      <Dock />
      <Yard />
      <Flows />
    </group>
  );
}

/* ----------------------------- structure ----------------------------- */
function Shell() {
  const tiles = useCanvasTexture(
    (g, n) => {
      g.fillStyle = "#d9d6cf";
      g.fillRect(0, 0, n, n);
      g.fillStyle = "#cfccc4";
      g.fillRect(n * 0.5, 0, n * 0.5, n * 0.5);
      g.fillRect(0, n * 0.5, n * 0.5, n * 0.5);
      g.strokeStyle = "#b5b1a8";
      g.lineWidth = 2;
      g.strokeRect(1, 1, n - 2, n - 2);
      g.beginPath();
      g.moveTo(n / 2, 0);
      g.lineTo(n / 2, n);
      g.moveTo(0, n / 2);
      g.lineTo(n, n / 2);
      g.stroke();
    },
    [10, 12],
  );
  const concrete = useCanvasTexture(
    (g, n) => {
      g.fillStyle = "#c6c1b6";
      g.fillRect(0, 0, n, n);
      for (let i = 0; i < 260; i++) {
        g.fillStyle = Math.random() > 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.06)";
        g.fillRect(Math.random() * n, Math.random() * n, 2, 2);
      }
      g.strokeStyle = "#b4afa4";
      g.lineWidth = 2;
      g.strokeRect(0, 0, n, n);
    },
    [4, 8],
  );

  return (
    <group>
      {/* platform slab */}
      <Box p={[0, -0.32, 0]} s={[20.8, 0.64, 15.8]} c="#7d776d" r={0.06} />
      <Box p={[0, -0.66, 0]} s={[20.4, 0.08, 15.4]} c="#5f5a52" shadow={false} />
      {/* building floor */}
      <Box p={[-3.5, F / 2, 0]} s={[13, F, 15]} c="#ffffff" map={tiles} />
      {/* yard */}
      <Box p={[6.8, 0.02, 0]} s={[7.0, 0.04, 15.6]} c="#ffffff" map={concrete} />
      {/* walls */}
      <Box p={[-3.5, 2.1, -7.65]} s={[13.6, 4.2, 0.3]} c={COL.wall} />
      <Box p={[-10.15, 2.1, 0]} s={[0.3, 4.2, 15.6]} c={COL.wall} />
      <Box p={[-3.5, 4.22, -7.65]} s={[13.62, 0.05, 0.32]} c={COL.wallTop} />
      <Box p={[-10.15, 4.22, 0]} s={[0.32, 0.05, 15.62]} c={COL.wallTop} />
      {/* low east wall & front curb */}
      <Box p={[3.15, 0.3, -3.6]} s={[0.3, 0.6, 7.8]} c={COL.wall} />
      <Box p={[3.15, 0.3, 5.2]} s={[0.3, 0.6, 4.6]} c={COL.wall} />
      <Box p={[-3.5, 0.16, 7.65]} s={[13.6, 0.32, 0.3]} c={COL.wall} />
      {/* wall details */}
      <Box p={[-9.98, 3.3, 6.2]} s={[0.04, 0.22, 0.6]} c="#16a34a" e="#22c55e" ei={0.8} />
      <Box p={[-9.95, 0.7, 6.9]} s={[0.12, 0.5, 0.18]} c="#dc2626" r={0.05} />
      {[-8, -5, -2].map((x) => (
        <Box key={x} p={[x, 3.7, -7.48]} s={[1.2, 0.3, 0.04]} c="#b8b4ab" />
      ))}
      <Glass />
    </group>
  );
}

function Glass() {
  const glass = { c: "#cfe6f0", opacity: 0.16, rough: 0.1, metal: 0.1 } as const;
  return (
    <group>
      {/* hall | power-room+dock partition */}
      <Box p={[-0.6, 1.5 + F, 0]} s={[0.04, 3, 15]} {...glass} shadow={false} />
      <Box p={[-0.6, 3.0 + F, 0]} s={[0.08, 0.08, 15]} c="#9aa3ab" metal={0.5} />
      {[-7.4, -4.5, -1.5, 1.75, 4.6, 7.4].map((z) => (
        <Box key={z} p={[-0.6, 1.5 + F, z]} s={[0.07, 3, 0.07]} c="#9aa3ab" metal={0.5} />
      ))}
      {/* power-room | dock */}
      <Box p={[1.2, 1.5 + F, 1.75]} s={[3.6, 3, 0.04]} {...glass} shadow={false} />
      <Box p={[1.2, 3.0 + F, 1.75]} s={[3.6, 0.08, 0.08]} c="#9aa3ab" metal={0.5} />
    </group>
  );
}

/* ---------------------------- compute hall --------------------------- */
function Rack({ x, z, face, accent }: { x: number; z: number; face: 1 | -1; accent: string }) {
  const fz = face * (RACK.d / 2 + 0.005);
  return (
    <group position={[x, F, z]}>
      <Box p={[0, RACK.h / 2, 0]} s={[RACK.w, RACK.h, RACK.d]} c={COL.rack} r={0.03} rough={0.6} />
      {[0, 1, 2, 3, 4].map((i) => {
        const y = 0.28 + i * 0.38;
        return (
          <group key={i}>
            <Box p={[0, y, fz]} s={[0.6, 0.3, 0.02]} c={COL.sled} shadow={false} />
            <Box p={[0.17, y + 0.06, fz + face * 0.012]} s={[0.18, 0.035, 0.01]} c={accent} e={accent} ei={2} blink shadow={false} />
            <Box p={[-0.2, y - 0.07, fz + face * 0.012]} s={[0.04, 0.035, 0.01]} c="#a3e635" e="#a3e635" ei={1.5} blink shadow={false} />
          </group>
        );
      })}
      <Box p={[0, RACK.h + 0.015, 0]} s={[RACK.w, 0.03, RACK.d]} c={accent} e={accent} ei={0.35} shadow={false} />
    </group>
  );
}

function RackRows({ rows, accent }: { rows: [number, 1 | -1][]; accent: string }) {
  return (
    <>
      {rows.map(([z, face]) =>
        RACK_X.map((x) => <Rack key={`${z}${x}`} x={x} z={z} face={face} accent={accent} />),
      )}
    </>
  );
}

function ComputeHall() {
  return (
    <group>
      <Zone id="training" label="Training cluster" labelPos={[-6.1, 3.2, -3.65]} bounds={[-9.2, -5.4, -3.0, -1.9]}>
        <RackRows rows={TRAIN_ROWS} accent={COL.train} />
      </Zone>
      <Zone id="inference" label="Inference cluster: answering prompts" labelPos={[-6.1, 3.2, 1.35]} bounds={[-9.2, -0.4, -3.0, 3.1]}>
        <RackRows rows={INFER_ROWS} accent={COL.infer} />
      </Zone>
      <Zone id="network" label="Network and storage" labelPos={[-5.6, 2.9, 5.3]} bounds={[-9.2, 4.6, -1.0, 6.9]}>
        {RACK_X.slice(0, 6).map((x) => (
          <Rack key={x} x={x} z={NET_Z} face={1} accent={COL.net} />
        ))}
        {/* ops desk */}
        <Box p={[-2.2, F + 0.38, 6.2]} s={[1.6, 0.06, 0.7]} c="#b48a5a" />
        <Box p={[-2.9, F + 0.18, 6.2]} s={[0.06, 0.36, 0.6]} c="#8a6a45" />
        <Box p={[-1.5, F + 0.18, 6.2]} s={[0.06, 0.36, 0.6]} c="#8a6a45" />
        {[-2.6, -1.85].map((x) => (
          <group key={x}>
            <Box p={[x, F + 0.72, 6.0]} s={[0.6, 0.38, 0.04]} c="#1f2937" />
            <Box p={[x, F + 0.72, 6.025]} s={[0.54, 0.32, 0.01]} c="#0ea5e9" e="#38bdf8" ei={0.9} shadow={false} />
            <Box p={[x, F + 0.47, 6.0]} s={[0.05, 0.12, 0.05]} c="#374151" />
          </group>
        ))}
        <Box p={[-2.2, F + 0.25, 6.85]} s={[0.45, 0.06, 0.45]} c="#ef6b4a" r={0.02} />
        <Box p={[-2.2, F + 0.5, 7.05]} s={[0.45, 0.45, 0.06]} c="#ef6b4a" r={0.02} />
      </Zone>
      <Zone id="aisles" label="Hot-aisle containment" labelPos={[-6.1, 2.8, -3.65]}>
        {[TRAIN_ROWS, INFER_ROWS].map((rows, i) => {
          const z0 = rows[0][0] + RACK.d / 2;
          const z1 = rows[1][0] - RACK.d / 2;
          const cz = (z0 + z1) / 2;
          const w = z1 - z0;
          const x0 = RACK_X[0] - 0.4;
          const x1 = RACK_X[7] + 0.4;
          return (
            <group key={i}>
              <Box p={[(x0 + x1) / 2, F + RACK.h + 0.08, cz]} s={[x1 - x0, 0.04, w + 0.04]} c="#f6c7a3" opacity={0.5} rough={0.2} shadow={false} />
              {[x0, x1].map((x) => (
                <group key={x}>
                  <Box p={[x, F + RACK.h / 2 + 0.04, cz]} s={[0.04, RACK.h + 0.08, w]} c="#f6c7a3" opacity={0.4} rough={0.2} shadow={false} />
                  <Box p={[x, F + RACK.h + 0.08, cz]} s={[0.07, 0.07, w + 0.06]} c="#9aa3ab" metal={0.5} />
                </group>
              ))}
              {/* warm glow on the hot-aisle floor */}
              <Box p={[(x0 + x1) / 2, F + 0.006, cz]} s={[x1 - x0 - 0.1, 0.01, w - 0.06]} c="#f97316" e="#f97316" ei={0.35} shadow={false} />
            </group>
          );
        })}
      </Zone>
    </group>
  );
}

/* ----------------------- cooling: CRAH + pipes ---------------------- */
function Crah({ x }: { x: number }) {
  const z = -6.95;
  const fz = z + 0.43;
  return (
    <group position={[x, F, 0]}>
      <Box p={[0, 1.15, z]} s={[1.7, 2.3, 0.85]} c={COL.white} r={0.05} />
      <Box p={[0, 2.1, fz]} s={[1.72, 0.1, 0.02]} c="#14b8a6" shadow={false} />
      {Array.from({ length: 7 }, (_, i) => (
        <Box key={i} p={[0, 0.45 + i * 0.2, fz]} s={[1.45, 0.06, 0.025]} c="#9aa5ad" shadow={false} />
      ))}
      <Box p={[0.55, 1.88, fz + 0.005]} s={[0.28, 0.12, 0.02]} c="#0f766e" e="#2dd4bf" ei={1.2} blink shadow={false} />
      {[-0.42, 0.42].map((dx) => (
        <group key={dx}>
          <Cyl p={[dx, 2.31, z]} r={0.3} h={0.04} c="#3a4048" shadow={false} />
          <Spin p={[dx, 2.34, z]} speed={3} fast={["cooling", "water"]}>
            <Rotor r={0.28} color="#9aa3ab" />
          </Spin>
        </group>
      ))}
    </group>
  );
}

function Cooling() {
  return (
    <group>
      <Zone id="crah" label="Air handlers" labelPos={[-5.3, 3.2, -6.9]} bounds={[-9.3, -7.4, -1.2, -6.4]}>
        {CRAH_X.map((x) => (
          <Crah key={x} x={x} />
        ))}
      </Zone>
      <Zone id="pipes" label="Chilled water loop" labelPos={[0.2, 3.9, -6.9]}>
        <Pipe pts={SUPPLY} r={0.09} c="#2f80ed" rough={0.4} metal={0.2} />
        <Pipe pts={RETURN} r={0.09} c="#e5484d" rough={0.4} metal={0.2} />
        {CRAH_DROPS.map((d, i) => (
          <group key={i}>
            <Pipe pts={d.s} r={0.06} c="#2f80ed" rough={0.4} />
            <Pipe pts={d.r} r={0.06} c="#e5484d" rough={0.4} />
          </group>
        ))}
        {CONDENSER.map((pts, i) => (
          <Pipe key={i} pts={pts} r={0.08} c="#22b8cf" rough={0.4} />
        ))}
        {/* pipe hangers */}
        {[-8, -5, -2, 1].map((x) => (
          <Box key={x} p={[x, 3.6, -6.92]} s={[0.05, 0.7, 0.05]} c="#8b949e" shadow={false} />
        ))}
      </Zone>
    </group>
  );
}

/* ------------------------------ power room ------------------------------ */
function PowerRoom() {
  return (
    <Zone id="ups" label="Switchgear, backup power and batteries" labelPos={[1.2, 3.1, -3.0]} bounds={[-0.4, -7.4, 2.95, 1.55]}>
      <group position={[0, F, 0]}>
        {/* switchgear lineup */}
        {[0.0, 0.65, 1.3, 1.95].map((x) => (
          <group key={x} position={[x + 0.15, 0, -7.0]}>
            <Box p={[0, 1.1, 0]} s={[0.6, 2.2, 0.8]} c="#c8ccd2" r={0.03} />
            <Box p={[0, 1.4, 0.41]} s={[0.46, 0.9, 0.02]} c="#b3b9c1" shadow={false} />
            <Box p={[-0.14, 1.95, 0.42]} s={[0.05, 0.05, 0.02]} c="#22c55e" e="#22c55e" ei={2} blink shadow={false} />
            <Box p={[0.0, 1.95, 0.42]} s={[0.05, 0.05, 0.02]} c="#ef4444" e="#ef4444" ei={1.5} shadow={false} />
            <Box p={[0.18, 1.2, 0.43]} s={[0.04, 0.2, 0.03]} c="#dc2626" shadow={false} />
          </group>
        ))}
        {/* UPS modules */}
        {[0.3, 1.2, 2.1].map((x) => (
          <group key={x} position={[x, 0, -5.0]}>
            <Box p={[0, 1.0, 0]} s={[0.82, 2.0, 0.8]} c="#e5e7eb" r={0.04} />
            <Box p={[0, 1.6, 0.41]} s={[0.34, 0.22, 0.02]} c="#0369a1" e="#38bdf8" ei={1.2} blink shadow={false} />
            {[0, 1, 2, 3].map((i) => (
              <Box key={i} p={[0, 0.4 + i * 0.18, 0.41]} s={[0.6, 0.05, 0.02]} c="#9ca3af" shadow={false} />
            ))}
          </group>
        ))}
        {/* battery strings */}
        {[-3.2, -1.7].map((z) =>
          [0.1, 0.75, 1.4, 2.05].map((x) => (
            <group key={`${z}${x}`} position={[x + 0.15, 0, z]}>
              <Box p={[0, 0.9, 0]} s={[0.6, 1.8, 0.7]} c="#2d3238" r={0.03} />
              {[0, 1, 2, 3].map((i) => (
                <Box key={i} p={[-0.15, 0.6 + i * 0.25, 0.36]} s={[0.18, 0.1, 0.02]} c="#16a34a" e="#4ade80" ei={1.4} blink={i === 3} shadow={false} />
              ))}
            </group>
          )),
        )}
        {/* PDUs */}
        {[0.5, 1.8].map((x) => (
          <group key={x} position={[x, 0, 0.35]}>
            <Box p={[0, 0.75, 0]} s={[0.95, 1.5, 0.8]} c="#b9c0c8" r={0.04} />
            {[-0.3, -0.15, 0, 0.15, 0.3].map((dx) => (
              <Box key={dx} p={[dx, 0.75, 0.41]} s={[0.05, 1.1, 0.03]} c="#8b949e" shadow={false} />
            ))}
          </group>
        ))}
      </group>
    </Zone>
  );
}

/* -------------------------- hardware / e-waste -------------------------- */
function Pallet({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, F, z]}>
      {[-0.4, 0, 0.4].map((dz) => (
        <Box key={dz} p={[0, 0.05, dz]} s={[1.2, 0.1, 0.12]} c="#a9784a" />
      ))}
      <Box p={[0, 0.12, 0]} s={[1.2, 0.04, 1.0]} c="#c28f5c" />
    </group>
  );
}

function Dock() {
  return (
    <Zone id="dock" label="Retired hardware and e-waste" labelPos={[1.2, 2.4, 4.6]} bounds={[-0.4, 1.95, 2.95, 7.4]}>
      <Pallet x={0.6} z={3.1} />
      {[0, 1, 2].map((layer) =>
        [-0.28, 0.28].map((dx) => (
          <Box key={`${layer}${dx}`} p={[0.6 + dx, F + 0.24 + layer * 0.2, 3.1]} s={[0.52, 0.18, 0.9]} c="#3a3f47" r={0.02} />
        )),
      )}
      <Box p={[0.6, F + 0.47, 3.1]} s={[1.22, 0.66, 1.02]} c="#f8fafc" opacity={0.28} rough={0.1} shadow={false} />
      <Pallet x={2.1} z={3.1} />
      {[0, 1, 2, 3].map((layer) => (
        <Box key={layer} p={[2.1, F + 0.2 + layer * 0.12, 3.1]} s={[0.9, 0.1, 0.7]} c={layer % 2 ? "#1f7a4d" : "#166b43"} />
      ))}
      {/* decommissioned rack lying down */}
      <group position={[0.75, F, 5.2]} rotation={[0, 0.25, 0]}>
        <Box p={[0, 0.36, 0]} s={[2.1, 0.7, 1.0]} c="#2f343b" r={0.03} />
        <Box p={[0, 0.72, 0]} s={[1.9, 0.02, 0.8]} c="#4b5260" shadow={false} />
      </group>
      {/* recycling bins */}
      {[
        [2.35, 4.9, "#2f9e5b"],
        [2.35, 6.1, "#e3a008"],
      ].map(([x, z, c]) => (
        <group key={String(z)} position={[x as number, F, z as number]}>
          <Box p={[0, 0.5, 0]} s={[0.8, 1.0, 0.85]} c={c as string} r={0.05} />
          <Box p={[0, 1.03, 0]} s={[0.84, 0.06, 0.9]} c="#374151" r={0.02} />
        </group>
      ))}
      {/* cardboard boxes */}
      {[
        [0.0, 0.2, 6.7, 0.5],
        [0.55, 0.2, 6.8, 0.45],
        [0.25, 0.6, 6.75, 0.4],
      ].map(([x, y, z, s], i) => (
        <Box key={i} p={[x, F + y, z]} s={[s, s * 0.8, s]} c="#c79a63" r={0.02} />
      ))}
    </Zone>
  );
}

/* --------------------------------- yard -------------------------------- */
function Tower({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <Box p={[0, 0.18, 0]} s={[2.6, 0.36, 2.6]} c="#98a3ab" r={0.04} />
      <Box p={[0, 1.36, 0]} s={[2.4, 2.0, 2.4]} c="#d5dde2" r={0.05} />
      {Array.from({ length: 7 }, (_, i) => (
        <group key={i}>
          <Box p={[0, 0.58 + i * 0.22, 1.215]} s={[2.1, 0.07, 0.04]} rot={[0.5, 0, 0]} c="#7f8d97" shadow={false} />
          <Box p={[1.215, 0.58 + i * 0.22, 0]} s={[0.04, 0.07, 2.1]} rot={[0, 0, -0.5]} c="#7f8d97" shadow={false} />
        </group>
      ))}
      <Box p={[0, 2.42, 0]} s={[2.5, 0.12, 2.5]} c="#b8c2c9" />
      <Cyl p={[0, 2.78, 0]} r={0.88} h={0.6} c="#c3ccd2" open side={2} />
      <Cyl p={[0, 2.5, 0]} r={0.86} h={0.02} c="#1f2933" shadow={false} />
      <Spin p={[0, 2.62, 0]} speed={2.5} fast={["water", "cooling"]}>
        <Rotor r={0.78} color="#4b5563" />
      </Spin>
    </group>
  );
}

function Chiller({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <Box p={[0, 0.6, 0]} s={[2.0, 1.15, 1.2]} c={COL.white} r={0.05} />
      <Box p={[0, 0.92, 0]} s={[2.02, 0.12, 1.22]} c="#2f80ed" shadow={false} />
      {Array.from({ length: 5 }, (_, i) => (
        <Box key={i} p={[0, 0.25 + i * 0.12, 0.61]} s={[1.7, 0.05, 0.02]} c="#8b98a3" shadow={false} />
      ))}
      {[-0.5, 0.5].map((dx) => (
        <group key={dx}>
          <Cyl p={[dx, 1.185, 0]} r={0.36} h={0.03} c="#2b3138" shadow={false} />
          <Spin p={[dx, 1.21, 0]} speed={4} fast={["water", "cooling"]}>
            <Rotor r={0.33} color="#9aa3ab" />
          </Spin>
        </group>
      ))}
    </group>
  );
}

function Genset({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <Box p={[0, 0.1, 0]} s={[2.7, 0.2, 1.3]} c="#30363d" />
      <Box p={[0, 0.82, 0]} s={[2.5, 1.24, 1.15]} c="#3f6b53" r={0.05} />
      {Array.from({ length: 6 }, (_, i) => (
        <Box key={i} p={[-0.6 + i * 0.24, 0.85, 0.58]} s={[0.1, 0.8, 0.02]} c="#2d5040" shadow={false} />
      ))}
      <Box p={[1.26, 0.85, 0]} s={[0.02, 0.9, 0.9]} c="#2d5040" shadow={false} />
      <Cyl p={[0.85, 1.75, -0.2]} r={0.09} h={0.7} c="#8b949e" metal={0.4} />
      <Cyl p={[0.85, 2.13, -0.2]} r={0.12} rTop={0.1} h={0.06} c="#4b5563" />
    </group>
  );
}

function Panel({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <Box p={[0, 0.3, -0.3]} s={[0.06, 0.6, 0.06]} c="#9ca3af" />
      <Box p={[0, 0.18, 0.3]} s={[0.06, 0.36, 0.06]} c="#9ca3af" />
      <SolarFace />
    </group>
  );
}

function SolarFace() {
  const tex = useCanvasTexture((g, n) => {
    g.fillStyle = "#1d3a66";
    g.fillRect(0, 0, n, n);
    g.strokeStyle = "#8fb3e0";
    g.lineWidth = 1.5;
    for (let i = 0; i <= 6; i++) {
      g.beginPath();
      g.moveTo((i * n) / 6, 0);
      g.lineTo((i * n) / 6, n);
      g.stroke();
    }
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      g.moveTo(0, (i * n) / 4);
      g.lineTo(n, (i * n) / 4);
      g.stroke();
    }
  });
  return <Box p={[0, 0.62, 0]} s={[1.8, 0.05, 1.1]} rot={[0.5, 0, 0]} c="#ffffff" map={tex} rough={0.3} metal={0.2} />;
}

function Yard() {
  return (
    <group>
      <Zone id="towers" label="Evaporative cooling towers" labelPos={[6.8, 4.4, -5.6]} bounds={[3.75, -7.4, 9.95, -3.95]}>
        {TOWERS.map(([x, z]) => (
          <Tower key={x} x={x} z={z} />
        ))}
      </Zone>
      <Zone id="chillers" label="Chillers" labelPos={[6.1, 2.2, -2.1]} bounds={[3.75, -3.0, 8.5, -1.2]}>
        {CHILLERS.map(([x, z]) => (
          <Chiller key={x} x={x} z={z} />
        ))}
      </Zone>
      <Zone id="tank" label="Water storage" labelPos={[9.3, 3.1, -2.4]}>
        <group position={[9.3, 0, -2.4]}>
          <Cyl p={[0, 1.15, 0]} r={0.62} h={2.3} c="#dfe6ea" seg={32} />
          {[0.5, 1.15, 1.8].map((y) => (
            <Cyl key={y} p={[0, y, 0]} r={0.635} h={0.05} c="#9fb0bc" seg={32} shadow={false} />
          ))}
          <Cyl p={[0, 2.36, 0]} r={0.15} rTop={0.6} h={0.15} rot={[Math.PI, 0, 0]} c="#cfd8de" seg={32} />
          <Box p={[0, 0.9, 0.64]} s={[0.4, 0.3, 0.02]} c="#2b8ce6" shadow={false} />
        </group>
      </Zone>

      <Zone id="substation" label="Grid connection and transformer" labelPos={[8.6, 3.2, 1.6]} bounds={[7.3, -1.0, 10.15, 3.2]}>
        <Box p={[8.6, 0.08, 1.6]} s={[2.4, 0.12, 2.6]} c="#a8a297" />
        <Box p={[8.6, 0.76, 1.6]} s={[1.3, 1.2, 0.9]} c="#8b949e" r={0.04} metal={0.3} />
        {[-0.3, -0.15, 0, 0.15, 0.3].map((dz) => (
          <group key={dz}>
            <Box p={[7.88, 0.76, 1.6 + dz]} s={[0.22, 1.0, 0.04]} c="#7b848d" metal={0.3} />
            <Box p={[9.32, 0.76, 1.6 + dz]} s={[0.22, 1.0, 0.04]} c="#7b848d" metal={0.3} />
          </group>
        ))}
        {[-0.35, 0, 0.35].map((dx) => (
          <group key={dx}>
            <Cyl p={[8.6 + dx, 1.58, 1.6]} r={0.06} h={0.45} c="#8a4b2c" />
            <Cyl p={[8.6 + dx, 1.82, 1.6]} r={0.03} h={0.08} c="#c0c6cc" />
          </group>
        ))}
        {/* fence */}
        {[
          [7.4, 0.35],
          [9.9, 0.35],
          [7.4, 3.0],
          [9.9, 3.0],
          [8.65, 0.35],
          [8.65, 3.0],
        ].map(([x, z]) => (
          <Cyl key={`${x}${z}`} p={[x, 0.7, z]} r={0.03} h={1.4} c="#9ca3af" />
        ))}
        <Box p={[8.65, 0.7, 0.35]} s={[2.5, 1.3, 0.01]} c="#9ca3af" opacity={0.35} shadow={false} />
        <Box p={[8.65, 0.7, 3.0]} s={[2.5, 1.3, 0.01]} c="#9ca3af" opacity={0.35} shadow={false} />
        <Box p={[7.4, 0.7, 1.675]} s={[0.01, 1.3, 2.65]} c="#9ca3af" opacity={0.35} shadow={false} />
        <Box p={[9.9, 0.7, 1.675]} s={[0.01, 1.3, 2.65]} c="#9ca3af" opacity={0.35} shadow={false} />
        {/* utility pole */}
        <Cyl p={[POLE[0], 2.6, POLE[2]]} r={0.1} h={5.2} c="#6b4f3a" />
        <Box p={[POLE[0], 4.9, POLE[2]]} s={[0.1, 0.1, 1.4]} c="#5a4231" />
        {[-0.55, 0, 0.55].map((dz) => (
          <Cyl key={dz} p={[POLE[0], 5.02, POLE[2] + dz]} r={0.04} h={0.14} c="#8a4b2c" />
        ))}
        {[-0.35, 0, 0.35].map((dx, i) => (
          <Pipe
            key={dx}
            pts={[
              [POLE[0], 5.05, POLE[2] + (i - 1) * 0.55],
              [8.6 + dx, 1.86, 1.6],
            ]}
            r={0.012}
            c="#30363d"
          />
        ))}
      </Zone>

      <Zone id="generators" label="Backup diesel generators" labelPos={[5.3, 2.8, 1.75]} bounds={[3.75, 0.0, 7.0, 3.5]}>
        {GENS.map(([x, z]) => (
          <Genset key={z} x={x} z={z} />
        ))}
        {/* fuel tank */}
        <Cyl p={[6.65, 0.35, 1.75]} r={0.3} h={1.2} rot={[Math.PI / 2, 0, 0]} c="#b45309" />
      </Zone>

      <Zone id="solar" label="On-site solar" labelPos={[6.9, 2.0, 5.8]} bounds={[3.75, 4.1, 10.15, 7.5]}>
        {[4.9, 6.9, 8.9].map((x) =>
          [4.9, 6.6].map((z) => <Panel key={`${x}${z}`} x={x} z={z} />),
        )}
      </Zone>

      {/* cable trench from substation to power room (structure) */}
      <Box p={[5.72, 0.045, 1.75]} s={[4.25, 0.02, 0.28]} c="#6f6a62" shadow={false} />
      <Box p={[3.6, 0.045, 1.25]} s={[0.28, 0.02, 1.0]} c="#6f6a62" shadow={false} />
    </group>
  );
}

/* --------------------------- animated flows --------------------------- */
function Flows() {
  return (
    <group>
      {/* water */}
      <Flow pts={SUPPLY} color="#60a5fa" topics={["water", "cooling"]} />
      <Flow pts={[...RETURN].reverse()} color="#fb7185" topics={["water", "cooling"]} />
      {CONDENSER.map((pts, i) => (
        <Flow key={i} pts={pts} color="#67e8f9" topics={["water"]} />
      ))}
      {TOWERS.map(([x, z]) => (
        <Rising key={x} origin={[x, 3.0, z]} spread={[0.9, 0.9]} height={2.6} count={14} size={0.42} topics={["water", "cooling"]} base={0.3} opacity={0.5} />
      ))}
      {/* heat rising out of hot aisles */}
      {[TRAIN_ROWS, INFER_ROWS].map((rows, i) => (
        <Rising
          key={i}
          origin={[-5.9, F + 0.4, (rows[0][0] + rows[1][0]) / 2]}
          spread={[5.6, 0.7]}
          height={1.8}
          count={40}
          size={0.1}
          color="#fb923c"
          speed={0.9}
          widen={0}
          topics={["cooling"]}
          opacity={0.75}
        />
      ))}
      {/* electricity */}
      <Flow pts={GRID_IN} color="#fde047" topics={["power", "carbon"]} spacing={0.35} speed={2.2} size={0.06} />
      <Flow pts={FEEDER} color="#fde047" topics={["power"]} spacing={0.4} speed={2.2} />
      {BUS_PATHS.map((pts, i) => (
        <Flow key={i} pts={pts} color="#facc15" topics={["power", "energy"]} spacing={0.5} speed={2.4} size={0.055} />
      ))}
      {/* exhaust */}
      {GENS.map(([x, z]) => (
        <Rising key={z} origin={[x + 0.85, 2.2, z - 0.2]} spread={[0.3, 0.3]} height={2.2} count={10} size={0.28} color="#57534e" topics={["carbon"]} opacity={0.45} speed={0.5} />
      ))}
      <Busways />
    </group>
  );
}

function Busways() {
  return (
    <Zone id="busway" label="Overhead power busway" labelPos={[-4.0, 3.0, -2.55]}>
      {BUS_ROWS.map((z) => (
        <Box key={z} p={[-5.0, 2.62, z]} s={[8.2, 0.1, 0.16]} c="#d4a514" metal={0.3} rough={0.5} shadow={false} />
      ))}
      <Box p={[-0.95, 2.62, (-4.9 + NET_Z) / 2]} s={[0.16, 0.1, NET_Z + 4.9]} c="#d4a514" metal={0.3} rough={0.5} shadow={false} />
      <Box p={[0.1, 2.62, -4.9]} s={[2.1, 0.1, 0.16]} c="#d4a514" metal={0.3} rough={0.5} shadow={false} />
      {BUS_ROWS.flatMap((z) =>
        [-8.5, -6.0, -3.5].map((x) => <Box key={`${z}${x}`} p={[x, 2.97, z]} s={[0.03, 0.6, 0.03]} c="#8b949e" shadow={false} />),
      )}
    </Zone>
  );
}
