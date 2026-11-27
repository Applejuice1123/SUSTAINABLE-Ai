"use client";
import { Html } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useContext, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { ActiveCtx, SceneCtx, TOPIC_META, ZONE_TOPIC, type V3, type ZoneId } from "./store";

type Rec = {
  mat: THREE.MeshStandardMaterial;
  color: THREE.Color;
  emissive: THREE.Color;
  blink?: number;
  speed?: number;
};

const DIM = new THREE.Color("#c4c0b8");
const tmp = new THREE.Color();

/**
 * A clickable part of the data center. Each frame it fades its materials:
 * dimmed (washed out) when another part is focused, glowing when focused/hovered.
 */
export function Zone({
  id,
  label,
  labelPos,
  bounds,
  children,
}: {
  id: ZoneId;
  label?: string;
  labelPos?: V3;
  /** Floor outline [x0, z0, x1, z1] drawn when focused. */
  bounds?: [number, number, number, number];
  children: ReactNode;
}) {
  const store = useContext(SceneCtx);
  const active = useContext(ActiveCtx);
  const isActive = !!active?.has(id);
  const [hover, setHover] = useState(false);
  const hoverRef = useRef(false);
  const group = useRef<THREE.Group>(null);
  const recs = useRef<Rec[] | null>(null);
  const anim = useRef({ dim: 0, hl: 0 });
  const outline = useMemo(
    () => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    [],
  );
  const fill = useMemo(
    () => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    [],
  );

  useFrame((st, dt) => {
    const g = group.current;
    if (!g) return;
    if (!recs.current) {
      const list: Rec[] = [];
      g.traverse((o) => {
        const mesh = o as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
        if (!mesh.isMesh || !mat || !mat.isMeshStandardMaterial) return;
        list.push({
          mat,
          color: mat.color.clone(),
          emissive: mat.emissive.clone().multiplyScalar(mat.emissiveIntensity),
          blink: mesh.userData.blink,
          speed: mesh.userData.speed,
        });
      });
      recs.current = list;
    }
    const s = store.current;
    const on = !!s.active?.has(id);
    const dimT = s.active && !on ? 1 : 0;
    const hlT = on ? 1 : hoverRef.current ? 0.7 : 0;
    const k = Math.min(1, dt * 5);
    const a = anim.current;
    a.dim += (dimT - a.dim) * k;
    a.hl += (hlT - a.hl) * k;
    const t = st.clock.elapsedTime;
    const glow = a.hl * 0.16;

    for (const r of recs.current) {
      r.mat.color.copy(r.color).lerp(DIM, a.dim * 0.72);
      const blink = r.blink !== undefined ? 0.45 + 0.55 * Math.abs(Math.sin(t * (r.speed ?? 2) + r.blink)) : 1;
      r.mat.emissive.copy(r.emissive).multiplyScalar(blink * (1 - a.dim * 0.8));
      // brighten the part's own colour (keeps dark racks dark-but-lit instead of tinting them)
      if (glow > 0.002) r.mat.emissive.add(tmp.copy(r.color).multiplyScalar(glow));
      r.mat.emissiveIntensity = 1;
    }
    outline.color.copy(s.color);
    outline.opacity = a.hl * 0.9;
    fill.color.copy(s.color);
    fill.opacity = a.hl * 0.16;
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hoverRef.current = true;
    setHover(true);
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    hoverRef.current = false;
    setHover(false);
    document.body.style.cursor = "";
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return; // was a drag/rotate
    store.current.onSelect(id);
  };

  let ring: ReactNode = null;
  if (bounds) {
    const [x0, z0, x1, z1] = bounds;
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const th = 0.07;
    ring = (
      <group position={[cx, 0.11, cz]} renderOrder={2}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={fill}>
          <planeGeometry args={[w, d]} />
        </mesh>
        {(
          [
            [0, -d / 2, w + th, th],
            [0, d / 2, w + th, th],
            [-w / 2, 0, th, d],
            [w / 2, 0, th, d],
          ] as const
        ).map(([x, z, sw, sd], i) => (
          <mesh key={i} position={[x, 0.005, z]} rotation={[-Math.PI / 2, 0, 0]} material={outline}>
            <planeGeometry args={[sw, sd]} />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group>
      <group ref={group} onPointerOver={over} onPointerOut={out} onClick={click}>
        {children}
      </group>
      {ring}
      {label && labelPos && (hover || isActive) && (
        <Html position={labelPos} center zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
          <div className="dc-label">
            <span className="dc-num" style={{ background: TOPIC_META[ZONE_TOPIC[id].topic].color }}>
              {TOPIC_META[ZONE_TOPIC[id].topic].num}
            </span>
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}
