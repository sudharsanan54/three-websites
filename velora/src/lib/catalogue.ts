export type Complication = "small-seconds" | "date" | "moon" | "chronograph" | "gmt";

export type Watch = {
  slug: string;
  name: string;
  /** One line under the name. */
  line: string;
  description: string;
  /** In paise. The server always charges this figure, never one sent by the browser. */
  price: number;
  /** Units available when the database is first created. */
  initialStock: number;
  dial: string;
  metal: "steel" | "gold" | "rose";
  markers: "baton" | "roman" | "dots" | "sector";
  complication?: Complication;
  specs: { case: string; movement: string; crystal: string; water: string };
  straps: (keyof typeof STRAPS)[];
};

export const STRAPS = {
  black: { label: "Black calf", color: "#1d1c1e" },
  tan: { label: "Tan calf", color: "#9a6238" },
  oxblood: { label: "Oxblood calf", color: "#5c1f24" },
  navy: { label: "Navy calf", color: "#1f2c47" },
  grey: { label: "Grey suede", color: "#6d6f73" },
} as const;
export type Strap = keyof typeof STRAPS;

const automatic = "Automatic, 42-hour reserve";
const manual = "Hand-wound, 60-hour reserve";
const sapphire = "Domed sapphire";

export const WATCHES: Watch[] = [
  {
    slug: "meridian",
    name: "Meridian",
    line: "Small seconds, deep green",
    description:
      "Three hands, one of them set apart at six o'clock. The green dial is brushed outward from the centre, so it goes from bottle to almost black as your wrist turns.",
    price: 18_500_000,
    initialStock: 6,
    dial: "#17453a",
    metal: "steel",
    markers: "baton",
    complication: "small-seconds",
    specs: { case: "38 mm, 9.1 mm thick", movement: manual, crystal: sapphire, water: "50 m" },
    straps: ["tan", "black"],
  },
  {
    slug: "vesper",
    name: "Vesper",
    line: "Moon phase, midnight blue",
    description:
      "The moon crosses an aperture at six over 29 and a half days, against the same blue as the dial. Set it once and wear it often.",
    price: 42_000_000,
    initialStock: 3,
    dial: "#182a55",
    metal: "rose",
    markers: "roman",
    complication: "moon",
    specs: { case: "39 mm, 10.2 mm thick", movement: automatic, crystal: sapphire, water: "30 m" },
    straps: ["navy", "black", "tan"],
  },
  {
    slug: "carmine",
    name: "Carmine",
    line: "Time only, lacquered red",
    description:
      "Two hands on a red lacquer dial, and nothing else. No seconds, no date, no text below the name.",
    price: 15_500_000,
    initialStock: 8,
    dial: "#76201f",
    metal: "gold",
    markers: "dots",
    specs: { case: "36 mm, 7.4 mm thick", movement: manual, crystal: sapphire, water: "30 m" },
    straps: ["oxblood", "black"],
  },
  {
    slug: "interval",
    name: "Interval",
    line: "Two-register chronograph",
    description:
      "Running seconds on the left, thirty-minute counter on the right, and a central hand that waits at twelve until you press the pusher at two.",
    price: 39_500_000,
    initialStock: 4,
    dial: "#d9d4c8",
    metal: "steel",
    markers: "baton",
    complication: "chronograph",
    specs: { case: "40 mm, 12.6 mm thick", movement: manual, crystal: sapphire, water: "50 m" },
    straps: ["black", "tan", "grey"],
  },
  {
    slug: "sector",
    name: "Sector",
    line: "Sector dial, warm grey",
    description:
      "Rings and crosslines divide the dial the way old laboratory instruments did, so you can read the minute without counting markers.",
    price: 16_800_000,
    initialStock: 7,
    dial: "#8c8a86",
    metal: "steel",
    markers: "sector",
    complication: "small-seconds",
    specs: { case: "37 mm, 8.8 mm thick", movement: manual, crystal: sapphire, water: "50 m" },
    straps: ["grey", "black", "navy"],
  },
  {
    slug: "longhaul",
    name: "Longhaul",
    line: "Second time zone, slate",
    description:
      "The fourth hand goes round once a day and points to the hour back home. The local hour hand jumps in one-hour steps without stopping the watch.",
    price: 29_500_000,
    initialStock: 5,
    dial: "#33414c",
    metal: "steel",
    markers: "baton",
    complication: "gmt",
    specs: { case: "40 mm, 11.4 mm thick", movement: automatic, crystal: sapphire, water: "100 m" },
    straps: ["navy", "grey", "black"],
  },
];

export const findWatch = (slug: string) => WATCHES.find((w) => w.slug === slug);

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
export const formatPrice = (paise: number) => inr.format(paise / 100);

/** Style for a `.dial` screen: the dial colour, and whichever text colour reads on it. */
export function dialStyle(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const light = r * 0.299 + g * 0.587 + b * 0.114 < 120;
  return {
    "data-on": light ? "light" : "dark",
    style: { "--dial": hex, "--on": light ? "#ffffff" : "#14181a" } as React.CSSProperties,
  };
}
