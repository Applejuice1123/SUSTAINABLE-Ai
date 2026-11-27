"use client";
import { Cpu, Droplets, Factory, Fan, LayoutGrid, Recycle, RotateCcw, Zap, type LucideIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { TopicPanel } from "./Panel";
import type { Insets } from "./Scene";
import { getView, TOPIC_META, ZONE_TOPIC, type EnergySub, type TopicId, type ZoneId } from "./store";

const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center text-sm text-stone-500">Building the data center…</div>
  ),
});

const ORDER: { id: TopicId; icon: LucideIcon; hint: string }[] = [
  { id: "overview", icon: LayoutGrid, hint: "Whole facility" },
  { id: "energy", icon: Cpu, hint: "Training & inference" },
  { id: "water", icon: Droplets, hint: "Cooling towers" },
  { id: "cooling", icon: Fan, hint: "Air handlers & heat" },
  { id: "power", icon: Zap, hint: "Grid to GPU" },
  { id: "carbon", icon: Factory, hint: "Grid mix & backup" },
  { id: "hardware", icon: Recycle, hint: "Retired hardware" },
];

function useIsMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(max-width: 900px)");
    const f = () => setM(q.matches);
    f();
    q.addEventListener("change", f);
    return () => q.removeEventListener("change", f);
  }, []);
  return m;
}

export default function Explorer() {
  const [topic, setTopic] = useState<TopicId>("overview");
  const [sub, setSub] = useState<EnergySub>("training");
  const [resetKey, setResetKey] = useState(0);
  const [vh, setVh] = useState(800);
  const mobile = useIsMobile();

  useEffect(() => {
    const f = () => setVh(window.innerHeight);
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  const view = useMemo(() => getView(topic, sub), [topic, sub]);
  const color = TOPIC_META[topic].color;
  const insets: Insets = useMemo(
    () =>
      mobile
        ? { left: 0, right: 0, top: 120, bottom: Math.round(vh * 0.42) }
        : { left: 230, right: 450, top: 70, bottom: 30 },
    [mobile, vh],
  );

  const onSelect = useCallback((z: ZoneId) => {
    const t = ZONE_TOPIC[z];
    setTopic(t.topic);
    if (t.sub) setSub(t.sub);
  }, []);
  const onMiss = useCallback(() => {}, []);

  const pick = (id: TopicId) => {
    if (id === topic) setResetKey((k) => k + 1);
    setTopic(id);
  };

  return (
    <div className="dc-stage relative h-[calc(100dvh-3.5rem)] w-full overflow-hidden">
      <div className="absolute inset-0">
        <Scene topic={topic} view={view} color={color} insets={insets} resetKey={resetKey} onSelect={onSelect} onMiss={onMiss} />
      </div>

      {/* title */}
      <div className="pointer-events-none absolute left-4 top-4 md:left-6 md:top-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-500">Sustainable AI</p>
        <h1 className="text-xl font-semibold tracking-tight text-stone-800 md:text-2xl">Inside an AI data center</h1>
      </div>

      {/* topic rail */}
      <nav
        aria-label="Topics"
        className={
          mobile
            ? "absolute left-0 right-0 top-[68px] flex gap-2 overflow-x-auto px-4 pb-2"
            : "absolute left-6 top-1/2 flex w-[196px] -translate-y-1/2 flex-col gap-1.5"
        }
      >
        {ORDER.map(({ id, icon: Icon, hint }) => {
          const m = TOPIC_META[id];
          const on = topic === id;
          return (
            <button
              key={id}
              onClick={() => pick(id)}
              aria-pressed={on}
              className={`group flex shrink-0 items-center gap-3 rounded-xl border px-3 py-2 text-left backdrop-blur transition-all duration-200 ${
                on
                  ? "border-transparent bg-white shadow-lg shadow-stone-900/10"
                  : "border-white/50 bg-white/45 hover:bg-white/75"
              }`}
              style={on ? { boxShadow: `0 0 0 2px ${m.color}, 0 10px 24px -10px rgba(0,0,0,.25)` } : undefined}
            >
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors"
                style={{ background: on ? m.color : `${m.color}22`, color: on ? "#fff" : m.color }}
              >
                <Icon size={17} strokeWidth={2.2} />
              </span>
              <span className="leading-tight">
                <span className="block text-[14px] font-semibold text-stone-800">{m.label}</span>
                {!mobile && <span className="block text-[11.5px] text-stone-500">{hint}</span>}
              </span>
            </button>
          );
        })}
      </nav>

      {/* info panel */}
      <aside
        className={
          mobile
            ? "dc-panel absolute inset-x-0 bottom-0 max-h-[42dvh] overflow-y-auto rounded-t-2xl border-t border-white/60 bg-[#f7f5f1]/95 p-5 shadow-2xl backdrop-blur"
            : "dc-panel absolute bottom-4 right-4 top-4 w-[420px] overflow-y-auto rounded-2xl border border-white/60 bg-[#f7f5f1]/92 p-6 shadow-2xl shadow-stone-900/15 backdrop-blur"
        }
      >
        <TopicPanel topic={topic} sub={sub} setSub={setSub} color={color} />
      </aside>

      {/* hint + reset */}
      {!mobile && (
        <div className="absolute bottom-5 left-6 flex items-center gap-3 text-[12px] text-stone-500">
          <button
            onClick={() => setResetKey((k) => k + 1)}
            className="flex items-center gap-1.5 rounded-lg border border-white/50 bg-white/50 px-2.5 py-1.5 font-medium text-stone-600 backdrop-blur hover:bg-white/80"
          >
            <RotateCcw size={13} /> Reset view
          </button>
          <span>Click any part · drag to rotate · scroll to zoom</span>
        </div>
      )}
    </div>
  );
}
