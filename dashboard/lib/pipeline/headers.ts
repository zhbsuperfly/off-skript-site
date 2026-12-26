/**
 * Map sheet columns by header name, not position, so a new column in the
 * middle of a tab does not shift every field.
 */

export const normalizeHeader = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export type ColumnMap = Record<string, number>;

export const mapColumns = (
  headerRow: string[] | undefined,
  aliases: Record<string, readonly string[]>,
): { columns: ColumnMap; missing: string[] } => {
  const headers = (headerRow ?? []).map(normalizeHeader);
  const columns: ColumnMap = {};
  const missing: string[] = [];

  for (const [field, names] of Object.entries(aliases)) {
    const wanted = names.map(normalizeHeader);
    const index = headers.findIndex((header) => wanted.includes(header));
    if (index === -1) {
      missing.push(field);
    } else {
      columns[field] = index;
    }
  }

  return { columns, missing };
};

export const cell = (
  row: string[] | undefined,
  columns: ColumnMap,
  field: string,
) => {
  const index = columns[field];
  if (index === undefined || !row) {
    return "";
  }
  return String(row[index] ?? "").trim();
};

export const LEAD_ALIASES = {
  date: ["date", "day", "added", "logged"],
  channel: ["channel", "source"],
  client: ["client", "brand", "company", "name", "lead"],
  service: ["service", "offer", "project", "work"],
  value: ["value", "value $", "value usd", "amount", "deal value", "price"],
  stage: ["stage", "status", "pipeline stage"],
  nextStep: ["next step", "next", "follow up", "followup"],
  notes: ["notes", "note", "comments"],
} as const;

export const WIN_ALIASES = {
  date: ["date", "day", "won on"],
  channel: ["channel", "source"],
  client: ["client", "brand", "company", "name"],
  service: ["service", "offer", "project"],
  booked: ["booked", "booked $", "booked usd", "amount", "value"],
  paid: ["paid", "paid?", "payment"],
  notes: ["notes", "note"],
} as const;

export const WEEKLY_ALIASES = {
  weekStarting: ["week starting", "week", "week start", "starting"],
  channel: ["channel", "source"],
  targetLeads: ["target leads", "leads target"],
  actualLeads: ["actual leads", "leads actual", "leads"],
  targetProposals: ["target proposals", "proposals target"],
  actualProposals: ["actual proposals", "proposals actual", "proposals"],
  targetWins: ["target wins", "wins target"],
  actualWins: ["actual wins", "wins actual", "wins"],
  booked: ["booked", "booked $", "booked usd", "revenue"],
} as const;

export const CHANNEL_ALIASES = {
  channel: ["channel", "source", "name"],
  status: ["status"],
  weeklyTarget: [
    "zach s weekly target leads proposals or posts",
    "weekly target",
    "target",
  ],
  nextMove: ["zach s next move", "next move", "next step"],
} as const;
