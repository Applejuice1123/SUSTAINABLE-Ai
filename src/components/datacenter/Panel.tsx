"use client";
import { useState } from "react";
import { CONTENT, type Breakdown, type Content } from "./content";
import type { EnergySub, TopicId } from "./store";

const nf = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

export function TopicPanel({
  topic,
  sub,
  setSub,
  color,
}: {
  topic: TopicId;
  sub: EnergySub;
  setSub: (s: EnergySub) => void;
  color: string;
}) {
  const key = topic === "energy" ? sub : topic;
  const c: Content = CONTENT[key];
  return (
    <div key={key} className="animate-in fade-in slide-in-from-bottom-2 duration-500 flex flex-col gap-5">
      <div>
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color }}>
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
          {c.kicker}
        </div>
        <h2 className="mt-2 text-[22px] font-semibold leading-tight text-stone-900 text-balance">{c.title}</h2>
      </div>

      {topic === "energy" && (
        <div className="grid grid-cols-2 rounded-xl bg-stone-200/70 p-1 text-sm font-medium" role="tablist">
          {(["training", "inference"] as const).map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={sub === s}
              onClick={() => setSub(s)}
              className={`rounded-lg px-3 py-1.5 capitalize transition ${
                sub === s ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              <span
                className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                style={{ background: s === "training" ? "#8b5cf6" : "#22d3ee" }}
              />
              {s}
            </button>
          ))}
        </div>
      )}

      <p className="text-[14.5px] leading-relaxed text-stone-600">{c.lede}</p>

      <div className="grid grid-cols-2 gap-2.5">
        {c.stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-stone-200 bg-white/70 p-3">
            <div className="text-xl font-semibold tabular-nums tracking-tight text-stone-900">{s.value}</div>
            <div className="mt-1 text-[12px] font-medium leading-snug text-stone-700">{s.label}</div>
            {s.note && <div className="mt-1 text-[11px] leading-snug text-stone-500">{s.note}</div>}
          </div>
        ))}
      </div>

      {c.breakdown && <BreakdownBar b={c.breakdown} />}
      {c.widget === "pue" && <PueCalc />}
      {c.widget === "query" && <QueryCalc />}

      {c.body.map((b, i) => (
        <div key={i}>
          {b.h && <h3 className="text-sm font-semibold text-stone-900">{b.h}</h3>}
          <p className="mt-1 text-[13.5px] leading-relaxed text-stone-600">{b.p}</p>
        </div>
      ))}

      {c.better && (
        <div className="rounded-xl bg-emerald-50/80 p-3.5 ring-1 ring-emerald-200/70">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-emerald-800">How it gets better</h3>
          <ul className="mt-2 space-y-1.5 text-[13px] leading-snug text-emerald-950/80">
            {c.better.map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-emerald-600" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-t border-stone-200 pt-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Sources</h3>
        <ul className="mt-1.5 space-y-1 text-[11.5px] leading-snug text-stone-500">
          {c.sources.map((s) => (
            <li key={s.label}>
              {s.url ? (
                <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-stone-300 underline-offset-2 hover:text-stone-800">
                  {s.label}
                </a>
              ) : (
                s.label
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-stone-400">Figures are published estimates and vary by facility, model and year.</p>
      </div>
    </div>
  );
}

function BreakdownBar({ b }: { b: Breakdown }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-stone-900">{b.title}</h3>
      <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-stone-200">
        {b.parts.map((p) => (
          <div key={p.label} style={{ width: `${p.pct}%`, background: p.color }} title={`${p.label}: ${p.pct}%`} />
        ))}
      </div>
      <ul className="mt-2 grid grid-cols-1 gap-1 text-[12px] text-stone-600">
        {b.parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: p.color }} />
            <span className="flex-1">{p.label}</span>
            <span className="tabular-nums font-medium text-stone-800">{p.pct}%</span>
          </li>
        ))}
      </ul>
      {b.caption && <p className="mt-1.5 text-[11px] text-stone-400">{b.caption}</p>}
    </div>
  );
}

function Slider({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <div className="flex justify-between text-[12px] text-stone-600">
        <span>{label}</span>
        <span className="font-semibold tabular-nums text-stone-900">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="dc-range mt-1 w-full"
      />
    </label>
  );
}

function Out({ v, l }: { v: string; l: string }) {
  return (
    <div className="rounded-lg bg-white/80 px-2.5 py-2">
      <div className="text-[15px] font-semibold tabular-nums text-stone-900">{v}</div>
      <div className="text-[11px] leading-tight text-stone-500">{l}</div>
    </div>
  );
}

const HOME_KWH = 10800;
const GRID_KG = 0.37;

function PueCalc() {
  const [it, setIt] = useState(100);
  const [pue, setPue] = useState(1.56);
  const total = it * pue;
  const gwh = (total * 8760) / 1000;
  const homes = (gwh * 1e6) / HOME_KWH;
  const co2 = (gwh * 1e6 * GRID_KG) / 1000; // tonnes
  return (
    <div className="rounded-xl bg-amber-50/80 p-3.5 ring-1 ring-amber-200/70">
      <h3 className="text-[12px] font-semibold uppercase tracking-wider text-amber-900">Try it: size a facility</h3>
      <div className="mt-3 space-y-3">
        <Slider label="IT load (servers + GPUs)" value={it} display={`${it} MW`} min={5} max={1000} step={5} onChange={setIt} />
        <Slider label="PUE (efficiency)" value={pue} display={pue.toFixed(2)} min={1.05} max={2.0} step={0.01} onChange={setPue} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Out v={`${nf(total, 0)} MW`} l={`total draw (${nf(total - it, 0)} MW overhead)`} />
        <Out v={`${nf(gwh, 0)} GWh`} l="per year, running flat out" />
        <Out v={nf(homes, 0)} l="US homes' worth of electricity" />
        <Out v={`${nf(co2 / 1000, 0)}k t`} l="CO₂/yr on an average US grid" />
      </div>
      <p className="mt-2 text-[11px] text-amber-900/60">Assumes 100% utilisation, ~10,800 kWh per home and 0.37 kg CO₂/kWh.</p>
    </div>
  );
}

function QueryCalc() {
  const [exp, setExp] = useState(9.4); // 10^9.4 ≈ 2.5B prompts/day
  const [wh, setWh] = useState(0.3);
  const prompts = Math.pow(10, exp);
  const mwhDay = (prompts * wh) / 1e6;
  const gwhYear = (mwhDay * 365) / 1000;
  const homes = (gwhYear * 1e6) / HOME_KWH;
  const fmtPrompts = prompts >= 1e9 ? `${(prompts / 1e9).toFixed(1)}B` : `${nf(prompts / 1e6, 0)}M`;
  return (
    <div className="rounded-xl bg-cyan-50/80 p-3.5 ring-1 ring-cyan-200/70">
      <h3 className="text-[12px] font-semibold uppercase tracking-wider text-cyan-900">Try it: tiny × billions</h3>
      <div className="mt-3 space-y-3">
        <Slider label="Prompts per day" value={exp} display={fmtPrompts} min={6} max={10} step={0.05} onChange={setExp} />
        <Slider label="Energy per prompt" value={wh} display={`${wh.toFixed(2)} Wh`} min={0.1} max={10} step={0.05} onChange={setWh} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Out v={`${nf(mwhDay, 0)} MWh`} l="per day" />
        <Out v={`${nf(gwhYear, 1)} GWh`} l="per year" />
        <Out v={nf(homes, 0)} l="US homes" />
      </div>
      <p className="mt-2 text-[11px] text-cyan-900/60">Short text replies are ~0.2–0.3 Wh; long reasoning, images or video can cost many times more.</p>
    </div>
  );
}
