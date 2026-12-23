/**
 * Offskript sales pipeline and outreach, in one file.
 *
 * SAMPLE DATA. Every brand, contact and number below is made up to show the
 * screens working. None of it is a real lead or a real result. Replace this
 * module (or point it at a CRM / Notion / a sheet) before anyone reads the
 * numbers as true.
 *
 * What is real: the offer, the price ladder and the ICP, taken from
 * alignment/DECISIONS.md (Launch Ad & Page Sprint, $500 for the first 3
 * clients then $950 then $1,500, $500/mo Creative & Funnel Care, independent
 * drinks and skincare brands).
 */

export const IS_SAMPLE = true;

/* -------------------------------------------------------------------------- */
/*                                   Offer                                    */
/* -------------------------------------------------------------------------- */

export const OFFER = {
  care: { label: "Creative & Funnel Care", monthly: 500 },
  name: "Launch Ad & Page Sprint",
  /** The first 3 clients get the founding price. */
  foundingSlots: 3,
} as const;

export type Tier = "founding" | "standard" | "full";

export const TIER_PRICE: Record<Tier, number> = {
  founding: 500,
  full: 1500,
  standard: 950,
};

export const TIER_LABEL: Record<Tier, string> = {
  founding: "Founding · $500",
  full: "Full · $1,500",
  standard: "Standard · $950",
};

/* -------------------------------------------------------------------------- */
/*                                  Pipeline                                  */
/* -------------------------------------------------------------------------- */

/** In order: a deal that reached a stage has passed every stage before it. */
export const STAGES = [
  "prospect",
  "contacted",
  "replied",
  "call",
  "proposal",
  "won",
] as const;

export type Stage = (typeof STAGES)[number] | "lost";

export const STAGE_LABEL: Record<Stage, string> = {
  call: "Call booked",
  contacted: "Contacted",
  lost: "Lost",
  proposal: "Proposal sent",
  prospect: "Prospect",
  replied: "Replied",
  won: "Won",
};

export type Vertical = "drinks" | "skincare";

export const VERTICAL_LABEL: Record<Vertical, string> = {
  drinks: "Drinks",
  skincare: "Skincare",
};

export type Channel = "email" | "linkedin" | "instagram";

export const CHANNEL_LABEL: Record<Channel, string> = {
  email: "Email",
  instagram: "Instagram DM",
  linkedin: "LinkedIn",
};

export interface Deal {
  brand: string;
  /** Adds the monthly retainer once won. */
  care: boolean;
  channel: Channel;
  contact: string;
  id: string;
  /** ISO date of the last touch. */
  lastTouch: string;
  /** For lost deals: the furthest stage they reached. */
  lostAt?: (typeof STAGES)[number];
  /** ISO date the next step is due; empty when there is none. */
  nextDate: string;
  nextStep: string;
  owner: string;
  role: string;
  stage: Stage;
  tier: Tier;
  vertical: Vertical;
}

/** Today, for the sample. Real data should use the real date. */
export const TODAY = "2026-12-23";

const d = (
  id: string,
  brand: string,
  vertical: Vertical,
  contact: string,
  role: string,
  stage: Stage,
  tier: Tier,
  channel: Channel,
  lastTouch: string,
  nextStep: string,
  nextDate: string,
  extra: Partial<Deal> = {},
): Deal => ({
  brand,
  care: false,
  channel,
  contact,
  id,
  lastTouch,
  nextDate,
  nextStep,
  owner: "Zach",
  role,
  stage,
  tier,
  vertical,
  ...extra,
});

export const DEALS: Deal[] = [
  d("s01", "Sample Brand A · Tonic", "drinks", "Contact A", "Founder", "won", "founding", "email", "2026-12-12", "Kickoff call", "2026-12-29", { care: true }),
  d("s02", "Sample Brand B · Serum", "skincare", "Contact B", "Co-founder", "won", "founding", "linkedin", "2026-12-18", "Send intake form", "2026-12-24"),
  d("s03", "Sample Brand C · Cold brew", "drinks", "Contact C", "Head of Brand", "proposal", "founding", "email", "2026-12-20", "Follow up on proposal", "2026-12-26"),
  d("s04", "Sample Brand D · Balm", "skincare", "Contact D", "Founder", "proposal", "standard", "instagram", "2026-12-19", "Answer questions on scope", "2026-12-24"),
  d("s05", "Sample Brand E · Sparkling tea", "drinks", "Contact E", "Marketing lead", "call", "standard", "linkedin", "2026-12-21", "Discovery call", "2026-12-28"),
  d("s06", "Sample Brand F · SPF", "skincare", "Contact F", "Founder", "call", "standard", "email", "2026-12-22", "Discovery call", "2027-01-05"),
  d("s07", "Sample Brand G · Kombucha", "drinks", "Contact G", "Founder", "replied", "standard", "email", "2026-12-22", "Book a call", "2026-12-23"),
  d("s08", "Sample Brand H · Cleanser", "skincare", "Contact H", "Brand manager", "replied", "standard", "instagram", "2026-12-21", "Send two examples", "2026-12-23"),
  d("s09", "Sample Brand I · Mixers", "drinks", "Contact I", "Co-founder", "replied", "standard", "linkedin", "2026-12-17", "Nudge for a time", "2026-12-22"),
  d("s10", "Sample Brand J · Body oil", "skincare", "Contact J", "Founder", "contacted", "standard", "email", "2026-12-20", "Touch 2", "2026-12-24"),
  d("s11", "Sample Brand K · Craft soda", "drinks", "Contact K", "Founder", "contacted", "standard", "email", "2026-12-19", "Touch 2", "2026-12-23"),
  d("s12", "Sample Brand L · Toner", "skincare", "Contact L", "Growth lead", "contacted", "standard", "linkedin", "2026-12-18", "Touch 3", "2026-12-27"),
  d("s13", "Sample Brand M · Energy", "drinks", "Contact M", "Founder", "contacted", "standard", "instagram", "2026-12-16", "Touch 3", "2026-12-26"),
  d("s14", "Sample Brand N · Lip care", "skincare", "Contact N", "Founder", "contacted", "standard", "email", "2026-12-15", "Touch 3", "2026-12-22"),
  d("s15", "Sample Brand O · Hard seltzer", "drinks", "Contact O", "CMO", "prospect", "standard", "email", "", "Find contact email", "2026-12-28"),
  d("s16", "Sample Brand P · Eye cream", "skincare", "Contact P", "Founder", "prospect", "standard", "linkedin", "", "Send connection request", "2026-12-24"),
  d("s17", "Sample Brand Q · Iced tea", "drinks", "Contact Q", "Founder", "prospect", "standard", "instagram", "", "First DM", "2026-12-24"),
  d("s18", "Sample Brand R · Mask", "skincare", "Contact R", "Founder", "prospect", "standard", "email", "", "First email", "2026-12-26"),
  d("s19", "Sample Brand S · Shrub", "drinks", "Contact S", "Founder", "prospect", "standard", "email", "", "First email", "2026-12-29"),
  d("s20", "Sample Brand T · Deodorant", "skincare", "Contact T", "Founder", "prospect", "standard", "linkedin", "", "Send connection request", "2026-12-30"),
  d("s21", "Sample Brand U · Wine spritz", "drinks", "Contact U", "Founder", "lost", "standard", "email", "2026-12-08", "", "", { lostAt: "proposal" }),
  d("s22", "Sample Brand V · Scrub", "skincare", "Contact V", "Founder", "lost", "standard", "linkedin", "2026-12-05", "", "", { lostAt: "replied" }),
];

const stageIndex = (deal: Deal) =>
  STAGES.indexOf(deal.stage === "lost" ? (deal.lostAt ?? "prospect") : deal.stage);

export const isOpen = (deal: Deal) => deal.stage !== "won" && deal.stage !== "lost";

/** How many deals reached each stage: the funnel. */
export const FUNNEL = STAGES.map((stage, index) => ({
  label: STAGE_LABEL[stage],
  stage,
  value: DEALS.filter((deal) => stageIndex(deal) >= index).length,
}));

export const dealValue = (deal: Deal) => TIER_PRICE[deal.tier];

const openDeals = DEALS.filter(isOpen);
const wonDeals = DEALS.filter((deal) => deal.stage === "won");
/** Prospects are a list, not a pipeline: value counts from first contact. */
const workedOpen = openDeals.filter((deal) => deal.stage !== "prospect");

export const PIPELINE_KPIS = [
  {
    hint: `${workedOpen.length} open deals past prospect`,
    id: "pipeline",
    label: "Open pipeline",
    value: workedOpen.reduce((sum, deal) => sum + dealValue(deal), 0),
    format: "currency",
  },
  {
    hint: `${wonDeals.length} sprints sold`,
    id: "won",
    label: "Won",
    value: wonDeals.reduce((sum, deal) => sum + dealValue(deal), 0),
    format: "currency",
  },
  {
    hint: `${wonDeals.filter((deal) => deal.care).length} on Care`,
    id: "care",
    label: "Care retainers / mo",
    value:
      wonDeals.filter((deal) => deal.care).length * OFFER.care.monthly,
    format: "currency",
  },
  {
    hint: "of the 3 founding slots",
    id: "founding",
    label: "Founding slots used",
    value: wonDeals.filter((deal) => deal.tier === "founding").length,
    format: "slots",
  },
] as const;

/** Due today or overdue, then the next few, soonest first. */
export const FOLLOW_UPS = openDeals
  .filter((deal) => deal.nextDate)
  .concat(wonDeals.filter((deal) => deal.nextDate))
  .sort((a, b) => a.nextDate.localeCompare(b.nextDate));

export const VERTICAL_MIX = (["drinks", "skincare"] as Vertical[]).map(
  (vertical) => ({
    label: VERTICAL_LABEL[vertical],
    open: openDeals.filter((deal) => deal.vertical === vertical).length,
    value: DEALS.filter(
      (deal) => deal.vertical === vertical && deal.stage !== "lost",
    ).length,
    vertical,
  }),
);

/* -------------------------------------------------------------------------- */
/*                                  Outreach                                  */
/* -------------------------------------------------------------------------- */

export interface Sequence {
  active: boolean;
  booked: number;
  channel: Channel;
  enrolled: number;
  id: string;
  name: string;
  /** Distinct people who opened at least once (email only). */
  opened?: number;
  replied: number;
  sent: number;
  steps: { day: number; label: string }[];
}

export const SEQUENCES: Sequence[] = [
  {
    active: true,
    booked: 2,
    channel: "email",
    enrolled: 9,
    id: "seq-drinks",
    name: "Drinks founders · cold email",
    opened: 7,
    replied: 3,
    sent: 21,
    steps: [
      { day: 0, label: "Intro + a 15s ad cut for their product" },
      { day: 3, label: "The landing page idea, one screenshot" },
      { day: 7, label: "Founding price, 3 slots" },
      { day: 14, label: "Close the loop" },
    ],
  },
  {
    active: true,
    booked: 1,
    channel: "linkedin",
    enrolled: 6,
    id: "seq-skincare-li",
    name: "Skincare founders · LinkedIn",
    replied: 2,
    sent: 11,
    steps: [
      { day: 0, label: "Connection request, no pitch" },
      { day: 2, label: "Thanks + one observation on their ads" },
      { day: 6, label: "Offer a free ad concept" },
    ],
  },
  {
    active: false,
    booked: 0,
    channel: "instagram",
    enrolled: 4,
    id: "seq-ig",
    name: "Instagram DM · test",
    replied: 1,
    sent: 6,
    steps: [
      { day: 0, label: "Reply to a story, then DM" },
      { day: 4, label: "Send the concept" },
    ],
  },
];

export type TouchStatus = "scheduled" | "sent" | "opened" | "replied" | "bounced";

export const TOUCH_STATUS_LABEL: Record<TouchStatus, string> = {
  bounced: "Bounced",
  opened: "Opened",
  replied: "Replied",
  scheduled: "Scheduled",
  sent: "Sent",
};

export interface Touch {
  dealId: string;
  /** ISO date sent, or due when scheduled. */
  date: string;
  id: string;
  sequenceId: string;
  status: TouchStatus;
  step: number;
}

export const TOUCHES: Touch[] = [
  { dealId: "s07", date: "2026-12-22", id: "t01", sequenceId: "seq-drinks", status: "replied", step: 2 },
  { dealId: "s08", date: "2026-12-21", id: "t02", sequenceId: "seq-ig", status: "replied", step: 1 },
  { dealId: "s10", date: "2026-12-20", id: "t03", sequenceId: "seq-skincare-li", status: "opened", step: 1 },
  { dealId: "s11", date: "2026-12-19", id: "t04", sequenceId: "seq-drinks", status: "opened", step: 1 },
  { dealId: "s12", date: "2026-12-18", id: "t05", sequenceId: "seq-skincare-li", status: "sent", step: 2 },
  { dealId: "s13", date: "2026-12-16", id: "t06", sequenceId: "seq-ig", status: "sent", step: 2 },
  { dealId: "s14", date: "2026-12-15", id: "t07", sequenceId: "seq-drinks", status: "bounced", step: 2 },
  { dealId: "s09", date: "2026-12-17", id: "t08", sequenceId: "seq-skincare-li", status: "replied", step: 3 },
  { dealId: "s10", date: "2026-12-24", id: "t09", sequenceId: "seq-skincare-li", status: "scheduled", step: 2 },
  { dealId: "s11", date: "2026-12-23", id: "t10", sequenceId: "seq-drinks", status: "scheduled", step: 2 },
  { dealId: "s18", date: "2026-12-26", id: "t11", sequenceId: "seq-drinks", status: "scheduled", step: 1 },
  { dealId: "s19", date: "2026-12-29", id: "t12", sequenceId: "seq-drinks", status: "scheduled", step: 1 },
];

export const dealById = (id: string) => DEALS.find((deal) => deal.id === id);
export const sequenceById = (id: string) =>
  SEQUENCES.find((sequence) => sequence.id === id);

const sentTotal = SEQUENCES.reduce((sum, s) => sum + s.sent, 0);
const enrolledTotal = SEQUENCES.reduce((sum, s) => sum + s.enrolled, 0);
const repliedTotal = SEQUENCES.reduce((sum, s) => sum + s.replied, 0);
const bookedTotal = SEQUENCES.reduce((sum, s) => sum + s.booked, 0);

export const OUTREACH_KPIS = [
  { id: "sent", label: "Messages sent", value: sentTotal, format: "number" },
  { id: "people", label: "People in sequences", value: enrolledTotal, format: "number" },
  { id: "reply", label: "Reply rate", value: repliedTotal / enrolledTotal, format: "percent" },
  { id: "booked", label: "Calls booked", value: bookedTotal, format: "number" },
] as const;

/* -------------------------------------------------------------------------- */
/*                                 Formatting                                 */
/* -------------------------------------------------------------------------- */

const usd = new Intl.NumberFormat("en-US", {
  currency: "USD",
  maximumFractionDigits: 0,
  style: "currency",
});
const pct = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
  style: "percent",
});
const short = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export const fmtUsd = (value: number) => usd.format(value);
export const fmtPct = (value: number) => pct.format(value);
export const fmtDay = (iso: string) =>
  iso ? short.format(new Date(`${iso}T00:00:00Z`)) : "—";

/** "Overdue", "Today", "Tomorrow" or the date. */
export const dueLabel = (iso: string) => {
  if (!iso) {
    return "—";
  }
  if (iso < TODAY) {
    return "Overdue";
  }
  if (iso === TODAY) {
    return "Today";
  }
  const tomorrow = new Date(`${TODAY}T00:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  if (iso === tomorrow.toISOString().slice(0, 10)) {
    return "Tomorrow";
  }
  return fmtDay(iso);
};
