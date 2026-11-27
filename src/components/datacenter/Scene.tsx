"use client";
import { CameraControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Model } from "./Model";
import { ActiveCtx, SceneCtx, type SceneStore, type TopicId, type View, type ZoneId } from "./store";

export type Insets = { left: number; right: number; top: number; bottom: number };

const DIR = new THREE.Vector3(1, 0.92, 1).normalize();
const RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const SCREEN_UP = new THREE.Vector3(0, 1, 0).sub(DIR.clone().multiplyScalar(DIR.y)).normalize();

function Rig({ view, insets, resetKey }: { view: View; insets: Insets; resetKey: number }) {
  const controls = useRef<CameraControls>(null);
  const size = useThree((s) => s.size);
  const first = useRef(true);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const availW = Math.max(200, size.width - insets.left - insets.right);
    const availH = Math.max(200, size.height - insets.top - insets.bottom);
    const base = Math.min(availW / 22.5, availH / 15.5);
    const zoom = base * view.zoom;
    // shift the look-at point so the focus lands in the centre of the visible (un-covered) area
    const dx = (insets.left - insets.right) / 2;
    const dy = (insets.bottom - insets.top) / 2;
    const target = new THREE.Vector3(...view.focus)
      .addScaledVector(RIGHT, -dx / zoom)
      .addScaledVector(SCREEN_UP, -dy / zoom);
    const pos = target.clone().addScaledVector(DIR, 60);
    const animate = !first.current;
    first.current = false;
    c.setLookAt(pos.x, pos.y, pos.z, target.x, target.y, target.z, animate);
    c.zoomTo(zoom, animate);
  }, [view, insets.left, insets.right, insets.top, insets.bottom, size.width, size.height, resetKey]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      smoothTime={0.55}
      minZoom={8}
      maxZoom={260}
      minPolarAngle={0.45}
      maxPolarAngle={1.3}
      minAzimuthAngle={Math.PI / 4 - 1.0}
      maxAzimuthAngle={Math.PI / 4 + 1.0}
    />
  );
}

function Lights() {
  return (
    <>
      <hemisphereLight args={["#fffaf0", "#b6ab98", 1.1]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[9, 22, 14]}
        intensity={2.3}
        color="#fff6e8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-17}
        shadow-camera-right={17}
        shadow-camera-top={17}
        shadow-camera-bottom={-17}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-12, 8, 6]} intensity={0.35} color="#dfe8ff" />
      {/* ground that catches the platform's shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.71, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <shadowMaterial opacity={0.18} />
      </mesh>
    </>
  );
}

export default function Scene({
  topic,
  view,
  color,
  insets,
  resetKey,
  onSelect,
  onMiss,
}: {
  topic: TopicId;
  view: View;
  color: string;
  insets: Insets;
  resetKey: number;
  onSelect: (z: ZoneId) => void;
  onMiss: () => void;
}) {
  const store = useRef<SceneStore>({ topic, active: null, color: new THREE.Color(color), onSelect });
  const activeSet = useMemo(() => (view.zones ? new Set(view.zones) : null), [view]);

  useLayoutEffect(() => {
    store.current.topic = topic;
    store.current.active = activeSet;
    store.current.color.set(color);
    store.current.onSelect = onSelect;
  }, [topic, activeSet, color, onSelect]);

  return (
    <Canvas
      shadows="percentage"
      orthographic
      camera={{ position: [40, 37, 40], zoom: 30, near: 0.1, far: 400 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={(e) => {
        if (e.type === "click") onMiss();
      }}
    >
      <SceneCtx.Provider value={store}>
        <ActiveCtx.Provider value={activeSet}>
          <Rig view={view} insets={insets} resetKey={resetKey} />
          <Lights />
          <Model />
        </ActiveCtx.Provider>
      </SceneCtx.Provider>
    </Canvas>
  );
}
