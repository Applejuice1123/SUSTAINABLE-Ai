"use client";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// A GPT-3-sized model (175 billion parameters) does about 2 operations per parameter per token
const OPERATIONS_PER_TOKEN = 364_000_000_000;
// Energy per floating-point operation on modern AI hardware, in joules
const JOULES_PER_OPERATION = 0.03e-9;
// 1 watt-hour = 3,600 joules
const JOULES_PER_WATT_HOUR = 3_600;
// A typical LED bulb
const LED_WATTS = 10;

function estimateTokens(text: string) {
  if (!text.trim()) return 0;
  const words = text.trim().split(/\s+/);
  return Math.max(1, Math.round(words.length * 1.3));
}

/** Tweens to a new value when it changes. */
function useTween(value: number, ms = 300) {
  const [display, setDisplay] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    let frame = 0;
    let t0 = 0;
    const step = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / ms, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = start + (value - start) * eased;
      setDisplay(v);
      from.current = v;
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, ms]);
  return display;
}

const fmt = (n: number, d: number) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export default function CalculatorPage() {
  const [sentence, setSentence] = useState("");
  const tokens = estimateTokens(sentence);
  const joules = tokens * OPERATIONS_PER_TOKEN * JOULES_PER_OPERATION;
  const wattHours = joules / JOULES_PER_WATT_HOUR;
  const ledSeconds = joules / LED_WATTS;
  const billionMwh = (wattHours * 1e9) / 1e6;

  const tTokens = useTween(tokens);
  const tWh = useTween(wattHours);
  const tLed = useTween(ledSeconds);

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] bg-[var(--page)]">
      <main className="mx-auto grid w-full max-w-[1120px] grid-cols-1 gap-8 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1fr_400px] lg:items-start lg:gap-12">
        <section className="flex flex-col gap-6">
          <header className="flex flex-col gap-3">
            <h1 className="text-[32px] font-medium leading-[1.15] text-[var(--ink-1)] sm:text-[36px]">
              How much energy does one prompt take?
            </h1>
            <p className="max-w-[560px] text-[17px] leading-[26px] text-[var(--ink-2)]">
              Type a sentence to estimate the energy a model the size of GPT-3, with 175 billion parameters, uses to read it
            </p>
          </header>

          <label className="flex flex-col gap-2">
            <span className="text-[14px] font-medium text-[var(--ink-1)]">Your sentence</span>
            <textarea
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              placeholder="Explain how data centers are cooled"
              rows={5}
              className="dc-focus w-full resize-y rounded-[10px] border border-[var(--line-strong)] bg-[var(--card)] px-4 py-3 text-[15px] leading-[22px] text-[var(--ink-1)] placeholder:text-[var(--ink-3)] transition-colors duration-150 focus:border-[var(--ink-3)] focus:outline-none"
            />
          </label>

          <details className="group rounded-[12px] border border-[var(--line)] bg-[var(--card)]">
            <summary className="dc-focus flex h-12 cursor-pointer list-none items-center justify-between rounded-[12px] px-4 text-[14px] font-medium text-[var(--ink-1)]">
              How this is calculated
              <ChevronDown size={16} strokeWidth={1.5} className="text-[var(--ink-3)] transition-transform duration-150 group-open:rotate-180" />
            </summary>
            <div className="flex flex-col gap-3 border-t border-[var(--line)] px-4 py-4 text-[14px] leading-[22px] text-[var(--ink-2)]">
              <p className="rounded-[8px] bg-[var(--raised)] px-3 py-2 font-mono text-[12px] leading-[18px] text-[var(--ink-1)]">
                energy in watt-hours = tokens × operations per token × joules per operation ÷ 3,600
              </p>
              <ul className="flex flex-col gap-1">
                <li>
                  <span className="text-[var(--ink-1)]">Tokens</span> are the word pieces a model reads. We estimate about
                  1.3 per word
                </li>
                <li>
                  <span className="text-[var(--ink-1)]">Operations per token</span>: about 364 billion floating-point
                  calculations, roughly 2 for each of the model&rsquo;s 175 billion parameters
                </li>
                <li>
                  <span className="text-[var(--ink-1)]">Joules per operation</span>: about 0.03 billionths of a joule on
                  modern AI chips
                </li>
                <li>
                  <span className="text-[var(--ink-1)]">3,600</span> joules make one watt-hour
                </li>
              </ul>
              <p>
                This counts only the computation for the words you type, not the model&rsquo;s reply, cooling or idle
                hardware, so real prompts use more.
              </p>
            </div>
          </details>
        </section>

        <aside className="flex flex-col rounded-[16px] border border-[var(--line)] bg-[var(--card)] lg:sticky lg:top-24">
          <div className="flex flex-col gap-2 p-6">
            <p className="text-[13px] text-[var(--ink-2)]">Energy to read your sentence</p>
            <p className="flex items-baseline gap-2">
              <span className="text-[40px] font-medium leading-none text-[var(--accent-ink)] tabular-nums">{fmt(tWh, 4)}</span>
              <span className="text-[15px] text-[var(--ink-2)]">watt-hours</span>
            </p>
            <p className="text-[13px] leading-[20px] text-[var(--ink-3)]">
              About {fmt(tLed, 1)} seconds of a {LED_WATTS}-watt LED bulb
            </p>
          </div>
          <dl className="flex flex-col border-t border-[var(--line)] text-[14px]">
            <div className="flex items-baseline justify-between px-6 py-4">
              <dt className="text-[var(--ink-2)]">Tokens</dt>
              <dd className="font-mono text-[13px] tabular-nums text-[var(--ink-1)]">{Math.round(tTokens)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-[var(--line)] px-6 py-4">
              <dt className="text-[var(--ink-2)]">Energy</dt>
              <dd className="font-mono text-[13px] tabular-nums text-[var(--ink-1)]">{fmt(joules, 0)} joules</dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-[var(--line)] px-6 py-4">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[var(--ink-2)]">If 1 billion people sent it today</dt>
                <dd className="shrink-0 font-mono text-[13px] tabular-nums text-[var(--ink-1)]">{fmt(billionMwh, 1)} megawatt-hours</dd>
              </div>
              <p className="text-[12px] leading-[16px] text-[var(--ink-3)]">
                A tiny number per prompt adds up when billions are sent every day
              </p>
            </div>
          </dl>
        </aside>
      </main>
    </div>
  );
}
