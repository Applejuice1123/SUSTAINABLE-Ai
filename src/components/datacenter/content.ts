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
  patterson21: {
    label: "Patterson et al. (2021), Carbon Emissions and Large Neural Network Training",
    url: "https://arxiv.org/abs/2104.10350",
  },
  patterson22: {
    label: "Patterson et al. (2022), The Carbon Footprint of Machine Learning Training Will Plateau, Then Shrink",
    url: "https://arxiv.org/abs/2204.05149",
  },
  li23: { label: "Li et al. (2023), Making AI Less “Thirsty”", url: "https://arxiv.org/abs/2304.03271" },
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
  uptime: { label: "Uptime Institute (2024), Global Data Center Survey" },
  lbnl: {
    label: "Lawrence Berkeley National Laboratory (2024), United States Data Center Energy Usage Report",
    url: "https://eta.lbl.gov/publications/2024-lbnl-data-center-energy-usage-report",
  },
  eia: {
    label: "US Energy Information Administration, carbon dioxide per kilowatt-hour",
    url: "https://www.eia.gov/tools/faqs/faq.php?id=74&t=11",
  },
  eiaHome: { label: "US Energy Information Administration, average household electricity use (about 10,800 kilowatt-hours a year)" },
  epa: { label: "US Environmental Protection Agency, typical passenger car emissions (about 4.6 tonnes of carbon dioxide a year)" },
  ewaste: { label: "Global E-waste Monitor (2024), ITU and UNITAR", url: "https://ewastemonitor.info/" },
  wang24: { label: "Wang et al. (2024), E-waste challenges of generative AI, Nature Computational Science" },
  nvidia: { label: "NVIDIA H100 and GB200 NVL72 product specifications" },
};

const FACILITY_SPLIT = (lead: number): Breakdown => ({
  title: "Where a typical data center's electricity goes",
  caption:
    "Approximate split for an average facility, where for every 1 unit of electricity the computers use, another 0.56 units go to overhead",
  parts: [
    { label: "Computers: servers, graphics chips, storage, network", pct: 64 },
    { label: "Cooling", pct: 27 },
    { label: "Lost converting and backing up power", pct: 6 },
    { label: "Lighting and everything else", pct: 3 },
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
        value: "415",
        unit: "terawatt-hours",
        label: "Electricity used by all the world's data centers in 2024",
        note: "About 1.5% of all electricity used worldwide, or as much as 38 million US homes use in a year",
      },
      {
        value: "945",
        unit: "terawatt-hours",
        label: "Projected data center electricity use in 2030",
        note: "More than double 2024, and slightly more than all of Japan uses today",
      },
      {
        value: "30%",
        unit: "a year",
        label: "Growth in electricity used by AI servers",
        note: "Much faster than data centers overall",
      },
      {
        value: "1.56",
        unit: "efficiency ratio",
        label: "Total facility electricity divided by what the computers use, for an average data center",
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
    sources: [SRC.iea, SRC.uptime, SRC.eiaHome],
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
        note: "About what 120 US homes use in a year",
      },
      {
        value: "39.3 million",
        unit: "GPU-hours",
        label: "Chip time used to train Meta's Llama 3.1 models",
        note: "One chip running nonstop for about 4,500 years. At 700 watts each, that's about 27 gigawatt-hours before cooling",
      },
      {
        value: "700",
        unit: "watts",
        label: "Maximum power draw of one NVIDIA H100 chip",
        note: "About the same as a small microwave. Each server holds 8, and a cluster holds thousands",
      },
      {
        value: "120",
        unit: "kilowatts",
        label: "Power draw of one top-end AI server rack (NVIDIA GB200 NVL72)",
        note: "A typical office server rack draws 5 to 10 kilowatts",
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
    sources: [SRC.patterson21, SRC.llama, SRC.nvidia, SRC.patterson22, SRC.eiaHome],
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
        value: "0.3",
        unit: "watt-hours",
        label: "Estimated energy for a typical ChatGPT (GPT-4o) prompt",
        note: "Estimate by the research group Epoch AI",
      },
      {
        value: "2.5 billion",
        unit: "prompts a day",
        label: "Reported daily prompts sent to ChatGPT in 2025",
        note: "At 0.3 watt-hours each, about 750 megawatt-hours a day, or roughly 25,000 US homes' yearly use over a year",
      },
      {
        value: "60%",
        unit: "of the energy",
        label: "Share of Google's machine learning energy spent answering prompts, 2019 to 2021",
        note: "The other 40% went to training",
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
    sources: [SRC.google25, SRC.epoch, SRC.patterson22],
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
        value: "23 billion",
        unit: "liters",
        label: "Water consumed by Google's data centers in 2023",
        note: "6.1 billion US gallons, or about 9,200 Olympic pools",
      },
      {
        value: "64 billion",
        unit: "liters",
        label: "Water used directly by all US data centers in 2023",
        note: "17 billion US gallons",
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
    sources: [SRC.li23, SRC.google25, SRC.googleEnv24, SRC.lbnl],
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
        value: "1.56",
        unit: "efficiency ratio",
        label: "Total facility electricity divided by what the computers use, for an average data center (2024)",
        note: "About 36% of the electricity goes to overhead, mostly cooling",
      },
      {
        value: "1.10",
        unit: "efficiency ratio",
        label: "The same ratio across Google's data centers (2023)",
        note: "About 9% overhead, among the best in the industry",
      },
      {
        value: "30 to 40",
        unit: "kilowatts",
        label: "Rough limit for cooling one server rack with air",
        note: "The newest AI racks draw about 120 kilowatts, so they need liquid cooling",
      },
    ],
    body: [
      {
        h: "The efficiency ratio",
        p: "The industry calls it power usage effectiveness: total facility electricity divided by the electricity the computers use. At 1.56, every 1 kilowatt-hour of computing needs another 0.56 for cooling and other overhead. At 1.10, it's only 0.10.",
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
    sources: [SRC.uptime, SRC.googleEnv24, SRC.nvidia],
  },

  power: {
    area: "Substation, switchgear, backup power and busways",
    title: "Power: from the grid to the chip",
    lede: "Electricity arrives at high voltage and is stepped down by the transformer. It then passes through switchgear and an uninterruptible power supply, a bank of batteries that keeps servers running if the grid drops. The yellow overhead busways carry it to every rack. Each conversion wastes a little as heat.",
    stats: [
      {
        value: "415",
        unit: "terawatt-hours",
        label: "Electricity used by all the world's data centers in 2024",
        note: "About 1.5% of all electricity used worldwide",
      },
      {
        value: "945",
        unit: "terawatt-hours",
        label: "Projected for 2030",
        note: "Slightly more than all of Japan uses today",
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
        label: "Power draw of the largest planned AI campuses",
        note: "About the output of one nuclear reactor",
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
    sources: [SRC.iea, SRC.eiaHome],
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
        value: "11,390",
        unit: "tonnes of carbon dioxide",
        label: "Emitted to train Meta's Llama 3.1 models, based on the local grid",
        note: "Meta reports zero after counting the renewable energy it bought",
      },
      {
        value: "0.37",
        unit: "kilograms of carbon dioxide",
        label: "Released per kilowatt-hour on the average US grid (2023)",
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
    sources: [SRC.patterson21, SRC.llama, SRC.eia, SRC.google25, SRC.epa],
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
        value: "3 to 5",
        unit: "years",
        label: "Typical life of a server before it's replaced",
        note: "Often shorter for AI chips",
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
    sources: [SRC.ewaste, SRC.wang24],
  },
};

/** A plain-language guide to energy units. */
export const UNIT_LADDER = [
  { unit: "1 kilowatt-hour", is: "A microwave running for about an hour" },
  { unit: "1 megawatt-hour", is: "1,000 kilowatt-hours, about one US home for a month" },
  { unit: "1 gigawatt-hour", is: "1,000 megawatt-hours, about 90 US homes for a year" },
  { unit: "1 terawatt-hour", is: "1,000 gigawatt-hours, about 90,000 US homes for a year" },
];
