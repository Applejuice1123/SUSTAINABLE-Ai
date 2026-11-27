"use client";
import { Check, ChevronDown, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";

type Step = { text: string; isCode: boolean };
type Recipe = { title: string; does: string; steps: Step[] };

const COLAB = { text: "Open Google Colab", isCode: false };
const INSTALL = [
  { text: "!pip install transformers", isCode: true },
  { text: "from transformers import pipeline", isCode: true },
];

const RECIPES: Recipe[] = [
  {
    title: "Summarizer",
    does: "Shortens a paragraph into a few sentences",
    steps: [
      COLAB,
      ...INSTALL,
      { text: 'summarizer = pipeline("summarization")', isCode: true },
      {
        text: 'text = "Artificial intelligence is transforming industries around the world.\nLarge language models like GPT-3 and GPT-4 can generate human-like text,\nanswer questions, write code, and perform many other language tasks.\nHowever, training and running these models can require significant computational resources and energy."',
        isCode: true,
      },
      { text: "summary = summarizer(text, max_length=50, min_length=20, do_sample=False)", isCode: true },
      { text: "print(summary[0]['summary_text'])", isCode: true },
    ],
  },
  {
    title: "Translator",
    does: "Translates English text into French",
    steps: [
      COLAB,
      ...INSTALL,
      { text: 'translator = pipeline("translation_en_to_fr")', isCode: true },
      { text: 'text = "Artificial intelligence is transforming industries around the world."', isCode: true },
      { text: "translation = translator(text, max_length=100)", isCode: true },
      { text: "print(translation[0]['translation_text'])", isCode: true },
    ],
  },
  {
    title: "Classifier",
    does: "Sorts text into categories you choose",
    steps: [
      COLAB,
      ...INSTALL,
      { text: 'classifier = pipeline("zero-shot-classification")', isCode: true },
      {
        text: 'text = "OpenAI has released new powerful language models that can assist with programming and content creation."',
        isCode: true,
      },
      { text: 'labels = ["technology", "sports", "politics", "health"]', isCode: true },
      { text: "result = classifier(text, candidate_labels=labels)", isCode: true },
      { text: "print(result)", isCode: true },
    ],
  },
  {
    title: "Answer finder",
    does: "Answers a question using a passage of text you provide",
    steps: [
      COLAB,
      ...INSTALL,
      { text: 'qa = pipeline("question-answering")', isCode: true },
      {
        text: 'context = "Artificial intelligence is transforming industries worldwide. OpenAI created ChatGPT, a large language model, in San Francisco. It can answer questions and write text."',
        isCode: true,
      },
      { text: 'question = "Where was ChatGPT created?"', isCode: true },
      { text: "result = qa(question=question, context=context)", isCode: true },
      { text: "print(result['answer'])", isCode: true },
    ],
  },
];

function CodeLine({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="relative rounded-[8px] bg-[#1f1b16]">
      <pre className="overflow-x-auto whitespace-pre-wrap px-4 py-3 pr-12 font-mono text-[13px] leading-[20px] text-[#efe9de]">{text}</pre>
      <button
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy code"}
        className="dc-focus absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-[6px] text-[#aaa398] transition-colors duration-150 hover:bg-white/10 hover:text-[#efe9de]"
      >
        {copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
      </button>
    </div>
  );
}

export default function Quickstart() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] bg-[var(--page)]">
      <main className="mx-auto flex w-full max-w-[880px] flex-col gap-10 px-4 py-12 sm:px-8 sm:py-16">
        <header className="flex flex-col gap-3">
          <h1 className="text-[32px] font-medium leading-[1.15] text-[var(--ink-1)] sm:text-[36px]">
            Run a small model for one job
          </h1>
          <p className="max-w-[600px] text-[17px] leading-[26px] text-[var(--ink-2)]">
            A small model built for a single task uses far less computing power than a large chatbot. Follow these steps in
            Google Colab to try four of them for free.
          </p>
        </header>

        <div className="flex flex-col gap-3">
          {RECIPES.map((r, i) => {
            const isOpen = open === i;
            return (
              <section key={r.title} className="rounded-[16px] border border-[var(--line)] bg-[var(--card)]">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="dc-focus flex w-full items-center gap-4 rounded-[16px] px-6 py-4 text-left transition-colors duration-150 hover:bg-[var(--raised)]/50"
                >
                  <span className="font-mono text-[12px] tabular-nums text-[var(--ink-3)]">0{i + 1}</span>
                  <span className="flex flex-1 flex-col">
                    <span className="text-[16px] font-medium text-[var(--ink-1)]">{r.title}</span>
                    <span className="text-[14px] text-[var(--ink-2)]">{r.does}</span>
                  </span>
                  <ChevronDown
                    size={18}
                    strokeWidth={1.5}
                    className={`text-[var(--ink-3)] transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {isOpen && (
                  <ol className="dc-enter flex flex-col gap-4 border-t border-[var(--line)] px-6 py-6">
                    {r.steps.map((s, j) => (
                      <li key={j} className="grid grid-cols-[56px_1fr] items-start gap-3">
                        <span className="pt-3 text-[13px] text-[var(--ink-3)]">Step {j + 1}</span>
                        {s.isCode ? (
                          <CodeLine text={s.text} />
                        ) : (
                          <a
                            href="https://colab.research.google.com"
                            target="_blank"
                            rel="noreferrer"
                            className="dc-focus inline-flex h-11 w-fit items-center gap-2 rounded-[10px] bg-[var(--ink-1)] px-5 text-[14px] font-medium text-[var(--card)] transition-[background-color,transform] duration-150 hover:bg-[#3a332a] active:scale-[0.98]"
                          >
                            {s.text}
                            <ExternalLink size={16} strokeWidth={1.5} />
                          </a>
                        )}
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
