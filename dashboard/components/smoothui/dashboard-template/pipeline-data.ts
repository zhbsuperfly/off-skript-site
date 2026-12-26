/**
 * Display helpers for the back office. Live numbers come from the Tilt State
 * Pipeline sheet through `lib/pipeline`, not from this file.
 */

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

export const fmtUsdOrDash = (value: number | null) =>
  value === null ? "—" : usd.format(value);

export const fmtPct = (value: number) => pct.format(value);

export const fmtDay = (iso: string) => {
  if (!iso) {
    return "—";
  }
  const parsed = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return short.format(parsed);
};

export const fmtCount = (value: number | null) =>
  value === null ? "—" : String(value);
