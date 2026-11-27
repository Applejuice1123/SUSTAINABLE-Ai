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
    <div className="absolute inset-0 grid place-items-center text-[14px] text-[var(--ink-3)]">Building the model</div>
  ),
});

const ORDER: { id: TopicId; icon: LucideIcon; hint: string }[] = [
  { id: "overview", icon: LayoutGrid, hint: "The whole facility" },
  { id: "energy", icon: Cpu, hint: "Training and prompts" },
  { id: "water", icon: Droplets, hint: "Cooling towers" },
  { id: "cooling", icon: Fan, hint: "Air handlers and heat" },
  { id: "power", icon: Zap, hint: "Grid to chip" },
  { id: "carbon", icon: Factory, hint: "Grid mix and backup" },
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
        ? { left: 0, right: 0, top: 128, bottom: Math.round(vh * 0.44) }
        : { left: 280, right: 464, top: 80, bottom: 48 },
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

      <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-1 rounded-[12px] bg-[var(--page)]/85 px-4 py-3 backdrop-blur md:left-6 md:top-4">
        <h1 className="text-[22px] font-medium leading-[1.2] text-[var(--ink-1)] md:text-[28px]">Inside an AI data center</h1>
        <p className="hidden text-[14px] text-[var(--ink-2)] md:block">Where AI&rsquo;s electricity, water, carbon and e-waste go</p>
      </div>

      <nav
        aria-label="Topics"
        className={
          mobile
            ? "absolute inset-x-0 top-[76px] flex gap-2 overflow-x-auto px-4 pb-2"
            : "absolute left-8 top-1/2 flex w-[232px] -translate-y-1/2 flex-col gap-1 rounded-[16px] border border-[var(--line)] bg-[var(--card)]/90 p-2 shadow-[0_8px_24px_rgba(0,0,0,0.06)] backdrop-blur"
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
              className={`dc-focus group flex shrink-0 items-center gap-3 rounded-[8px] text-left transition-[background-color,box-shadow] duration-150 active:scale-[0.98] ${
                mobile ? "h-9 border border-[var(--line)] bg-[var(--card)] px-3" : "h-12 px-2"
              } ${on ? "bg-[var(--raised)] shadow-[inset_0_0_0_1px_var(--line)]" : "hover:bg-[var(--raised)]/60"}`}
            >
              <Icon size={16} strokeWidth={1.5} className={`shrink-0 ${on ? "text-[var(--ink-1)]" : "text-[var(--ink-3)]"}`} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={`text-[14px] leading-[20px] ${on ? "font-medium text-[var(--ink-1)]" : "text-[var(--ink-2)]"}`}>{m.label}</span>
                {!mobile && <span className="truncate text-[12px] leading-[16px] text-[var(--ink-3)]">{hint}</span>}
              </span>
              {!mobile && (
                <span className="dc-num" style={on ? { background: m.color } : undefined} data-off={!on || undefined}>
                  {m.num}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <aside
        className={
          mobile
            ? "dc-panel absolute inset-x-0 bottom-0 max-h-[44dvh] overflow-y-auto rounded-t-[16px] border-t border-[var(--line)] bg-[var(--page)] p-5 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]"
            : "dc-panel absolute bottom-4 right-4 top-4 w-[432px] overflow-y-auto rounded-[16px] border border-[var(--line)] bg-[var(--page)] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
        }
      >
        <TopicPanel topic={topic} sub={sub} setSub={setSub} />
      </aside>

      {!mobile && (
        <div className="absolute bottom-6 left-8 flex items-center gap-3 text-[12px] text-[var(--ink-3)]">
          <button
            onClick={() => setResetKey((k) => k + 1)}
            className="dc-focus flex h-8 items-center gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--card)] px-3 text-[13px] text-[var(--ink-2)] transition-colors duration-150 hover:text-[var(--ink-1)] active:scale-[0.98]"
          >
            <RotateCcw size={14} strokeWidth={1.5} /> Reset view
          </button>
          <span>Click any part, drag to rotate, scroll to zoom</span>
        </div>
      )}
    </div>
  );
}
