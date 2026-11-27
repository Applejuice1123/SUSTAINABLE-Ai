import { createContext, type RefObject } from "react";
import * as THREE from "three";

export type TopicId =
  | "overview"
  | "energy"
  | "water"
  | "cooling"
  | "power"
  | "carbon"
  | "hardware";

export type EnergySub = "training" | "inference";

export type ZoneId =
  | "training"
  | "inference"
  | "network"
  | "aisles"
  | "crah"
  | "chillers"
  | "towers"
  | "tank"
  | "pipes"
  | "ups"
  | "busway"
  | "substation"
  | "generators"
  | "solar"
  | "dock";

/** Mutable per-frame state the 3D scene reads without re-rendering. */
export type SceneStore = {
  topic: TopicId;
  active: Set<ZoneId> | null;
  color: THREE.Color;
  onSelect: (zone: ZoneId) => void;
};

export const SceneCtx = createContext<RefObject<SceneStore>>(null!);
/** Active zone set, as React state, so labels can mount/unmount. */
export const ActiveCtx = createContext<Set<ZoneId> | null>(null);

export type V3 = [number, number, number];

export type View = {
  zones: ZoneId[] | null;
  focus: V3;
  zoom: number;
};

export const TOPIC_META: Record<
  TopicId,
  { label: string; num: string; color: string; zones: ZoneId[] | null; focus: V3; zoom: number }
> = {
  overview: { num: "00", label: "Overview", color: "#64748b", zones: null, focus: [0, 0.6, 0], zoom: 1 },
  energy: {
    num: "01",
    label: "Energy",
    color: "#f59e0b",
    zones: ["training", "inference", "network"],
    focus: [-5.2, 1.2, -0.6],
    zoom: 1.55,
  },
  water: {
    num: "02",
    label: "Water",
    color: "#2b8ce6",
    zones: ["towers", "chillers", "tank", "pipes"],
    focus: [5.6, 1.6, -3.6],
    zoom: 1.9,
  },
  cooling: {
    num: "03",
    label: "Cooling",
    color: "#14b8a6",
    zones: ["crah", "aisles", "pipes"],
    focus: [-5.4, 1.6, -4.8],
    zoom: 1.9,
  },
  power: {
    num: "04",
    label: "Power",
    color: "#eab308",
    zones: ["substation", "ups", "busway"],
    focus: [3.6, 1.2, -1.6],
    zoom: 1.5,
  },
  carbon: {
    num: "05",
    label: "Carbon",
    color: "#ef6b4a",
    zones: ["generators", "solar", "substation"],
    focus: [6.8, 1.2, 3.6],
    zoom: 2.0,
  },
  hardware: {
    num: "06",
    label: "E-waste",
    color: "#a855f7",
    zones: ["dock"],
    focus: [1.3, 0.8, 4.8],
    zoom: 2.7,
  },
};

export const ENERGY_VIEWS: Record<EnergySub, View> = {
  training: { zones: ["training"], focus: [-6.0, 1.2, -3.6], zoom: 2.2 },
  inference: { zones: ["inference", "network"], focus: [-5.2, 1.2, 2.8], zoom: 2.0 },
};

export function getView(topic: TopicId, sub: EnergySub): View {
  if (topic === "energy") return ENERGY_VIEWS[sub];
  const m = TOPIC_META[topic];
  return { zones: m.zones, focus: m.focus, zoom: m.zoom };
}

/** Which topic opens when a part of the model is clicked. */
export const ZONE_TOPIC: Record<ZoneId, { topic: TopicId; sub?: EnergySub }> = {
  training: { topic: "energy", sub: "training" },
  inference: { topic: "energy", sub: "inference" },
  network: { topic: "energy", sub: "inference" },
  aisles: { topic: "cooling" },
  crah: { topic: "cooling" },
  chillers: { topic: "water" },
  towers: { topic: "water" },
  tank: { topic: "water" },
  pipes: { topic: "water" },
  ups: { topic: "power" },
  busway: { topic: "power" },
  substation: { topic: "power" },
  generators: { topic: "carbon" },
  solar: { topic: "carbon" },
  dock: { topic: "hardware" },
};
