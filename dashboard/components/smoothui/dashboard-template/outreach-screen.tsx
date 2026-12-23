"use client";

import Badge from "@/components/smoothui/badge";
import FunnelChart from "@/components/smoothui/funnel-chart";
import SmoothButton from "@/components/smoothui/smooth-button";
import Switch from "@/components/smoothui/switch";
import { toast } from "@/components/smoothui/toast";
import { cn } from "@/lib/utils";
import { AtSign, BriefcaseBusiness, Mail, MessageCircle } from "lucide-react";
import { useState } from "react";
import {
  Card,
  SampleBadge,
  ScreenBody,
  ScreenHeader,
  SectionHeader,
} from "./dashboard-ui";
import {
  type Channel,
  CHANNEL_LABEL,
  dealById,
  dueLabel,
  fmtDay,
  fmtPct,
  IS_SAMPLE,
  OUTREACH_KPIS,
  SEQUENCES,
  type Sequence,
  sequenceById,
  TOUCH_STATUS_LABEL,
  TOUCHES,
  type TouchStatus,
} from "./pipeline-data";

const CHANNEL_ICON: Record<Channel, typeof Mail> = {
  email: Mail,
  instagram: MessageCircle,
  linkedin: BriefcaseBusiness,
};

const TOUCH_TONE: Record<TouchStatus, string> = {
  bounced: "text-destructive-ink",
  opened: "text-foreground",
  replied: "border-transparent bg-chart-1 text-white",
  scheduled: "text-muted-foreground",
  sent: "text-muted-foreground",
};

const kpiText = (kpi: (typeof OUTREACH_KPIS)[number]) =>
  kpi.format === "percent" ? fmtPct(kpi.value) : String(kpi.value);

const totals = SEQUENCES.reduce(
  (sum, s) => ({
    booked: sum.booked + s.booked,
    enrolled: sum.enrolled + s.enrolled,
    replied: sum.replied + s.replied,
  }),
  { booked: 0, enrolled: 0, replied: 0 },
);

const OUTREACH_FUNNEL = [
  { label: "Enrolled", value: totals.enrolled },
  { label: "Replied", value: totals.replied },
  { label: "Call booked", value: totals.booked },
];

const upcoming = TOUCHES.filter((touch) => touch.status === "scheduled").sort(
  (a, b) => a.date.localeCompare(b.date),
);
const recent = TOUCHES.filter((touch) => touch.status !== "scheduled").sort(
  (a, b) => b.date.localeCompare(a.date),
);

export const OutreachScreen = () => {
  const [sequences, setSequences] = useState<Sequence[]>(SEQUENCES);

  const toggle = (id: string, active: boolean) => {
    setSequences((current) =>
      current.map((s) => (s.id === id ? { ...s, active } : s)),
    );
    const name = sequences.find((s) => s.id === id)?.name ?? "Sequence";
    toast(active ? "Sequence resumed" : "Sequence paused", {
      description: `${name}. Saved in this tab only.`,
    });
  };

  return (
    <ScreenBody>
      <ScreenHeader
        description="Sequences, every touch, and what goes out next."
        title={
          <span className="flex flex-wrap items-center gap-3">
            Outreach
            {IS_SAMPLE ? <SampleBadge /> : null}
          </span>
        }
      />

      <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {OUTREACH_KPIS.map((kpi) => (
          <div key={kpi.id}>
            <dt className="font-medium text-muted-foreground text-sm">
              {kpi.label}
            </dt>
            <dd className="mt-2 font-semibold text-3xl tabular-nums tracking-tight">
              {kpiText(kpi)}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="outreach-funnel-heading" className="min-w-0">
          <SectionHeader
            description="Everyone enrolled in a sequence, across channels."
            title={
              <span id="outreach-funnel-heading">From first touch to call</span>
            }
          />
          <div className="mt-6">
            <FunnelChart
              aria-label="Outreach funnel from enrolled to call booked"
              aspectRatio="3 / 1"
              color="chart-2"
              data={OUTREACH_FUNNEL}
              summary={`${totals.enrolled} people enrolled, ${totals.replied} replied, ${totals.booked} booked a call.`}
            />
          </div>
        </section>

        <section aria-labelledby="upcoming-heading" className="min-w-0">
          <div className="flex items-center justify-between gap-2 border-border border-b pb-5">
            <h2 className="font-semibold text-lg" id="upcoming-heading">
              Going out next
            </h2>
            <span className="text-muted-foreground text-sm">
              {upcoming.length} scheduled
            </span>
          </div>
          <ul className="mt-2 flex flex-col">
            {upcoming.map((touch) => {
              const deal = dealById(touch.dealId);
              const sequence = sequenceById(touch.sequenceId);
              const Icon = CHANNEL_ICON[sequence?.channel ?? "email"];
              const step = sequence?.steps[touch.step - 1];
              return (
                <li className="flex items-start gap-3 py-3" key={touch.id}>
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground">
                    <Icon aria-hidden="true" size={15} />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-medium">
                      {deal?.brand}
                    </span>
                    <span className="block truncate text-muted-foreground">
                      Step {touch.step}: {step?.label}
                    </span>
                  </span>
                  <span className="shrink-0 text-muted-foreground text-sm">
                    {dueLabel(touch.date)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section aria-labelledby="sequences-heading">
        <SectionHeader
          action={
            <SmoothButton
              onClick={() =>
                toast("New sequence", {
                  description: "Add it to SEQUENCES in pipeline-data.ts.",
                })
              }
              type="button"
              variant="outline"
            >
              <AtSign aria-hidden="true" size={15} />
              New sequence
            </SmoothButton>
          }
          description="The cadence each one follows, and how it is doing."
          title={<span id="sequences-heading">Sequences</span>}
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sequences.map((sequence) => {
            const Icon = CHANNEL_ICON[sequence.channel];
            const switchId = `seq-${sequence.id}`;
            return (
              <Card className="flex flex-col p-5" key={sequence.id}>
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-background text-foreground">
                    <Icon aria-hidden="true" size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{sequence.name}</h3>
                    <p className="text-muted-foreground text-sm">
                      {CHANNEL_LABEL[sequence.channel]} ·{" "}
                      {sequence.active ? "Active" : "Paused"}
                    </p>
                  </div>
                  <Switch
                    aria-label={`${sequence.active ? "Pause" : "Resume"} ${sequence.name}`}
                    checked={sequence.active}
                    id={switchId}
                    onCheckedChange={(checked: boolean) =>
                      toggle(sequence.id, checked)
                    }
                  />
                </div>

                <ol className="mt-5 flex flex-col gap-2.5 border-border border-l pl-4 text-sm">
                  {sequence.steps.map((step, index) => (
                    <li className="relative" key={step.day}>
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 -left-[1.3rem] size-2 rounded-full bg-border"
                      />
                      <span className="text-muted-foreground tabular-nums">
                        Day {step.day}
                      </span>{" "}
                      <span className="sr-only">step {index + 1}: </span>
                      {step.label}
                    </li>
                  ))}
                </ol>

                <dl className="mt-auto grid grid-cols-4 gap-2 border-border border-t pt-4 text-sm">
                  <Stat label="People" value={sequence.enrolled} />
                  <Stat label="Sent" value={sequence.sent} />
                  <Stat
                    label="Replied"
                    value={fmtPct(sequence.replied / sequence.enrolled)}
                  />
                  <Stat label="Booked" value={sequence.booked} />
                </dl>
              </Card>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="log-heading">
        <Card>
          <div className="px-5 py-4">
            <h2 className="font-semibold text-lg" id="log-heading">
              Touch log
            </h2>
            <p className="text-muted-foreground text-sm">
              Every message sent, newest first.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm">
              <thead className="bg-muted/50 text-left text-muted-foreground text-xs">
                <tr className="border-border border-y">
                  <th className="py-2.5 pl-5 font-medium" scope="col">
                    Brand
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Sequence
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Step
                  </th>
                  <th className="px-3 py-2.5 font-medium" scope="col">
                    Status
                  </th>
                  <th className="py-2.5 pr-5 font-medium" scope="col">
                    Sent
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recent.map((touch) => {
                  const deal = dealById(touch.dealId);
                  const sequence = sequenceById(touch.sequenceId);
                  return (
                    <tr className="hover:bg-muted/50" key={touch.id}>
                      <td className="py-3.5 pl-5 font-medium">{deal?.brand}</td>
                      <td className="px-3 py-3.5 text-muted-foreground">
                        {sequence?.name}
                      </td>
                      <td className="px-3 py-3.5 tabular-nums">
                        {touch.step}
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge
                          className={cn(
                            "bg-card font-medium",
                            TOUCH_TONE[touch.status],
                          )}
                          variant="outline"
                        >
                          {TOUCH_STATUS_LABEL[touch.status]}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap py-3.5 pr-5 text-muted-foreground">
                        {fmtDay(touch.date)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </section>
    </ScreenBody>
  );
};

const Stat = ({ label, value }: { label: string; value: number | string }) => (
  <div>
    <dt className="text-muted-foreground text-xs">{label}</dt>
    <dd className="font-medium tabular-nums">{value}</dd>
  </div>
);

export default OutreachScreen;
