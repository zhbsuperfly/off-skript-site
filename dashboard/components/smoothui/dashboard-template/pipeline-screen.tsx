"use client";

import Badge from "@/components/smoothui/badge";
import Empty from "@/components/smoothui/empty";
import Input from "@/components/smoothui/input";
import Select from "@/components/smoothui/select";
import SmoothButton from "@/components/smoothui/smooth-button";
import {
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsRoot,
  TabsTab,
} from "@/components/smoothui/tabs";
import type { Lead, PipelineSnapshot } from "@/lib/pipeline/types";
import { Search, SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Card,
  Count,
  ScreenBody,
  ScreenHeader,
} from "./dashboard-ui";
import { fmtDay, fmtUsd, fmtUsdOrDash } from "./pipeline-data";
import { SourceBadge } from "./source-badge";

const isOpenLead = (lead: Lead) =>
  !/\b(won|lost|closed|dead|declined|no go)\b/i.test(lead.stage);

export const PipelineScreen = ({ snapshot }: { snapshot: PipelineSnapshot }) => {
  const stages = snapshot.stages.map((item) => item.stage);
  const [tab, setTab] = useState("open");
  const [query, setQuery] = useState("");
  const [channel, setChannel] = useState("all");

  const tabs = [
    { label: "All open", value: "open" },
    ...stages.map((stage) => ({ label: stage, value: stage })),
  ];

  const channelFilters = [
    { label: "All channels", value: "all" },
    ...snapshot.leadsByChannel.map((item) => ({
      label: item.channel,
      value: item.channel,
    })),
  ];

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    map.set("open", snapshot.leads.filter(isOpenLead).length);
    for (const lead of snapshot.leads) {
      map.set(lead.stage, (map.get(lead.stage) ?? 0) + 1);
    }
    return map;
  }, [snapshot.leads]);

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return snapshot.leads
      .filter((lead) => (tab === "open" ? isOpenLead(lead) : lead.stage === tab))
      .filter((lead) => channel === "all" || lead.channel === channel)
      .filter(
        (lead) =>
          !needle ||
          [lead.client, lead.service, lead.nextStep, lead.notes, lead.channel]
            .join(" ")
            .toLowerCase()
            .includes(needle),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [channel, query, snapshot.leads, tab]);

  const rowValue = rows.reduce((sum, lead) => sum + (lead.value ?? 0), 0);

  return (
    <ScreenBody>
      <ScreenHeader
        description="Every lead from the Leads tab, where it stands and what happens next. Read-only: edit the sheet to change a row."
        title={
          <span className="flex flex-wrap items-center gap-3">
            Pipeline
            <SourceBadge source={snapshot.source} />
          </span>
        }
      >
        <TabsRoot
          onValueChange={(value) => {
            if (typeof value === "string") setTab(value);
          }}
          value={tab}
        >
          <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
            <TabsList variant="underline">
              {tabs.map((item) => (
                <TabsTab key={item.value} value={item.value}>
                  {item.label}
                  <span className="ml-1.5 text-muted-foreground tabular-nums">
                    {counts.get(item.value) ?? 0}
                  </span>
                </TabsTab>
              ))}
              <TabsIndicator />
            </TabsList>
          </div>
          <TabsPanel className="p-0" value={tab} />
        </TabsRoot>
      </ScreenHeader>

      {snapshot.message ? (
        <p className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm">
          {snapshot.message}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {snapshot.stages.map((stage) => (
          <Card className="px-4 py-3" key={stage.stage}>
            <p className="text-muted-foreground text-sm">{stage.stage}</p>
            <p className="mt-1 font-semibold text-xl tabular-nums">
              {stage.count}
              <span className="ml-2 font-normal text-muted-foreground text-sm">
                {fmtUsd(stage.value)}
              </span>
            </p>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 max-w-sm flex-1 basis-40">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
            size={14}
          />
          <Input
            aria-label="Search leads"
            className="pl-8"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search client, service or next step"
            type="search"
            value={query}
          />
        </div>
        <div className="ml-auto w-52 shrink-0">
          <Select
            aria-label="Filter by channel"
            onValueChange={setChannel}
            options={channelFilters}
            value={channel}
          />
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-2 px-5 py-4">
          <h2 className="font-semibold text-lg">
            {tabs.find((item) => item.value === tab)?.label ?? "Leads"}
          </h2>
          <Count>
            {rows.length} {rows.length === 1 ? "lead" : "leads"}
          </Count>
          <span className="ml-auto text-muted-foreground text-sm tabular-nums">
            {fmtUsd(rowValue)} listed
          </span>
        </div>

        {rows.length === 0 ? (
          <Empty
            action={
              <SmoothButton
                onClick={() => {
                  setQuery("");
                  setChannel("all");
                }}
                type="button"
                variant="outline"
              >
                Clear filters
              </SmoothButton>
            }
            className="py-16"
            description="Try another name, or widen the channel filter."
            icon={<SearchX aria-hidden="true" />}
            title="No leads here"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[64rem] text-sm">
              <caption className="sr-only">Leads, newest first</caption>
              <thead className="bg-muted/50 text-left text-muted-foreground text-xs">
                <tr className="border-border border-y">
                  <th className="py-2.5 pl-5 font-medium" scope="col">
                    Client
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Stage
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Value
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Channel
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Date
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Next step
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((lead) => (
                  <tr className="state-transition hover:bg-muted/50" key={lead.id}>
                    <td className="py-4 pl-5">
                      <p className="truncate font-medium">{lead.client}</p>
                      <p className="truncate text-muted-foreground">
                        {lead.service || "—"}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <Badge className="bg-card font-medium" variant="outline">
                        {lead.stage}
                      </Badge>
                    </td>
                    <td className="px-3 py-4 tabular-nums">
                      {fmtUsdOrDash(lead.value)}
                    </td>
                    <td className="px-3 py-4 text-muted-foreground">
                      {lead.channel}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-muted-foreground">
                      {fmtDay(lead.date)}
                    </td>
                    <td className="px-3 py-4">
                      {lead.nextStep ? (
                        <>
                          <p className="truncate">{lead.nextStep}</p>
                          {lead.notes ? (
                            <p className="truncate text-muted-foreground">
                              {lead.notes}
                            </p>
                          ) : null}
                        </>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </ScreenBody>
  );
};

export default PipelineScreen;
