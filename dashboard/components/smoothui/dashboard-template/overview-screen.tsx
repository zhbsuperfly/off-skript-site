"use client";

import PieChart, { PieCenter, PieSlice } from "@/components/smoothui/pie-chart";
import SmoothButton from "@/components/smoothui/smooth-button";
import { cn } from "@/lib/utils";
import type { PipelineSnapshot } from "@/lib/pipeline/types";
import type { AppScreen } from "./dashboard-data";
import {
  Card,
  ScreenBody,
  ScreenHeader,
  SectionHeader,
} from "./dashboard-ui";
import { fmtDay, fmtUsd, fmtUsdOrDash } from "./pipeline-data";
import { SourceBadge } from "./source-badge";

const SWATCH = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
];

export interface OverviewScreenProps {
  onNavigate: (screen: AppScreen) => void;
  snapshot: PipelineSnapshot;
}

export const OverviewScreen = ({
  onNavigate,
  snapshot,
}: OverviewScreenProps) => {
  const maxStageCount = Math.max(1, ...snapshot.stages.map((stage) => stage.count));
  const channelData = snapshot.leadsByChannel.map((item) => ({
    label: item.channel,
    value: item.count,
  }));
  const followUps = snapshot.leads
    .filter((lead) => lead.nextStep)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));
  const latestWeek = snapshot.weekly.at(-1)?.weekStarting;
  const weekRows = latestWeek
    ? snapshot.weekly.filter((row) => row.weekStarting === latestWeek)
    : [];

  const kpis = [
    {
      id: "open",
      label: "Open pipeline",
      value: fmtUsd(snapshot.openPipelineValue),
      hint: `${snapshot.openLeadCount} open leads`,
    },
    {
      id: "booked",
      label: "Booked revenue",
      value: fmtUsd(snapshot.bookedRevenue),
      hint: `${snapshot.wins.length} wins`,
    },
    {
      id: "paid",
      label: "Paid",
      value: fmtUsd(snapshot.paidRevenue),
      hint: `${snapshot.unpaidWins} unpaid`,
    },
    {
      id: "leads",
      label: "Leads",
      value: String(snapshot.leads.length),
      hint: `${snapshot.leadsByChannel.length} channels`,
    },
  ];

  return (
    <ScreenBody>
      <ScreenHeader
        actions={
          <SmoothButton
            onClick={() => onNavigate("pipeline")}
            type="button"
            variant="candy"
          >
            Open pipeline
          </SmoothButton>
        }
        description="Read from the Tilt State Pipeline sheet. The sheet stays the source of truth."
        title={
          <span className="flex flex-wrap items-center gap-3">
            Overview
            <SourceBadge source={snapshot.source} />
          </span>
        }
      />

      {snapshot.message ? (
        <p className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm">
          {snapshot.message}
        </p>
      ) : null}

      <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.id}>
            <dt className="font-medium text-muted-foreground text-sm">
              {kpi.label}
            </dt>
            <dd className="mt-2 font-semibold text-3xl tabular-nums tracking-tight">
              {kpi.value}
            </dd>
            <dd className="mt-1 text-muted-foreground text-sm">{kpi.hint}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="funnel-heading" className="min-w-0">
          <SectionHeader
            action={
              <SmoothButton
                className="h-auto p-0"
                color="accent"
                onClick={() => onNavigate("pipeline")}
                type="button"
                variant="link"
              >
                Open pipeline
              </SmoothButton>
            }
            description="How many leads sit in each stage right now, with the value on those rows."
            title={<span id="funnel-heading">Pipeline by stage</span>}
          />
          {snapshot.stages.length === 0 ? (
            <p className="mt-6 text-muted-foreground text-sm">
              No leads on the Leads tab yet.
            </p>
          ) : (
            <ol className="mt-6 flex flex-col gap-3">
              {snapshot.stages.map((stage) => (
                <li key={stage.stage}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate font-medium">{stage.stage}</span>
                    <span className="shrink-0 tabular-nums">
                      {stage.count}
                      <span className="ml-2 text-muted-foreground">
                        {fmtUsd(stage.value)}
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-chart-1"
                      style={{
                        width: `${(stage.count / maxStageCount) * 100}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="due-heading" className="min-w-0">
          <div className="flex items-center justify-between gap-2 border-border border-b pb-5">
            <h2 className="font-semibold text-lg" id="due-heading">
              Next steps
            </h2>
            <span className="text-muted-foreground text-sm">
              {followUps.length} with a next step
            </span>
          </div>
          {followUps.length === 0 ? (
            <p className="mt-4 text-muted-foreground text-sm">
              No next steps logged yet.
            </p>
          ) : (
            <ul className="mt-2 flex flex-col">
              {followUps.slice(0, 7).map((lead) => (
                <li className="flex items-start gap-3 py-3" key={lead.id}>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-sm">
                      {lead.nextStep}
                    </span>
                    <span className="block truncate text-muted-foreground text-sm">
                      {lead.client} · {lead.stage}
                    </span>
                  </span>
                  <span className="shrink-0 text-muted-foreground text-sm tabular-nums">
                    {fmtDay(lead.date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="channel-heading">
          <SectionHeader
            description="Every lead on the Leads tab, grouped by channel."
            title={<span id="channel-heading">Leads by channel</span>}
          />
          {channelData.length === 0 ? (
            <p className="mt-6 text-muted-foreground text-sm">
              No channels to show yet.
            </p>
          ) : (
            <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row">
              <div className="w-40 shrink-0">
                <PieChart
                  aria-label="Leads by channel"
                  cornerRadius={4}
                  data={channelData}
                  innerRadius={52}
                  padAngle={0.03}
                  summary="Leads split by channel."
                >
                  {channelData.map((slice, index) => (
                    <PieSlice index={index} key={slice.label} />
                  ))}
                  <PieCenter defaultLabel="Leads" />
                </PieChart>
              </div>
              <ul className="w-full flex-1 divide-y divide-border">
                {snapshot.leadsByChannel.map((item, index) => (
                  <li
                    className="flex items-center gap-3 py-3 text-sm"
                    key={item.channel}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2.5 shrink-0 rounded-full",
                        SWATCH[index % SWATCH.length],
                      )}
                    />
                    <span className="font-medium">{item.channel}</span>
                    <span className="ml-auto font-medium tabular-nums">
                      {item.count} · {fmtUsd(item.value)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section aria-labelledby="week-heading">
          <SectionHeader
            action={
              <SmoothButton
                className="h-auto p-0"
                color="accent"
                onClick={() => onNavigate("weekly")}
                type="button"
                variant="link"
              >
                Open weekly
              </SmoothButton>
            }
            description={
              latestWeek
                ? `Targets vs actuals for the week starting ${fmtDay(latestWeek)}.`
                : "Targets vs actuals from the Weekly tab."
            }
            title={<span id="week-heading">This week</span>}
          />
          {weekRows.length === 0 ? (
            <p className="mt-6 text-muted-foreground text-sm">
              The Weekly tab has no rows yet.
            </p>
          ) : (
            <ul className="mt-2 flex flex-col">
              {weekRows.map((row) => (
                <li
                  className="flex items-center gap-3 py-3 text-sm"
                  key={row.id}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {row.channel}
                    </span>
                    <span className="block truncate text-muted-foreground">
                      Leads {row.actualLeads ?? "—"} / {row.targetLeads ?? "—"} ·
                      Wins {row.actualWins ?? "—"} / {row.targetWins ?? "—"}
                    </span>
                  </span>
                  <span className="tabular-nums">{fmtUsdOrDash(row.booked)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="wins-heading">
        <SectionHeader
          description="Booked revenue from the Wins tab."
          title={<span id="wins-heading">Wins</span>}
        />
        <Card className="mt-6">
          {snapshot.wins.length === 0 ? (
            <p className="px-5 py-8 text-muted-foreground text-sm">
              No wins logged yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[40rem] text-sm">
                <thead className="bg-muted/50 text-left text-muted-foreground text-xs">
                  <tr className="border-border border-y">
                    <th className="py-2.5 pl-5 font-medium" scope="col">
                      Client
                    </th>
                    <th className="px-3 py-2.5 font-medium" scope="col">
                      Channel
                    </th>
                    <th className="px-3 py-2.5 font-medium" scope="col">
                      Booked
                    </th>
                    <th className="px-3 py-2.5 font-medium" scope="col">
                      Paid
                    </th>
                    <th className="py-2.5 pr-5 font-medium" scope="col">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {snapshot.wins.map((win) => (
                    <tr key={win.id}>
                      <td className="py-3.5 pl-5">
                        <p className="font-medium">{win.client}</p>
                        <p className="text-muted-foreground">{win.service}</p>
                      </td>
                      <td className="px-3 py-3.5 text-muted-foreground">
                        {win.channel}
                      </td>
                      <td className="px-3 py-3.5 tabular-nums">
                        {fmtUsdOrDash(win.booked)}
                      </td>
                      <td className="px-3 py-3.5">
                        {win.paidLabel || "—"}
                      </td>
                      <td className="py-3.5 pr-5 text-muted-foreground">
                        {fmtDay(win.date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>
    </ScreenBody>
  );
};

export default OverviewScreen;
