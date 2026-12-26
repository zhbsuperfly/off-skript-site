"use client";

import Meter from "@/components/smoothui/meter";
import type { PipelineSnapshot } from "@/lib/pipeline/types";
import {
  Card,
  ScreenBody,
  ScreenHeader,
  SectionHeader,
} from "./dashboard-ui";
import { fmtCount, fmtDay, fmtUsd, fmtUsdOrDash } from "./pipeline-data";
import { SourceBadge } from "./source-badge";

const ratio = (actual: number | null, target: number | null) => {
  if (actual === null || target === null || target <= 0) {
    return 0;
  }
  return Math.min(1, actual / target);
};

export const WeeklyScreen = ({ snapshot }: { snapshot: PipelineSnapshot }) => {
  const weeks = [...new Set(snapshot.weekly.map((row) => row.weekStarting))].sort();
  const latest = weeks.at(-1);
  const latestRows = latest
    ? snapshot.weekly.filter((row) => row.weekStarting === latest)
    : [];
  const bookedThisWeek = latestRows.reduce(
    (sum, row) => sum + (row.booked ?? 0),
    0,
  );

  return (
    <ScreenBody>
      <ScreenHeader
        description="Targets vs actuals from the Weekly tab, plus channel status from Channels."
        title={
          <span className="flex flex-wrap items-center gap-3">
            Weekly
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
        <div>
          <dt className="font-medium text-muted-foreground text-sm">
            Latest week
          </dt>
          <dd className="mt-2 font-semibold text-3xl tracking-tight">
            {latest ? fmtDay(latest) : "—"}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-muted-foreground text-sm">
            Channels this week
          </dt>
          <dd className="mt-2 font-semibold text-3xl tabular-nums tracking-tight">
            {latestRows.length}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-muted-foreground text-sm">
            Booked this week
          </dt>
          <dd className="mt-2 font-semibold text-3xl tabular-nums tracking-tight">
            {fmtUsd(bookedThisWeek)}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-muted-foreground text-sm">
            Booked all time
          </dt>
          <dd className="mt-2 font-semibold text-3xl tabular-nums tracking-tight">
            {fmtUsd(snapshot.bookedRevenue)}
          </dd>
        </div>
      </dl>

      <section aria-labelledby="weekly-heading">
        <SectionHeader
          description="Each row is one channel in one week."
          title={<span id="weekly-heading">Targets vs actuals</span>}
        />
        <Card className="mt-6">
          {snapshot.weekly.length === 0 ? (
            <p className="px-5 py-8 text-muted-foreground text-sm">
              The Weekly tab has no rows yet. Add a week in the sheet and it
              will show up here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[56rem] text-sm">
                <thead className="bg-muted/50 text-left text-muted-foreground text-xs">
                  <tr className="border-border border-y">
                    <th className="py-2.5 pl-5 font-medium" scope="col">
                      Week
                    </th>
                    <th className="px-3 py-2.5 font-medium" scope="col">
                      Channel
                    </th>
                    <th className="px-3 py-2.5 font-medium" scope="col">
                      Leads
                    </th>
                    <th className="px-3 py-2.5 font-medium" scope="col">
                      Proposals
                    </th>
                    <th className="px-3 py-2.5 font-medium" scope="col">
                      Wins
                    </th>
                    <th className="py-2.5 pr-5 font-medium" scope="col">
                      Booked
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {snapshot.weekly.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3.5 pl-5 text-muted-foreground">
                        {fmtDay(row.weekStarting)}
                      </td>
                      <td className="px-3 py-3.5 font-medium">{row.channel}</td>
                      <td className="px-3 py-3.5">
                        <p className="tabular-nums">
                          {fmtCount(row.actualLeads)} / {fmtCount(row.targetLeads)}
                        </p>
                        <Meter
                          aria-label={`${row.channel} leads vs target`}
                          className="mt-1"
                          value={ratio(row.actualLeads, row.targetLeads) * 100}
                        />
                      </td>
                      <td className="px-3 py-3.5 tabular-nums">
                        {fmtCount(row.actualProposals)} /{" "}
                        {fmtCount(row.targetProposals)}
                      </td>
                      <td className="px-3 py-3.5 tabular-nums">
                        {fmtCount(row.actualWins)} / {fmtCount(row.targetWins)}
                      </td>
                      <td className="py-3.5 pr-5 tabular-nums">
                        {fmtUsdOrDash(row.booked)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>

      <section aria-labelledby="channels-heading">
        <SectionHeader
          description="Status and weekly target from the Channels tab."
          title={<span id="channels-heading">Channels</span>}
        />
        {snapshot.channels.length === 0 ? (
          <p className="mt-6 text-muted-foreground text-sm">
            No channel rows to show.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {snapshot.channels.map((channel) => (
              <Card className="p-5" key={channel.id}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold">{channel.channel}</h3>
                  <span className="text-muted-foreground text-sm">
                    {channel.status || "—"}
                  </span>
                </div>
                {channel.weeklyTarget ? (
                  <p className="mt-3 text-sm">{channel.weeklyTarget}</p>
                ) : null}
                {channel.nextMove ? (
                  <p className="mt-2 text-muted-foreground text-sm">
                    {channel.nextMove}
                  </p>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </section>
    </ScreenBody>
  );
};

export default WeeklyScreen;
