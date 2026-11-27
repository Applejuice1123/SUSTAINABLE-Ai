"use client";
import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useContext, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { SceneCtx, type TopicId, type V3 } from "./store";

type MatProps = {
  c: string;
  e?: string;
  ei?: number;
  metal?: number;
  rough?: number;
  opacity?: number;
  side?: THREE.Side;
  map?: THREE.Texture;
};

export function Mat({ c, e, ei = 1, metal = 0.05, rough = 0.8, opacity, side, map }: MatProps) {
  const transparent = opacity !== undefined;
  return (
    <meshStandardMaterial
      color={c}
      emissive={e ?? "#000000"}
      emissiveIntensity={e ? ei : 1}
      metalness={metal}
      roughness={rough}
      transparent={transparent}
      opacity={opacity ?? 1}
      depthWrite={!transparent || (opacity ?? 1) > 0.6}
      side={side}
      map={map}
    />
  );
}

type BoxProps = MatProps & {
  p?: V3;
  s: V3;
  r?: number;
  rot?: V3;
  shadow?: boolean;
  blink?: boolean;
};

export function Box({ p = [0, 0, 0], s, r = 0, rot, shadow = true, blink, ...m }: BoxProps) {
  const ud = useMemo(
    () => (blink ? { blink: Math.random() * Math.PI * 2, speed: 1.5 + Math.random() * 4 } : {}),
    [blink],
  );
  if (r > 0) {
    return (
      <RoundedBox
        args={s}
        radius={r}
        smoothness={2}
        position={p}
        rotation={rot}
        castShadow={shadow}
        receiveShadow
        userData={ud}
      >
        <Mat {...m} />
      </RoundedBox>
    );
  }
  return (
    <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow userData={ud}>
      <boxGeometry args={s} />
      <Mat {...m} />
    </mesh>
  );
}

type CylProps = MatProps & {
  p?: V3;
  r: number;
  rTop?: number;
  h: number;
  seg?: number;
  rot?: V3;
  open?: boolean;
  shadow?: boolean;
};

export function Cyl({ p = [0, 0, 0], r, rTop, h, seg = 24, rot, open, shadow = true, ...m }: CylProps) {
  return (
    <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow>
      <cylinderGeometry args={[rTop ?? r, r, h, seg, 1, open]} />
      <Mat {...m} />
    </mesh>
  );
}

const UP = new THREE.Vector3(0, 1, 0);

export function Pipe({ pts, r = 0.08, ...m }: { pts: V3[]; r?: number } & MatProps) {
  const segs = useMemo(
    () =>
      pts.slice(1).map((b, i) => {
        const a = new THREE.Vector3(...pts[i]);
        const bv = new THREE.Vector3(...b);
        const mid = a.clone().add(bv).multiplyScalar(0.5);
        const dir = bv.clone().sub(a);
        const len = dir.length();
        const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
        return { mid, len, q };
      }),
    [pts],
  );
  return (
    <group>
      {segs.map((s, i) => (
        <mesh key={i} position={s.mid} quaternion={s.q} castShadow>
          <cylinderGeometry args={[r, r, s.len, 14]} />
          <Mat {...m} />
        </mesh>
      ))}
      {pts.slice(1, -1).map((pt, i) => (
        <mesh key={`j${i}`} position={pt}>
          <sphereGeometry args={[r * 1.18, 14, 10]} />
          <Mat {...m} />
        </mesh>
      ))}
    </group>
  );
}

/** Glowing dots travelling along a polyline while one of `topics` is selected. */
export function Flow({
  pts,
  color,
  topics,
  spacing = 0.45,
  speed = 1.4,
  size = 0.07,
}: {
  pts: V3[];
  color: string;
  topics: TopicId[];
  spacing?: number;
  speed?: number;
  size?: number;
}) {
  const store = useContext(SceneCtx);
  const ref = useRef<THREE.InstancedMesh>(null);
  const vis = useRef(0);
  const { curve, len } = useMemo(() => {
    const cp = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < pts.length - 1; i++) {
      cp.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1])));
    }
    return { curve: cp, len: cp.getLength() };
  }, [pts]);
  const count = Math.max(4, Math.round(len / spacing));
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((st, dt) => {
    const m = ref.current;
    if (!m) return;
    const on = topics.includes(store.current.topic) ? 1 : 0;
    vis.current += (on - vis.current) * Math.min(1, dt * 4);
    m.visible = vis.current > 0.02;
    if (!m.visible) return;
    const t = st.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const u = (i / count + (t * speed) / len) % 1;
      curve.getPointAt(u, dummy.position);
      dummy.scale.setScalar(vis.current);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[size, 10, 8]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </instancedMesh>
  );
}

/** Rising puffs (steam, heat shimmer, exhaust). */
export function Rising({
  origin,
  spread = [0.5, 0.5],
  height = 2,
  count = 12,
  color = "#ffffff",
  size = 0.3,
  speed = 0.6,
  topics,
  base = 0,
  opacity = 0.55,
  widen = 1,
}: {
  origin: V3;
  spread?: [number, number];
  height?: number;
  count?: number;
  color?: string;
  size?: number;
  speed?: number;
  topics: TopicId[];
  base?: number;
  opacity?: number;
  /** How much puffs spread sideways as they rise (0 = straight up). */
  widen?: number;
}) {
  const store = useContext(SceneCtx);
  const ref = useRef<THREE.InstancedMesh>(null);
  const vis = useRef(base);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * spread[0],
        z: (Math.random() - 0.5) * spread[1],
        ph: Math.random(),
        sp: 0.75 + Math.random() * 0.5,
      })),
    [count, spread],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((st, dt) => {
    const m = ref.current;
    if (!m) return;
    const target = topics.includes(store.current.topic) ? 1 : base;
    vis.current += (target - vis.current) * Math.min(1, dt * 3);
    m.visible = vis.current > 0.02;
    if (!m.visible) return;
    const t = st.clock.elapsedTime;
    seeds.forEach((s, i) => {
      const ph = (s.ph + (t * speed * s.sp) / height) % 1;
      dummy.position.set(origin[0] + s.x * (1 + ph * widen), origin[1] + ph * height, origin[2] + s.z * (1 + ph * widen));
      dummy.scale.setScalar(size * Math.sin(ph * Math.PI) * (0.6 + ph) * vis.current);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 12, 10]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </instancedMesh>
  );
}

/** Rotates children about Y; spins faster while one of `fast` topics is selected. */
export function Spin({
  p,
  speed = 2,
  fast = [],
  children,
}: {
  p?: V3;
  speed?: number;
  fast?: TopicId[];
  children: ReactNode;
}) {
  const store = useContext(SceneCtx);
  const ref = useRef<THREE.Group>(null);
  const cur = useRef(speed);
  useFrame((_, dt) => {
    const target = fast.includes(store.current.topic) ? speed * 3.5 : speed;
    cur.current += (target - cur.current) * Math.min(1, dt * 2);
    if (ref.current) ref.current.rotation.y += dt * cur.current;
  });
  return (
    <group ref={ref} position={p}>
      {children}
    </group>
  );
}

/** Fan rotor: hub + blades, lying flat. */
export function Rotor({ r = 0.5, blades = 5, color = "#3f4650" }: { r?: number; blades?: number; color?: string }) {
  return (
    <group>
      <Cyl r={r * 0.18} h={0.08} c={color} shadow={false} />
      {Array.from({ length: blades }, (_, i) => (
        <group key={i} rotation={[0, (i / blades) * Math.PI * 2, 0]}>
          <Box p={[r * 0.55, 0, 0]} s={[r * 0.8, 0.02, r * 0.26]} rot={[0.35, 0, 0]} c={color} shadow={false} />
        </group>
      ))}
    </group>
  );
}

export function useCanvasTexture(
  draw: (g: CanvasRenderingContext2D, size: number) => void,
  repeat: [number, number] = [1, 1],
  size = 128,
) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d")!;
    draw(g, size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // draw/repeat are static per call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);
}
