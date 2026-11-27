export type Stat = { value: string; label: string; note?: string };
export type Source = { label: string; url?: string };
export type Breakdown = {
  title: string;
  caption?: string;
  parts: { label: string; pct: number; color: string }[];
};
export type Content = {
  kicker: string;
  title: string;
  lede: string;
  stats: Stat[];
  body: { h?: string; p: string }[];
  breakdown?: Breakdown;
  better?: string[];
  widget?: "pue" | "query";
  sources: Source[];
};

const SRC = {
  iea: { label: "IEA (2025), Energy and AI", url: "https://www.iea.org/reports/energy-and-ai" },
  patterson21: {
    label: "Patterson et al. (2021), Carbon Emissions and Large Neural Network Training",
    url: "https://arxiv.org/abs/2104.10350",
  },
  patterson22: {
    label: "Patterson et al. (2022), The Carbon Footprint of ML Training Will Plateau, Then Shrink",
    url: "https://arxiv.org/abs/2204.05149",
  },
  li23: { label: "Li et al. (2023), Making AI Less “Thirsty”", url: "https://arxiv.org/abs/2304.03271" },
  google25: { label: "Google (Aug 2025), Measuring the environmental impact of AI inference (Gemini Apps)" },
  googleEnv24: { label: "Google (2024), Environmental Report" },
  epoch: {
    label: "Epoch AI (2025), How much energy does ChatGPT use?",
    url: "https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use",
  },
  llama: {
    label: "Meta, Llama 3.1 model card",
    url: "https://github.com/meta-llama/llama-models/blob/main/models/llama3_1/MODEL_CARD.md",
  },
  uptime: { label: "Uptime Institute (2024), Global Data Center Survey" },
  lbnl: {
    label: "LBNL (2024), United States Data Center Energy Usage Report",
    url: "https://eta.lbl.gov/publications/2024-lbnl-data-center-energy-usage-report",
  },
  eia: { label: "US EIA, CO₂ emitted per kWh of US electricity", url: "https://www.eia.gov/tools/faqs/faq.php?id=74&t=11" },
  eiaHome: { label: "US EIA, average annual US household electricity use (~10,800 kWh)" },
  ewaste: { label: "ITU/UNITAR (2024), Global E-waste Monitor", url: "https://ewastemonitor.info/" },
  wang24: { label: "Wang et al. (2024), E-waste challenges of generative AI, Nature Computational Science" },
  nvidia: { label: "NVIDIA H100 / GB200 NVL72 product specifications" },
};

export const FACILITY_SPLIT: Breakdown = {
  title: "Where a typical facility's electricity goes",
  caption: "Illustrative split at the industry-average PUE of ~1.56 (IT share = 1 ÷ PUE).",
  parts: [
    { label: "IT: servers, GPUs, storage, network", pct: 64, color: "#f59e0b" },
    { label: "Cooling", pct: 27, color: "#14b8a6" },
    { label: "Power conversion losses", pct: 6, color: "#eab308" },
    { label: "Lighting & other", pct: 3, color: "#94a3b8" },
  ],
};

export const CONTENT: Record<string, Content> = {
  overview: {
    kicker: "Anatomy of an AI data center",
    title: "Every prompt runs through a building like this",
    lede: "An AI data center is a factory that turns electricity and water into computation, and turns almost all of that electricity back into heat. Pick a topic, or click any part of the building, to see what each piece costs the planet.",
    stats: [
      { value: "~415 TWh", label: "Global data-center electricity, 2024", note: "≈1.5% of all electricity" },
      { value: "~945 TWh", label: "IEA projection for 2030", note: "more than double in six years" },
      { value: "~30%/yr", label: "Growth of AI-accelerated server electricity use", note: "IEA base case" },
      { value: "1.56", label: "Average PUE", note: "every 1 kWh of compute needs 0.56 kWh of overhead" },
    ],
    body: [
      {
        h: "How to read the model",
        p: "Purple racks run training jobs; cyan racks serve inference. Blue and red pipes carry chilled and warmed water. Outside are the cooling towers, the grid connection, backup generators and a small solar array. The dock in front is where worn-out hardware leaves.",
      },
    ],
    breakdown: FACILITY_SPLIT,
    sources: [SRC.iea, SRC.uptime],
  },

  training: {
    kicker: "Compute hall · training cluster",
    title: "Training: one enormous, months-long burn",
    lede: "Training runs keep thousands of tightly networked GPUs near full power for weeks or months to learn a model's weights. It's a one-off cost per model, but a big one, and it's repeated for every new model, every failed run and every experiment.",
    stats: [
      { value: "1,287 MWh", label: "To train GPT-3 (2020)", note: "≈ 120 US homes for a year" },
      { value: "39.3M", label: "H100 GPU-hours, Llama 3.1 model family", note: "≈ 27 GWh at 700 W per GPU, before cooling" },
      { value: "700 W", label: "Max power of one NVIDIA H100 GPU", note: "8 per server, thousands per cluster" },
      { value: "~120 kW", label: "One GB200 NVL72 rack", note: "vs. ~5–10 kW for a typical enterprise rack" },
    ],
    body: [
      {
        h: "Why it's so energy-hungry",
        p: "Every training step pushes trillions of numbers through the model and synchronises the result across the whole cluster. The GPUs, the high-speed network between them and the memory all draw power continuously, and the job only stops when training ends.",
      },
      {
        h: "The hidden multiplier",
        p: "Published figures usually cover the final run only. Hyper-parameter sweeps, ablations, restarts after hardware failures and abandoned models can add a large multiple on top.",
      },
    ],
    breakdown: {
      title: "Share of Google's ML energy, 2019–2021",
      caption: "Patterson et al. (2022). Inference has likely grown since, as usage has exploded.",
      parts: [
        { label: "Training", pct: 40, color: "#8b5cf6" },
        { label: "Inference", pct: 60, color: "#22d3ee" },
      ],
    },
    better: [
      "Smaller, more efficient model architectures (e.g. mixture-of-experts)",
      "Schedule runs in regions and hours with clean electricity",
      "Reuse and fine-tune existing models instead of training from scratch",
      "Publish energy and emissions for every training run",
    ],
    sources: [SRC.patterson21, SRC.llama, SRC.nvidia, SRC.patterson22, SRC.eiaHome],
  },

  inference: {
    kicker: "Compute hall · inference cluster",
    title: "Inference: a tiny cost, billions of times a day",
    lede: "Every time someone sends a prompt, a model runs on these racks to answer it. A single response takes very little energy, but inference never stops, so over a model's lifetime it can use far more energy than training it did.",
    stats: [
      { value: "0.24 Wh", label: "Median Gemini Apps text prompt", note: "Google: about 9 seconds of TV" },
      { value: "~0.3 Wh", label: "Typical ChatGPT (GPT-4o) query", note: "Epoch AI estimate" },
      { value: "~2.5B", label: "Prompts per day reported for ChatGPT (2025)", note: "≈ 750 MWh/day at 0.3 Wh" },
      { value: "60%", label: "Google's ML energy that went to inference", note: "2019–2021" },
    ],
    body: [
      {
        h: "What makes a query expensive",
        p: "Energy scales with model size and with how many tokens are generated. Long answers, “reasoning” models that think for thousands of tokens, image and video generation, and agentic workflows can cost tens to hundreds of times more than a short text reply.",
      },
      {
        h: "Idle capacity counts too",
        p: "Inference clusters are sized for peak demand, so machines sit partly idle at night while still drawing power. The network and storage racks in front keep running regardless.",
      },
    ],
    widget: "query",
    better: [
      "Use the smallest model that does the job",
      "Batching, quantisation, distillation and speculative decoding",
      "Cache repeated answers; keep prompts and outputs concise",
      "Newer accelerators deliver more tokens per joule",
    ],
    sources: [SRC.google25, SRC.epoch, SRC.patterson22],
  },

  water: {
    kicker: "Cooling towers · chillers · water loop",
    title: "Water: evaporated to carry the heat away",
    lede: "Heat from the chips moves into a chilled-water loop (blue out, red back). Chillers move that heat into a second loop that runs to the cooling towers, where some of the water is deliberately evaporated. Evaporation is a cheap way to dump heat, but that water is gone.",
    stats: [
      { value: "~700,000 L", label: "Freshwater evaporated on-site to train GPT-3", note: "Microsoft US data centers (estimate)" },
      { value: "0.26 mL", label: "Water per median Gemini text prompt", note: "about five drops" },
      { value: "~23B L", label: "Google data-center water consumption, 2023", note: "6.1 billion gallons" },
      { value: "~64B L", label: "Direct water use of all US data centers, 2023", note: "17 billion gallons" },
    ],
    body: [
      {
        h: "What happens in the towers",
        p: "Warm condenser water trickles over fill material while big fans pull air through it. A small fraction evaporates, which cools the rest. Minerals left behind build up, so some water is regularly flushed out as “blowdown” and replaced with fresh water.",
      },
      {
        h: "The off-site water you don't see",
        p: "Thermal power plants also consume water to make the electricity a data center uses. Li et al. estimate this indirect water can exceed the on-site amount, and put a GPT-3-class model at roughly 500 mL per 10–50 medium-length responses when both are counted.",
      },
    ],
    better: [
      "Closed-loop and dry coolers that don't evaporate water",
      "Use recycled or non-potable water instead of drinking water",
      "Direct-to-chip liquid cooling, which runs warmer and needs less chilling",
      "Build in cool climates; avoid water-stressed regions",
    ],
    sources: [SRC.li23, SRC.google25, SRC.googleEnv24, SRC.lbnl],
  },

  cooling: {
    kicker: "Air handlers · hot-aisle containment",
    title: "Cooling: fighting the heat the chips make",
    lede: "Practically every watt a GPU draws ends up as heat. Computer-room air handlers (CRAHs) along the back wall blow cold air into the cold aisles; servers exhaust hot air into sealed hot aisles; the heat goes into the chilled-water pipes and out of the building.",
    stats: [
      { value: "≈100%", label: "Electricity into the chips that becomes heat", note: "Compute is effectively a space heater" },
      { value: "1.56", label: "Industry-average PUE (2024)", note: "Uptime Institute survey" },
      { value: "~1.10", label: "Google fleet-wide PUE (2023)", note: "best-in-class hyperscale" },
      { value: "~30–40 kW", label: "Rough practical limit for air-cooling a rack", note: "AI racks now reach 120 kW+" },
    ],
    body: [
      {
        h: "PUE: the overhead ratio",
        p: "Power Usage Effectiveness = total facility energy ÷ IT energy. At PUE 1.56, every kilowatt-hour of computation needs another 0.56 kWh, mostly for cooling. At 1.1 the overhead drops to 0.1 kWh.",
      },
      {
        h: "Why AI is forcing liquid cooling",
        p: "Dense GPU racks produce more heat than air can carry away. Operators are moving to direct-to-chip cold plates and immersion tanks, which move heat far more efficiently and allow warmer water that needs less chilling.",
      },
    ],
    breakdown: FACILITY_SPLIT,
    better: [
      "Hot/cold-aisle containment so hot and cold air don't mix",
      "Liquid cooling for high-density racks",
      "Free cooling with outside air when the climate allows",
      "Reuse waste heat for district heating",
    ],
    sources: [SRC.uptime, SRC.googleEnv24, SRC.nvidia],
  },

  power: {
    kicker: "Substation · switchgear · UPS · busway",
    title: "Power: from the grid to the GPU",
    lede: "Electricity arrives at high voltage, is stepped down by the transformer, passes through switchgear and uninterruptible power supplies (UPS) backed by batteries, and is distributed to every rack by the yellow overhead busways. Each conversion wastes a little as heat.",
    stats: [
      { value: "~415 TWh", label: "Data centers worldwide, 2024", note: "≈1.5% of global electricity" },
      { value: "~945 TWh", label: "Projected for 2030 (IEA)", note: "roughly Japan's annual use today" },
      { value: "~94–97%", label: "Efficiency of a double-conversion UPS", note: "the rest is lost as heat" },
      { value: "≈1 GW", label: "Scale of the largest planned AI campuses", note: "about one nuclear reactor's output" },
    ],
    body: [
      {
        h: "Why the grid notices",
        p: "Data centers cluster in a few regions, so their demand is concentrated. Local grids can need new generation and transmission lines, and utilities sometimes keep fossil plants running longer to meet the load.",
      },
    ],
    widget: "pue",
    better: [
      "High-efficiency transformers and UPS systems",
      "Higher-voltage distribution to cut conversion steps",
      "Flexible workloads that ease off during grid peaks",
      "Pair new load with new clean generation",
    ],
    sources: [SRC.iea, SRC.eiaHome],
  },

  carbon: {
    kicker: "Grid mix · diesel backup · solar",
    title: "Carbon: it depends where, and when, you plug in",
    lede: "The same workload can emit ten times more CO₂ on a coal-heavy grid than on a hydro or nuclear one. The emissions mostly happen at distant power plants, plus the occasional diesel generator test and the carbon built into the hardware and the building.",
    stats: [
      { value: "552 t", label: "CO₂e to train GPT-3", note: "≈ 120 cars driven for a year" },
      { value: "~11,390 t", label: "CO₂e for the Llama 3.1 models", note: "location-based; Meta reports 0 market-based" },
      { value: "~0.37 kg", label: "CO₂ per kWh, US grid average (2023)", note: "much lower in hydro/nuclear regions" },
      { value: "0.03 g", label: "CO₂e per median Gemini text prompt", note: "market-based, Google 2025" },
    ],
    body: [
      {
        h: "Location-based vs. market-based",
        p: "Location-based accounting uses the actual mix of the local grid. Market-based accounting subtracts renewable energy the company has bought elsewhere. Both are legitimate, but they can give very different numbers for the same data center, so it's worth checking which one a company reports.",
      },
      {
        h: "Backup diesel and on-site solar",
        p: "The generators only run during outages and regular tests, but they are a local source of air pollution. On-site solar is visible and symbolic, yet it covers only a tiny share of a large facility's demand; most clean power is bought through off-site contracts.",
      },
    ],
    better: [
      "Carbon-aware scheduling: shift flexible jobs to clean hours and regions",
      "24/7 carbon-free energy matching, not just annual totals",
      "Batteries or cleaner fuels (e.g. HVO) for backup power",
      "Count embodied carbon from chips and construction",
    ],
    sources: [SRC.patterson21, SRC.llama, SRC.eia, SRC.google25],
  },

  hardware: {
    kicker: "Loading dock · decommissioning",
    title: "E-waste: hardware has a short life",
    lede: "AI accelerators are replaced every few years as faster chips arrive. The retired servers, boards and batteries end up here, and making them in the first place takes energy, water and mined materials, known as embodied carbon.",
    stats: [
      { value: "62 Mt", label: "Global e-waste generated in 2022", note: "all electronics" },
      { value: "22.3%", label: "Documented as properly collected & recycled", note: "the rest is untracked" },
      { value: "1.2–5 Mt", label: "Extra e-waste from generative AI by 2030", note: "Wang et al. projection" },
      { value: "3–5 yrs", label: "Typical server refresh cycle", note: "often shorter for AI accelerators" },
    ],
    body: [
      {
        h: "What's inside",
        p: "GPU boards contain gold, copper, palladium and rare earths, plus high-bandwidth memory made with energy-intensive processes. UPS battery strings in the power room also need regular replacement.",
      },
      {
        h: "Embodied carbon",
        p: "As data centers run on cleaner electricity, the emissions from manufacturing chips and pouring concrete become a larger share of the total footprint.",
      },
    ],
    better: [
      "Extend hardware life; move older chips to lighter workloads",
      "Refurbish and resell; harvest memory and components",
      "Design for repair and modular upgrades",
      "Certified recycling with material recovery",
    ],
    sources: [SRC.ewaste, SRC.wang24],
  },
};
