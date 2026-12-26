import {
  CHANNEL_ALIASES,
  cell,
  LEAD_ALIASES,
  mapColumns,
  WEEKLY_ALIASES,
  WIN_ALIASES,
} from "./headers";
import type {
  ChannelRow,
  ChannelStat,
  Lead,
  SheetTable,
  StageStat,
  WeeklyRow,
  Win,
} from "./types";

const CLOSED_STAGE = /\b(won|lost|closed|dead|declined|no go)\b/i;

export const parseMoney = (raw: string): number | null => {
  const text = raw.trim();
  if (!text) {
    return null;
  }
  const negative = /^\(.*\)$/.test(text) || text.startsWith("-");
  const cleaned = text.replace(/[^0-9.]/g, "");
  if (!cleaned) {
    return null;
  }
  const value = Number(cleaned);
  if (!Number.isFinite(value)) {
    return null;
  }
  return negative ? -value : value;
};

export const parseCount = (raw: string): number | null => {
  const text = raw.trim();
  if (!text) {
    return null;
  }
  const value = Number(text.replace(/,/g, ""));
  return Number.isFinite(value) ? value : parseMoney(text);
};

export const parsePaid = (
  raw: string,
): { paid: boolean | null; label: string } => {
  const label = raw.trim();
  if (!label) {
    return { paid: null, label: "" };
  }
  const normalized = label.toLowerCase();
  if (["yes", "y", "true", "paid", "1"].includes(normalized)) {
    return { paid: true, label };
  }
  if (["no", "n", "false", "unpaid", "0"].includes(normalized)) {
    return { paid: false, label };
  }
  return { paid: null, label };
};

const isBlankRow = (row: string[] | undefined) =>
  !row || row.every((value) => String(value ?? "").trim() === "");

const dataRows = (table: SheetTable) => table.slice(1).filter((row) => !isBlankRow(row));

export const parseLeads = (
  table: SheetTable,
): { leads: Lead[]; warnings: string[] } => {
  const { columns, missing } = mapColumns(table[0], LEAD_ALIASES);
  const warnings = missing.map((field) => `Leads tab is missing a "${field}" column.`);
  const leads = dataRows(table).map((row, index) => ({
    id: `lead-${index + 1}`,
    date: cell(row, columns, "date"),
    channel: cell(row, columns, "channel") || "Unknown",
    client: cell(row, columns, "client") || "Untitled lead",
    service: cell(row, columns, "service"),
    value: parseMoney(cell(row, columns, "value")),
    stage: cell(row, columns, "stage") || "Unspecified",
    nextStep: cell(row, columns, "nextStep"),
    notes: cell(row, columns, "notes"),
  }));
  return { leads, warnings };
};

export const parseWins = (
  table: SheetTable,
): { wins: Win[]; warnings: string[] } => {
  const { columns, missing } = mapColumns(table[0], WIN_ALIASES);
  const warnings = missing.map((field) => `Wins tab is missing a "${field}" column.`);
  const wins = dataRows(table).map((row, index) => {
    const paid = parsePaid(cell(row, columns, "paid"));
    return {
      id: `win-${index + 1}`,
      date: cell(row, columns, "date"),
      channel: cell(row, columns, "channel") || "Unknown",
      client: cell(row, columns, "client") || "Untitled win",
      service: cell(row, columns, "service"),
      booked: parseMoney(cell(row, columns, "booked")),
      paid: paid.paid,
      paidLabel: paid.label,
      notes: cell(row, columns, "notes"),
    };
  });
  return { wins, warnings };
};

export const parseWeekly = (
  table: SheetTable,
): { weekly: WeeklyRow[]; warnings: string[] } => {
  const { columns, missing } = mapColumns(table[0], WEEKLY_ALIASES);
  const warnings = missing.map(
    (field) => `Weekly tab is missing a "${field}" column.`,
  );
  const weekly = dataRows(table).map((row, index) => ({
    id: `week-${index + 1}`,
    weekStarting: cell(row, columns, "weekStarting"),
    channel: cell(row, columns, "channel") || "Unknown",
    targetLeads: parseCount(cell(row, columns, "targetLeads")),
    actualLeads: parseCount(cell(row, columns, "actualLeads")),
    targetProposals: parseCount(cell(row, columns, "targetProposals")),
    actualProposals: parseCount(cell(row, columns, "actualProposals")),
    targetWins: parseCount(cell(row, columns, "targetWins")),
    actualWins: parseCount(cell(row, columns, "actualWins")),
    booked: parseMoney(cell(row, columns, "booked")),
  }));
  return { weekly, warnings };
};

export const parseChannels = (
  table: SheetTable,
): { channels: ChannelRow[]; warnings: string[] } => {
  if (!table.length) {
    return { channels: [], warnings: [] };
  }
  const { columns, missing } = mapColumns(table[0], CHANNEL_ALIASES);
  const warnings = missing
    .filter((field) => field === "channel")
    .map((field) => `Channels tab is missing a "${field}" column.`);
  const channels = dataRows(table)
    .map((row, index) => ({
      id: `channel-${index + 1}`,
      channel: cell(row, columns, "channel"),
      status: cell(row, columns, "status"),
      weeklyTarget: cell(row, columns, "weeklyTarget"),
      nextMove: cell(row, columns, "nextMove"),
    }))
    .filter((row) => row.channel && !/^planning notes/i.test(row.channel));
  return { channels, warnings };
};

export const isOpenLead = (lead: Lead) => !CLOSED_STAGE.test(lead.stage);

const STAGE_ORDER = [
  "new / prospect",
  "prospect",
  "researching",
  "seeding",
  "contacted",
  "connection pending",
  "replied",
  "call",
  "call booked",
  "proposal",
  "proposal sent",
  "won",
  "lost",
  "unspecified",
];

export const stageStats = (leads: Lead[]): StageStat[] => {
  const map = new Map<string, StageStat>();
  for (const lead of leads) {
    const current = map.get(lead.stage) ?? {
      stage: lead.stage,
      count: 0,
      value: 0,
    };
    current.count += 1;
    current.value += lead.value ?? 0;
    map.set(lead.stage, current);
  }
  return [...map.values()].sort((a, b) => {
    const ai = STAGE_ORDER.indexOf(a.stage.toLowerCase());
    const bi = STAGE_ORDER.indexOf(b.stage.toLowerCase());
    if (ai === -1 && bi === -1) {
      return a.stage.localeCompare(b.stage);
    }
    if (ai === -1) {
      return 1;
    }
    if (bi === -1) {
      return -1;
    }
    return ai - bi;
  });
};

export const channelStats = (leads: Lead[]): ChannelStat[] => {
  const map = new Map<string, ChannelStat>();
  for (const lead of leads) {
    const current = map.get(lead.channel) ?? {
      channel: lead.channel,
      count: 0,
      value: 0,
    };
    current.count += 1;
    current.value += lead.value ?? 0;
    map.set(lead.channel, current);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.channel.localeCompare(b.channel));
};

export const sumMoney = (values: Array<number | null>) =>
  values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
