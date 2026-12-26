/** Raw tab values as returned by the Sheets API: first row is headers. */
export type SheetTable = string[][];

export type PipelineSource = "sheet" | "fixture" | "disconnected" | "error";

export interface Lead {
  id: string;
  date: string;
  channel: string;
  client: string;
  service: string;
  /** Null when the sheet cell is empty or unreadable. */
  value: number | null;
  stage: string;
  nextStep: string;
  notes: string;
}

export interface Win {
  id: string;
  date: string;
  channel: string;
  client: string;
  service: string;
  booked: number | null;
  paid: boolean | null;
  paidLabel: string;
  notes: string;
}

export interface WeeklyRow {
  id: string;
  weekStarting: string;
  channel: string;
  targetLeads: number | null;
  actualLeads: number | null;
  targetProposals: number | null;
  actualProposals: number | null;
  targetWins: number | null;
  actualWins: number | null;
  booked: number | null;
}

export interface ChannelRow {
  id: string;
  channel: string;
  status: string;
  weeklyTarget: string;
  nextMove: string;
}

export interface StageStat {
  stage: string;
  count: number;
  value: number;
}

export interface ChannelStat {
  channel: string;
  count: number;
  value: number;
}

export interface PipelineSnapshot {
  source: PipelineSource;
  /** ISO timestamp of this read. */
  fetchedAt: string;
  sheetTitle: string;
  message: string | null;
  warnings: string[];
  leads: Lead[];
  wins: Win[];
  weekly: WeeklyRow[];
  channels: ChannelRow[];
  stages: StageStat[];
  leadsByChannel: ChannelStat[];
  openLeadCount: number;
  openPipelineValue: number;
  bookedRevenue: number;
  paidRevenue: number;
  unpaidWins: number;
}
