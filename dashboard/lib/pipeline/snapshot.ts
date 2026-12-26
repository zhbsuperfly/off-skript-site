import {
  channelStats,
  isOpenLead,
  parseChannels,
  parseLeads,
  parseWeekly,
  parseWins,
  stageStats,
  sumMoney,
} from "./parse";
import type { PipelineSnapshot, PipelineSource, SheetTable } from "./types";

export const emptySnapshot = (
  source: PipelineSource,
  message: string | null,
): PipelineSnapshot => ({
  source,
  fetchedAt: new Date().toISOString(),
  sheetTitle: "Tilt State Pipeline",
  message,
  warnings: [],
  leads: [],
  wins: [],
  weekly: [],
  channels: [],
  stages: [],
  leadsByChannel: [],
  openLeadCount: 0,
  openPipelineValue: 0,
  bookedRevenue: 0,
  paidRevenue: 0,
  unpaidWins: 0,
});

export const snapshotFromTables = (
  tables: {
    Leads: SheetTable;
    Wins: SheetTable;
    Weekly: SheetTable;
    Channels?: SheetTable;
  },
  source: PipelineSource,
  message: string | null = null,
): PipelineSnapshot => {
  const leadsParsed = parseLeads(tables.Leads);
  const winsParsed = parseWins(tables.Wins);
  const weeklyParsed = parseWeekly(tables.Weekly);
  const channelsParsed = parseChannels(tables.Channels ?? []);
  const leads = leadsParsed.leads;
  const wins = winsParsed.wins;
  const openLeads = leads.filter(isOpenLead);

  return {
    source,
    fetchedAt: new Date().toISOString(),
    sheetTitle: "Tilt State Pipeline",
    message,
    warnings: [
      ...leadsParsed.warnings,
      ...winsParsed.warnings,
      ...weeklyParsed.warnings,
      ...channelsParsed.warnings,
    ],
    leads,
    wins,
    weekly: weeklyParsed.weekly,
    channels: channelsParsed.channels,
    stages: stageStats(leads),
    leadsByChannel: channelStats(leads),
    openLeadCount: openLeads.length,
    openPipelineValue: sumMoney(openLeads.map((lead) => lead.value)),
    bookedRevenue: sumMoney(wins.map((win) => win.booked)),
    paidRevenue: sumMoney(
      wins.filter((win) => win.paid === true).map((win) => win.booked),
    ),
    unpaidWins: wins.filter((win) => win.paid !== true).length,
  };
};
