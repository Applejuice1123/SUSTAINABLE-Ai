"use client";
import { useState } from "react";
import { CONTENT, UNIT_LADDER, type Breakdown, type Content, type Stat } from "./content";
import { TOPIC_META, type EnergySub, type TopicId } from "./store";

const nf = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

export function TopicPanel({
  topic,
  sub,
  setSub,
}: {
  topic: TopicId;
  sub: EnergySub;
  setSub: (s: EnergySub) => void;
}) {
  const key = topic === "energy" ? sub : topic;
  const c: Content = CONTENT[key];
  const meta = TOPIC_META[topic];
  const [lead, ...rest] = c.stats;

  return (
    <div key={key} className="dc-enter flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-[13px] text-[var(--ink-3)]">
          <span className="dc-num" style={{ background: meta.color }}>
            {meta.num}
          </span>
          {c.area}
        </p>
        <h2 className="text-[24px] font-medium leading-[1.2] text-[var(--ink-1)] text-balance">{c.title}</h2>
      </header>

      {topic === "energy" && (
        <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-[var(--raised)] p-1 text-[14px]" role="tablist">
          {(
            [
              ["training", "Training models"],
              ["inference", "Answering prompts"],
            ] as const
          ).map(([s, label]) => (
            <button
              key={s}
              role="tab"
              aria-selected={sub === s}
              onClick={() => setSub(s)}
              className={`dc-focus h-8 rounded-[6px] px-3 font-medium transition-[background-color,color,box-shadow] duration-150 ${
                sub === s
                  ? "bg-[var(--card)] text-[var(--ink-1)] shadow-[0_1px_2px_rgba(0,0,0,0.06),0_0_0_1px_var(--line)]"
                  : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <p className="text-[15px] leading-[22px] text-[var(--ink-2)]">{c.lede}</p>

      <section className="rounded-[12px] border border-[var(--line)] bg-[var(--card)]">
        <LeadStat s={lead} />
        <ul>
          {rest.map((s) => (
            <StatRow key={s.label} s={s} />
          ))}
        </ul>
      </section>

      {c.units && <UnitLadder />}
      {c.breakdown && <BreakdownBar b={c.breakdown} />}
      {c.widget === "efficiency" && <EfficiencyCalc />}
      {c.widget === "prompts" && <PromptCalc />}

      {c.body.map((b, i) => (
        <section key={i} className="flex flex-col gap-1">
          {b.h && <h3 className="text-[15px] font-medium text-[var(--ink-1)]">{b.h}</h3>}
          <p className="text-[14px] leading-[22px] text-[var(--ink-2)]">{b.p}</p>
        </section>
      ))}

      {c.better && (
        <section className="flex flex-col gap-2 border-t border-[var(--line)] pt-4">
          <h3 className="text-[15px] font-medium text-[var(--ink-1)]">How it gets better</h3>
          <ul className="flex flex-col gap-2 text-[14px] leading-[20px] text-[var(--ink-2)]">
            {c.better.map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-[var(--ink-3)]" />
                {t}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-2 border-t border-[var(--line)] pt-4">
        <h3 className="text-[13px] font-medium text-[var(--ink-2)]">Sources</h3>
        <ul className="flex flex-col gap-1 text-[12px] leading-[16px] text-[var(--ink-3)]">
          {c.sources.map((s) => (
            <li key={s.label}>
              {s.url ? (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="dc-focus underline decoration-[var(--line-strong)] underline-offset-2 transition-colors duration-150 hover:text-[var(--ink-1)]"
                >
                  {s.label}
                </a>
              ) : (
                s.label
              )}
            </li>
          ))}
        </ul>
        <p className="text-[12px] leading-[16px] text-[var(--ink-3)]">
          Figures are published estimates and vary by facility, model and year
        </p>
      </section>
    </div>
  );
}

function LeadStat({ s }: { s: Stat }) {
  return (
    <div className="flex flex-col gap-2 p-5">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-[32px] font-medium leading-none text-[var(--accent-ink)] tabular-nums">
          {s.value}
        </span>
        <span className="text-[15px] text-[var(--ink-2)]">{s.unit}</span>
      </p>
      <p className="text-[14px] leading-[20px] text-[var(--ink-1)]">{s.label}</p>
      {s.note && <p className="text-[13px] leading-[20px] text-[var(--ink-3)]">{s.note}</p>}
    </div>
  );
}

function StatRow({ s }: { s: Stat }) {
  return (
    <li className="flex flex-col gap-1 border-t border-[var(--line)] px-5 py-4">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-[22px] font-medium leading-none text-[var(--ink-1)] tabular-nums">{s.value}</span>
        <span className="text-[14px] text-[var(--ink-2)]">{s.unit}</span>
      </p>
      <p className="text-[14px] leading-[20px] text-[var(--ink-1)]">{s.label}</p>
      {s.note && <p className="text-[13px] leading-[20px] text-[var(--ink-3)]">{s.note}</p>}
    </li>
  );
}

function UnitLadder() {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[15px] font-medium text-[var(--ink-1)]">How big is a terawatt-hour?</h3>
      <ul className="rounded-[12px] border border-[var(--line)] bg-[var(--card)]">
        {UNIT_LADDER.map((u, i) => (
          <li
            key={u.unit}
            className={`grid grid-cols-[136px_1fr] gap-3 px-4 py-3 text-[13px] leading-[20px] ${i ? "border-t border-[var(--line)]" : ""}`}
          >
            <span className="font-medium text-[var(--ink-1)]">{u.unit}</span>
            <span className="text-[var(--ink-2)]">{u.is}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BreakdownBar({ b }: { b: Breakdown }) {
  const shade = (i: number) => (i === b.lead ? "var(--accent)" : ["#8a8175", "#b3aa9d", "#d3ccc1", "#e4ded4"][i % 4]);
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-[15px] font-medium text-[var(--ink-1)]">{b.title}</h3>
      <div className="flex h-3 gap-[2px] overflow-hidden rounded-[4px]">
        {b.parts.map((p, i) => (
          <div key={p.label} style={{ width: `${p.pct}%`, background: shade(i) }} title={`${p.label}: ${p.pct}%`} />
        ))}
      </div>
      <ul className="flex flex-col gap-1 text-[13px] leading-[20px] text-[var(--ink-2)]">
        {b.parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: shade(i) }} />
            <span className={`flex-1 ${i === b.lead ? "text-[var(--ink-1)]" : ""}`}>{p.label}</span>
            <span className="font-mono text-[12px] tabular-nums text-[var(--ink-1)]">{p.pct}%</span>
          </li>
        ))}
      </ul>
      {b.caption && <p className="text-[12px] leading-[16px] text-[var(--ink-3)]">{b.caption}</p>}
    </section>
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
    <label className="flex flex-col gap-1">
      <span className="flex justify-between text-[13px] text-[var(--ink-2)]">
        <span>{label}</span>
        <span className="font-mono text-[12px] tabular-nums text-[var(--ink-1)]">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="dc-range dc-focus w-full"
      />
    </label>
  );
}

function Out({ v, l }: { v: string; l: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-[8px] bg-[var(--raised)] px-3 py-2">
      <span className="text-[15px] font-medium tabular-nums text-[var(--ink-1)]">{v}</span>
      <span className="text-[12px] leading-[16px] text-[var(--ink-3)]">{l}</span>
    </div>
  );
}

const HOME_KWH = 10400;
const GRID_KG = 0.36;

function Calc({ title, children, note }: { title: string; children: React.ReactNode; note: string }) {
  return (
    <section className="flex flex-col gap-4 rounded-[12px] border border-[var(--line)] bg-[var(--card)] p-5">
      <h3 className="text-[15px] font-medium text-[var(--ink-1)]">{title}</h3>
      {children}
      <p className="text-[12px] leading-[16px] text-[var(--ink-3)]">{note}</p>
    </section>
  );
}

function EfficiencyCalc() {
  const [it, setIt] = useState(100);
  const [ratio, setRatio] = useState(1.52);
  const total = it * ratio;
  const gwh = (total * 8760) / 1000;
  const homes = (gwh * 1e6) / HOME_KWH;
  const tonnes = (gwh * 1e6 * GRID_KG) / 1000;
  return (
    <Calc
      title="Try it: size a data center"
      note="Assumes the computers run flat out all year, an average US home uses 10,400 kilowatt-hours a year, and the grid releases 0.36 kilograms of carbon dioxide per kilowatt-hour"
    >
      <div className="flex flex-col gap-3">
        <Slider label="Power the computers draw" value={it} display={`${it} megawatts`} min={5} max={1000} step={5} onChange={setIt} />
        <Slider label="Efficiency ratio (1.00 = no overhead)" value={ratio} display={ratio.toFixed(2)} min={1.05} max={2} step={0.01} onChange={setRatio} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Out v={`${nf(total)} megawatts`} l={`Total draw, of which ${nf(total - it)} is overhead`} />
        <Out v={`${nf(gwh)} gigawatt-hours`} l="Electricity per year" />
        <Out v={nf(homes)} l="US homes' worth of electricity" />
        <Out v={`${nf(tonnes)} tonnes`} l="Carbon dioxide per year on an average US grid" />
      </div>
    </Calc>
  );
}

function PromptCalc() {
  const [exp, setExp] = useState(9.4); // 10^9.4 ≈ 2.5 billion prompts a day
  const [wh, setWh] = useState(0.34);
  const prompts = Math.pow(10, exp);
  const mwhDay = (prompts * wh) / 1e6;
  const gwhYear = (mwhDay * 365) / 1000;
  const homes = (gwhYear * 1e6) / HOME_KWH;
  const fmtPrompts = prompts >= 1e9 ? `${(prompts / 1e9).toFixed(1)} billion` : `${nf(prompts / 1e6)} million`;
  return (
    <Calc
      title="Try it: a tiny cost, billions of times"
      note="Short text replies use about 0.24 to 0.34 watt-hours. Long reasoning, images or video can use many times more."
    >
      <div className="flex flex-col gap-3">
        <Slider label="Prompts per day" value={exp} display={fmtPrompts} min={6} max={10} step={0.05} onChange={setExp} />
        <Slider label="Energy per prompt" value={wh} display={`${wh.toFixed(2)} watt-hours`} min={0.1} max={10} step={0.05} onChange={setWh} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Out v={`${nf(mwhDay)} megawatt-hours`} l="Electricity per day" />
        <Out v={`${nf(gwhYear, 1)} gigawatt-hours`} l="Electricity per year" />
        <Out v={nf(homes)} l="US homes' worth of electricity in a year" />
        <Out v={`${nf(prompts * 365 / 1e9, 0)} billion`} l="Prompts per year" />
      </div>
    </Calc>
  );
}
