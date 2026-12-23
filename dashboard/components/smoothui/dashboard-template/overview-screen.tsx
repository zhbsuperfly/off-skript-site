"use client";

import FunnelChart from "@/components/smoothui/funnel-chart";
import PieChart, { PieCenter, PieSlice } from "@/components/smoothui/pie-chart";
import SmoothButton from "@/components/smoothui/smooth-button";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Plus } from "lucide-react";
import { useState } from "react";
import type { AppScreen } from "./dashboard-data";
import {
  SampleBadge,
  ScreenBody,
  ScreenHeader,
  SectionHeader,
} from "./dashboard-ui";
import {
  CHANNEL_LABEL,
  dueLabel,
  FOLLOW_UPS,
  FUNNEL,
  fmtPct,
  fmtUsd,
  IS_SAMPLE,
  OFFER,
  PIPELINE_KPIS,
  SEQUENCES,
  STAGE_LABEL,
  TODAY,
  VERTICAL_MIX,
} from "./pipeline-data";

const VERTICAL_SWATCH = ["bg-chart-1", "bg-chart-2"];
const VERTICAL_DATA = VERTICAL_MIX.map((item) => ({
  label: item.label,
  value: item.value,
}));

const kpiText = (kpi: (typeof PIPELINE_KPIS)[number]) =>
  kpi.format === "slots"
    ? `${kpi.value} / ${OFFER.foundingSlots}`
    : fmtUsd(kpi.value);

/** Share of the previous stage that made it to this one. */
const stepRate = (index: number) =>
  index === 0 || FUNNEL[index - 1].value === 0
    ? null
    : FUNNEL[index].value / FUNNEL[index - 1].value;

export interface OverviewScreenProps {
  onNavigate: (screen: AppScreen) => void;
}

export const OverviewScreen = ({ onNavigate }: OverviewScreenProps) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const dueCount = FOLLOW_UPS.filter((deal) => deal.nextDate <= TODAY).length;

  return (
    <ScreenBody>
      <ScreenHeader
        actions={
          <SmoothButton
            onClick={() => onNavigate("pipeline")}
            type="button"
            variant="candy"
          >
            <Plus aria-hidden="true" size={15} />
            Add lead
          </SmoothButton>
        }
        description={`${OFFER.name}, for independent drinks and skincare brands.`}
        title={
          <span className="flex flex-wrap items-center gap-3">
            Overview
            {IS_SAMPLE ? <SampleBadge /> : null}
          </span>
        }
      />

      <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {PIPELINE_KPIS.map((kpi) => (
          <div key={kpi.id}>
            <dt className="font-medium text-muted-foreground text-sm">
              {kpi.label}
            </dt>
            <dd className="mt-2 font-semibold text-3xl tabular-nums tracking-tight">
              {kpiText(kpi)}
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
            description="How many leads reached each stage, all time."
            title={<span id="funnel-heading">Sales funnel</span>}
          />
          <div className="mt-6">
            <FunnelChart
              aria-label="Sales funnel from prospect to won"
              aspectRatio="5 / 2"
              data={FUNNEL}
              hoveredIndex={hovered}
              onHoverChange={setHovered}
              summary={`${FUNNEL[0].value} leads reached prospect, ${FUNNEL.at(-1)?.value} reached won.`}
            />
          </div>
          <ol className="mt-6 grid grid-cols-3 gap-x-2 gap-y-2 text-sm sm:grid-cols-6">
            {FUNNEL.map((stage, index) => {
              const rate = stepRate(index);
              return (
                <li
                  className={cn(
                    "state-transition rounded-lg px-2 py-1.5",
                    hovered === index && "bg-muted",
                  )}
                  key={stage.stage}
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <span className="block truncate text-muted-foreground">
                    {stage.label}
                  </span>
                  <span className="block truncate font-medium tabular-nums">
                    {stage.value}
                    {rate === null ? null : (
                      <span className="ml-1.5 font-normal text-muted-foreground">
                        {fmtPct(rate)} of prev
                      </span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="due-heading" className="min-w-0">
          <div className="flex items-center justify-between gap-2 border-border border-b pb-5">
            <h2 className="font-semibold text-lg" id="due-heading">
              Follow-ups
            </h2>
            <span className="text-muted-foreground text-sm">
              {dueCount} due today or overdue
            </span>
          </div>
          <ul className="mt-2 flex flex-col">
            {FOLLOW_UPS.slice(0, 7).map((deal) => {
              const due = dueLabel(deal.nextDate);
              return (
                <li className="flex items-start gap-3 py-3" key={deal.id}>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-sm">
                      {deal.nextStep}
                    </span>
                    <span className="block truncate text-muted-foreground text-sm">
                      {deal.brand} · {STAGE_LABEL[deal.stage]}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-sm tabular-nums",
                      due === "Overdue" && "font-medium text-destructive-ink",
                      due === "Today" && "font-medium text-foreground",
                      due !== "Overdue" &&
                        due !== "Today" &&
                        "text-muted-foreground",
                    )}
                  >
                    {due}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="vertical-heading">
          <SectionHeader
            description="Leads by vertical, not counting lost."
            title={<span id="vertical-heading">Drinks vs skincare</span>}
          />
          <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row">
            <div className="w-40 shrink-0">
              <PieChart
                aria-label="Leads by vertical"
                cornerRadius={4}
                data={VERTICAL_DATA}
                innerRadius={52}
                padAngle={0.03}
                summary="Leads split between drinks and skincare brands."
              >
                {VERTICAL_DATA.map((slice, index) => (
                  <PieSlice index={index} key={slice.label} />
                ))}
                <PieCenter defaultLabel="Leads" />
              </PieChart>
            </div>
            <ul className="w-full flex-1 divide-y divide-border">
              {VERTICAL_MIX.map((item, index) => (
                <li
                  className="flex items-center gap-3 py-3 text-sm"
                  key={item.vertical}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2.5 shrink-0 rounded-full",
                      VERTICAL_SWATCH[index],
                    )}
                  />
                  <span className="font-medium">{item.label}</span>
                  <span className="text-muted-foreground">
                    {item.open} open
                  </span>
                  <span className="ml-auto font-medium tabular-nums">
                    {item.value} leads
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="seq-heading">
          <SectionHeader
            action={
              <SmoothButton
                className="h-auto p-0"
                color="accent"
                onClick={() => onNavigate("outreach")}
                type="button"
                variant="link"
              >
                Open outreach
              </SmoothButton>
            }
            description="Reply rate is people who replied over people enrolled."
            title={<span id="seq-heading">Sequences</span>}
          />
          <ul className="mt-2 flex flex-col">
            {SEQUENCES.map((sequence) => (
              <li key={sequence.id}>
                <button
                  className="group state-transition focus-ring flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left text-sm outline-none hover:bg-muted/60"
                  onClick={() => onNavigate("outreach")}
                  type="button"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {sequence.name}
                    </span>
                    <span className="block truncate text-muted-foreground">
                      {CHANNEL_LABEL[sequence.channel]} ·{" "}
                      {sequence.steps.length} steps ·{" "}
                      {sequence.active ? "Active" : "Paused"}
                    </span>
                  </span>
                  <span className="text-right tabular-nums">
                    <span className="block font-medium">
                      {fmtPct(sequence.replied / sequence.enrolled)} replied
                    </span>
                    <span className="block text-muted-foreground">
                      {sequence.booked} booked
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="state-transition shrink-0 text-muted-foreground group-hover:text-foreground"
                    size={16}
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ScreenBody>
  );
};

export default OverviewScreen;
