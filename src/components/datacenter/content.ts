/** A statistic, written out in full words so nobody has to decode units. */
export type Stat = {
  /** The number itself, e.g. "1,287" */
  value: string;
  /** Its unit spelled out, e.g. "megawatt-hours" */
  unit: string;
  /** What the number measures */
  label: string;
  /** Optional everyday comparison or context */
  note?: string;
};
export type Source = { label: string; url?: string };
export type Breakdown = {
  title: string;
  caption?: string;
  parts: { label: string; pct: number }[];
  /** Index of the part that matters most here; it gets the accent */
  lead: number;
};
export type Content = {
  area: string;
  title: string;
  lede: string;
  stats: Stat[];
  body: { h?: string; p: string }[];
  breakdown?: Breakdown;
  better?: string[];
  widget?: "efficiency" | "prompts";
  units?: boolean;
  sources: Source[];
};

const SRC = {
  iea: { label: "International Energy Agency (2025), Energy and AI", url: "https://www.iea.org/reports/energy-and-ai" },
  ieaKq: {
    label: "International Energy Agency (2026), Key Questions on Energy and AI",
    url: "https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary",
  },
  ieaWeo: { label: "International Energy Agency (November 2026), World Energy Outlook 2026" },
  altman: { label: "Sam Altman (June 2025), The Gentle Singularity", url: "https://blog.samaltman.com/the-gentle-singularity" },
  msr: { label: "Oviedo et al. (2026), energy use of frontier AI inference, Joule (Microsoft Research)" },
  chatgptUsers: {
    label: "TechCrunch (February 2026), ChatGPT reaches 900 million weekly active users",
    url: "https://techcrunch.com/2026/02/27/chatgpt-reaches-900m-weekly-active-users",
  },
  epochDc: {
    label: "Epoch AI (November 2026), Frontier Data Centers",
    url: "https://epoch.ai/graphs/largest-ai-data-centers-by-power-capacity",
  },
  lbnl25: {
    label: "Lawrence Berkeley National Laboratory (2026), United States Data Center Energy Use, 2025 update",
    url: "https://eta-publications.lbl.gov/publications/united-states-data-center-energy-2025",
  },
  llama4: {
    label: "Meta, Llama 4 model card",
    url: "https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md",
  },
  racks: { label: "Lenovo Press (2026), GB300 NVL72 rack specifications; Dell'Oro Group (2026) on Vera Rubin racks" },
  googleEnv26: { label: "Google (2026), Environmental Report" },
  bigTech: {
    label: "ESG Dive (July 2026) on Google's emissions; The Next Web (July 2026) on Microsoft's emissions",
    url: "https://esgdive.com/news/googles-emissions-continue-to-climb-due-to-ai-buildout/824373",
  },
  dck: {
    label: "Data Center Knowledge (September 2026), GPU lifespan in data centers",
    url: "https://www.datacenterknowledge.com/data-center-chips/gpu-lifespan-in-data-centers-physical-vs-economic",
  },
  patterson21: {
    label: "Patterson et al. (2021), Carbon Emissions and Large Neural Network Training",
    url: "https://arxiv.org/abs/2104.10350",
  },
  patterson22: {
    label: "Patterson et al. (2022), The Carbon Footprint of Machine Learning Training Will Plateau, Then Shrink",
    url: "https://arxiv.org/abs/2204.05149",
  },
  li23: { label: "Li et al. (2025), Making AI Less “Thirsty”, Communications of the ACM", url: "https://arxiv.org/abs/2304.03271" },
  google25: { label: "Google (August 2025), Measuring the environmental impact of AI inference for Gemini Apps" },
  googleEnv24: { label: "Google (2024), Environmental Report" },
  epoch: {
    label: "Epoch AI (2025), How much energy does ChatGPT use?",
    url: "https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use",
  },
  llama: {
    label: "Meta, Llama 3.1 model card",
    url: "https://github.com/meta-llama/llama-models/blob/main/models/llama3_1/MODEL_CARD.md",
  },
  uptime: {
    label: "Uptime Institute (2026), Global Data Center Survey",
    url: "https://intelligence.uptimeinstitute.com/resource/growing-pue-advantage-larger-data-centers",
  },
  lbnl: {
    label: "Lawrence Berkeley National Laboratory (2024), United States Data Center Energy Usage Report",
    url: "https://eta.lbl.gov/publications/2024-lbnl-data-center-energy-usage-report",
  },
  eia: {
    label: "US Energy Information Administration (2025), State Electricity Profiles, 2024 data",
    url: "https://www.eia.gov/electricity/state/unitedstates/",
  },
  eiaHome: {
    label: "US Energy Information Administration (2025), average home used 865 kilowatt-hours a month in 2024 (about 10,400 a year)",
    url: "https://www.eia.gov/todayinenergy/detail.php?id=65244",
  },
  epa: { label: "US Environmental Protection Agency, typical passenger car emissions (about 4.6 tonnes of carbon dioxide a year)" },
  ewaste: { label: "Global E-waste Monitor (2024), ITU and UNITAR", url: "https://ewastemonitor.info/" },
  wang24: { label: "Wang et al. (2024), E-waste challenges of generative AI, Nature Computational Science" },
  nvidia: { label: "NVIDIA H100 and GB200 NVL72 product specifications" },
};

const FACILITY_SPLIT = (lead: number): Breakdown => ({
  title: "Where a typical data center's electricity goes",
  caption:
    "Approximate split for an average facility, where for every 1 unit of electricity the computers use, another 0.52 units go to overhead",
  parts: [
    { label: "Computers: servers, graphics chips, storage, network", pct: 66 },
    { label: "Cooling", pct: 26 },
    { label: "Lost converting and backing up power", pct: 6 },
    { label: "Lighting and everything else", pct: 2 },
  ],
  lead,
});

export const CONTENT: Record<string, Content> = {
  overview: {
    area: "The whole facility",
    title: "Every prompt runs through a building like this",
    lede: "An AI data center turns electricity and water into computation, and turns almost all of that electricity back into heat. Pick a topic, or click any part of the building, to see what each piece costs the planet.",
    stats: [
      {
        value: "485",
        unit: "terawatt-hours",
        label: "Electricity used by all the world's data centers in 2025",
        note: "Up 17% in one year, and as much as about 47 million US homes use in a year",
      },
      {
        value: "950",
        unit: "terawatt-hours",
        label: "Projected data center electricity use in 2030",
        note: "Nearly double 2025, and about 3% of all the electricity the world will use",
      },
      {
        value: "50%",
        unit: "in one year",
        label: "Growth in electricity used by AI-focused data centers in 2025",
        note: "Data centers overall grew 17%",
      },
      {
        value: "1.52",
        unit: "efficiency ratio",
        label: "Total facility electricity divided by what the computers use, for an average data center (2026 survey)",
        note: "Called power usage effectiveness. 1.00 would mean zero overhead",
      },
    ],
    body: [
      {
        h: "How to read the model",
        p: "Purple racks train new AI models; cyan racks answer people's prompts. Blue and red pipes carry cold and warmed water. Outside are the cooling towers, the connection to the power grid, backup diesel generators and a small solar array. The loading dock in front is where worn-out hardware leaves.",
      },
    ],
    units: true,
    breakdown: FACILITY_SPLIT(1),
    sources: [SRC.ieaKq, SRC.iea, SRC.uptime, SRC.eiaHome],
  },

  training: {
    area: "Compute hall, training cluster",
    title: "Training: one enormous, months-long burn",
    lede: "Training a model keeps thousands of graphics processing units (GPUs, the chips that do AI math) running near full power for weeks or months. It happens once per model, but it's huge, and it repeats for every new model, every failed attempt and every experiment.",
    stats: [
      {
        value: "1,287",
        unit: "megawatt-hours",
        label: "Electricity used to train GPT-3 (2020)",
        note: "About what 124 US homes use in a year",
      },
      {
        value: "7.38 million",
        unit: "GPU-hours",
        label: "Chip time used to pre-train Meta's Llama 4 models (2025)",
        note: "One chip running nonstop for about 840 years. At 700 watts each, about 5.2 gigawatt-hours before cooling",
      },
      {
        value: "39.3 million",
        unit: "GPU-hours",
        label: "Chip time used to train Meta's Llama 3.1 models (2024)",
        note: "One chip running nonstop for about 4,500 years. At 700 watts each, that's about 27 gigawatt-hours before cooling",
      },
      {
        value: "700",
        unit: "watts",
        label: "Maximum power draw of one NVIDIA H100 chip",
        note: "About the same as a small microwave. Each server holds 8, and a cluster holds thousands",
      },
      {
        value: "135",
        unit: "kilowatts",
        label: "Power draw of one top-end AI server rack today (NVIDIA GB300 NVL72)",
        note: "Next-generation Vera Rubin racks are expected to exceed 200 kilowatts. A typical office server rack draws 5 to 10",
      },
    ],
    body: [
      {
        h: "Why it's so energy-hungry",
        p: "Every training step pushes trillions of numbers through the model and syncs the result across the whole cluster. The chips, the high-speed network between them and the memory all draw power continuously until training ends.",
      },
      {
        h: "The hidden multiplier",
        p: "Published figures usually cover only the final run. Test runs, restarts after hardware failures and abandoned models can add a large multiple on top.",
      },
    ],
    breakdown: {
      title: "How Google's machine learning energy was split, 2019 to 2021",
      caption: "Answering prompts has likely grown since, as usage has exploded",
      parts: [
        { label: "Training models", pct: 40 },
        { label: "Answering prompts", pct: 60 },
      ],
      lead: 0,
    },
    better: [
      "Smaller, more efficient model designs",
      "Run training in places and at hours with clean electricity",
      "Adapt existing models instead of training new ones from scratch",
      "Publish the energy and emissions of every training run",
    ],
    sources: [SRC.patterson21, SRC.llama4, SRC.llama, SRC.nvidia, SRC.racks, SRC.patterson22, SRC.eiaHome],
  },

  inference: {
    area: "Compute hall, inference cluster",
    title: "Answering prompts: a tiny cost, billions of times a day",
    lede: "Every time someone sends a prompt, a model runs on these racks to answer it. This is called inference. One answer takes very little energy, but it never stops, so over a model's lifetime answering prompts can use far more energy than training it did.",
    stats: [
      {
        value: "0.24",
        unit: "watt-hours",
        label: "Energy for a typical Gemini text prompt",
        note: "Google compares it to watching TV for under 9 seconds",
      },
      {
        value: "0.34",
        unit: "watt-hours",
        label: "Average energy for a ChatGPT query, according to OpenAI",
        note: "Google's figure is a median and OpenAI's an average, so they aren't directly comparable",
      },
      {
        value: "0.31",
        unit: "watt-hours",
        label: "Median energy per query for large, well-optimized AI models (Microsoft Research, 2026)",
        note: "Long reasoning and multi-step agent tasks can use more than 10 times as much",
      },
      {
        value: "900 million",
        unit: "people a week",
        label: "Weekly ChatGPT users (February 2026)",
        note: "OpenAI last reported about 2.5 billion prompts a day. At 0.34 watt-hours each, a year of that is the electricity of about 30,000 US homes",
      },
    ],
    body: [
      {
        h: "What makes a prompt expensive",
        p: "Energy grows with the size of the model and the length of the answer. Long answers, models that “think” step by step, images, video and multi-step agents can cost many times more than a short text reply.",
      },
      {
        h: "Idle machines still use power",
        p: "These clusters are sized for the busiest moments, so machines sit partly idle at night while still drawing power. The network and storage racks in front run around the clock.",
      },
    ],
    widget: "prompts",
    better: [
      "Use the smallest model that does the job",
      "Process many prompts together and use compressed or smaller models",
      "Reuse answers to repeated questions; keep prompts and answers concise",
      "Newer chips produce more output for the same energy",
    ],
    sources: [SRC.google25, SRC.altman, SRC.msr, SRC.chatgptUsers, SRC.eiaHome],
  },

  water: {
    area: "Cooling towers, chillers and water loop",
    title: "Water: evaporated to carry the heat away",
    lede: "Heat from the chips moves into a loop of chilled water (blue pipe out, red pipe back). Chillers pass that heat into a second loop that runs to the cooling towers, where some of the water is deliberately evaporated. Evaporating water is a cheap way to get rid of heat, but that water is gone.",
    stats: [
      {
        value: "700,000",
        unit: "liters",
        label: "Fresh water evaporated on site to train GPT-3, in Microsoft's US data centers",
        note: "About a quarter of an Olympic swimming pool. This is an estimate",
      },
      {
        value: "0.26",
        unit: "milliliters",
        label: "Water used on site per typical Gemini text prompt",
        note: "About five drops",
      },
      {
        value: "41 billion",
        unit: "liters",
        label: "Water consumed by Google in 2025, mostly by its data centers",
        note: "10.9 billion US gallons, up 34% in one year, or about 16,500 Olympic pools",
      },
      {
        value: "64 billion",
        unit: "liters",
        label: "Water used directly by all US data centers in 2023",
        note: "17 billion US gallons. This is still the latest national figure",
      },
    ],
    body: [
      {
        h: "What happens in the towers",
        p: "Warm water trickles down inside the tower while big fans pull air through it. A small part evaporates, which cools the rest. Minerals left behind build up, so some water is regularly flushed out and replaced with fresh water.",
      },
      {
        h: "The water you don't see",
        p: "Power plants also use water to make the electricity a data center runs on. Li and colleagues estimate this indirect water can exceed what's used on site, and put a GPT-3-sized model at about one 500 milliliter bottle of water for every 10 to 50 medium-length answers when both are counted.",
      },
    ],
    better: [
      "Closed-loop and dry coolers that don't evaporate water",
      "Use recycled or non-drinking water",
      "Cool chips directly with liquid, which runs warmer and needs less chilling",
      "Build in cool climates and avoid regions short on water",
    ],
    sources: [SRC.li23, SRC.google25, SRC.googleEnv26, SRC.lbnl],
  },

  cooling: {
    area: "Air handlers and hot-aisle containment",
    title: "Cooling: fighting the heat the chips make",
    lede: "Practically every watt a chip uses ends up as heat. Air handlers along the back wall blow cold air into the aisles in front of the servers. The servers push hot air into sealed aisles behind them, and that heat goes into the chilled-water pipes and out of the building.",
    stats: [
      {
        value: "Almost 100%",
        unit: "becomes heat",
        label: "Share of the electricity going into the chips that turns into heat",
        note: "Computing is effectively a very expensive space heater",
      },
      {
        value: "1.52",
        unit: "efficiency ratio",
        label: "Total facility electricity divided by what the computers use, for an average data center (2026)",
        note: "About 34% of the electricity goes to overhead, mostly cooling",
      },
      {
        value: "1.09",
        unit: "efficiency ratio",
        label: "The same ratio across Google's data centers (2025)",
        note: "About 8% overhead, among the best in the industry",
      },
      {
        value: "30 to 40",
        unit: "kilowatts",
        label: "Rough limit for cooling one server rack with air",
        note: "Today's top AI racks draw about 135 kilowatts, so they need liquid cooling",
      },
    ],
    body: [
      {
        h: "The efficiency ratio",
        p: "The industry calls it power usage effectiveness: total facility electricity divided by the electricity the computers use. At 1.52, every 1 kilowatt-hour of computing needs another 0.52 for cooling and other overhead. At 1.09, it's only 0.09.",
      },
      {
        h: "Why AI is forcing liquid cooling",
        p: "Packed racks of AI chips make more heat than air can carry away. Operators are switching to cold plates mounted on each chip and tanks that submerge servers in liquid, which move heat far better and work with warmer water that needs less chilling.",
      },
    ],
    breakdown: FACILITY_SPLIT(1),
    better: [
      "Seal the hot and cold aisles so the air doesn't mix",
      "Liquid cooling for packed AI racks",
      "Cool with outside air when the climate allows",
      "Reuse the waste heat to warm nearby buildings",
    ],
    sources: [SRC.uptime, SRC.googleEnv26, SRC.racks],
  },

  power: {
    area: "Substation, switchgear, backup power and busways",
    title: "Power: from the grid to the chip",
    lede: "Electricity arrives at high voltage and is stepped down by the transformer. It then passes through switchgear and an uninterruptible power supply, a bank of batteries that keeps servers running if the grid drops. The yellow overhead busways carry it to every rack. Each conversion wastes a little as heat.",
    stats: [
      {
        value: "485",
        unit: "terawatt-hours",
        label: "Electricity used by all the world's data centers in 2025",
        note: "Up 17% from 2024",
      },
      {
        value: "950",
        unit: "terawatt-hours",
        label: "Projected for 2030",
        note: "About 3% of all the electricity the world will use",
      },
      {
        value: "11.8%",
        unit: "of US electricity",
        label: "Projected share used by US data centers in 2030",
        note: "Up from 4.4% in 2023. Scenarios range from 9.5% to 15.3%",
      },
      {
        value: "94 to 97%",
        unit: "efficient",
        label: "Typical efficiency of the battery backup system",
        note: "The other 3 to 6% is lost as heat before power reaches a server",
      },
      {
        value: "1",
        unit: "gigawatt",
        label: "Estimated computing power already running at the largest AI campus (Amazon and Anthropic, New Carlisle, Indiana)",
        note: "About the output of one nuclear reactor. Planned campuses reach over 2 gigawatts",
      },
    ],
    body: [
      {
        h: "Why the grid notices",
        p: "Data centers cluster in a few regions, so their demand is concentrated. Local grids can need new power plants and transmission lines, and utilities sometimes keep fossil fuel plants running longer to meet the demand.",
      },
    ],
    widget: "efficiency",
    better: [
      "More efficient transformers and battery backup systems",
      "Fewer voltage conversions between the grid and the chip",
      "Workloads that can ease off when the grid is under strain",
      "Pair every new data center with new clean power",
    ],
    sources: [SRC.ieaKq, SRC.lbnl25, SRC.lbnl, SRC.epochDc, SRC.eiaHome],
  },

  carbon: {
    area: "Power grid, diesel backup and solar",
    title: "Carbon: it depends where, and when, you plug in",
    lede: "The same workload can produce ten times more carbon dioxide on a coal-heavy grid than on one powered by hydro or nuclear. Most of the emissions happen at distant power plants. More come from testing the backup diesel generators and from making the hardware and the building.",
    stats: [
      {
        value: "552",
        unit: "tonnes of carbon dioxide",
        label: "Emitted to train GPT-3",
        note: "About as much as 120 cars driven for a year",
      },
      {
        value: "1,999",
        unit: "tonnes of carbon dioxide",
        label: "Emitted to pre-train Meta's Llama 4 models (2025), based on the local grid",
        note: "About 435 cars for a year. Meta reports zero after counting the renewable energy it bought",
      },
      {
        value: "0.36",
        unit: "kilograms of carbon dioxide",
        label: "Released per kilowatt-hour on the average US grid (2024)",
        note: "Much lower in regions powered by hydro or nuclear",
      },
      {
        value: "0.03",
        unit: "grams of carbon dioxide",
        label: "Per typical Gemini text prompt",
        note: "Google's figure after counting the clean energy it buys",
      },
    ],
    body: [
      {
        h: "Two ways to count",
        p: "One method uses the actual mix of power plants on the local grid. The other subtracts renewable energy the company has bought elsewhere. Both are legitimate, but they can give very different numbers for the same data center, so it's worth checking which one a company reports.",
      },
      {
        h: "Big tech's emissions are rising",
        p: "Google's emissions rose 18% in 2025 and Microsoft's 25% in its 2025 fiscal year, both driven largely by building and powering data centers. The International Energy Agency expects data center carbon dioxide emissions to rise about 70% by 2030.",
      },
      {
        h: "Backup diesel and on-site solar",
        p: "The generators only run during outages and regular tests, but they pollute the local air. On-site solar is visible and symbolic, yet it covers only a tiny share of a large facility's demand. Most clean power is bought through contracts with wind and solar farms elsewhere.",
      },
    ],
    better: [
      "Shift flexible jobs to hours and regions with clean power",
      "Match clean energy hour by hour, not just over the year",
      "Batteries or cleaner fuels for backup power",
      "Count the emissions from making chips and buildings",
    ],
    sources: [SRC.patterson21, SRC.llama4, SRC.eia, SRC.google25, SRC.bigTech, SRC.ieaWeo, SRC.epa],
  },

  hardware: {
    area: "Loading dock and decommissioning",
    title: "E-waste: hardware has a short life",
    lede: "AI chips are replaced every few years as faster ones arrive. The retired servers, circuit boards and batteries end up here. Making them took energy, water and mined materials, and those emissions are counted as the hardware's embodied carbon.",
    stats: [
      {
        value: "62 million",
        unit: "tonnes",
        label: "Electronic waste the world produced in 2022",
        note: "All electronics, not just data centers",
      },
      {
        value: "22.3%",
        unit: "recycled",
        label: "Share of that e-waste documented as properly collected and recycled",
        note: "The rest is untracked",
      },
      {
        value: "1.2 to 5 million",
        unit: "tonnes",
        label: "Extra e-waste generative AI could add by 2030",
        note: "Projection by Wang and colleagues",
      },
      {
        value: "2 to 4",
        unit: "years",
        label: "Typical working life of an AI chip before it's replaced",
        note: "They physically last 5 years or more, but faster new chips make them uneconomic sooner",
      },
    ],
    body: [
      {
        h: "What's inside",
        p: "AI circuit boards contain gold, copper, palladium and rare earth metals, plus high-speed memory that takes a lot of energy to make. The battery banks in the power room also need regular replacement.",
      },
      {
        h: "Embodied carbon",
        p: "As data centers switch to cleaner electricity, the emissions from manufacturing chips and pouring concrete become a larger share of the total footprint.",
      },
    ],
    better: [
      "Keep hardware longer; move older chips to lighter work",
      "Refurbish and resell; recover memory and other parts",
      "Design servers to be repaired and upgraded",
      "Certified recycling that recovers the materials",
    ],
    sources: [SRC.ewaste, SRC.wang24, SRC.dck],
  },
};

/** A plain-language guide to energy units. */
export const UNIT_LADDER = [
  { unit: "1 kilowatt-hour", is: "A microwave running for about an hour" },
  { unit: "1 megawatt-hour", is: "1,000 kilowatt-hours, about one US home for a month" },
  { unit: "1 gigawatt-hour", is: "1,000 megawatt-hours, about 96 US homes for a year" },
  { unit: "1 terawatt-hour", is: "1,000 gigawatt-hours, about 96,000 US homes for a year" },
];
